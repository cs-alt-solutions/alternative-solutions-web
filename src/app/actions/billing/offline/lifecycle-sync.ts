/* src/app/actions/billing/offline/lifecycle-sync.ts */
'use server';

import { verifyBillingAccess } from '../security';
import { revalidateStorefrontSurfaces } from './helpers';

export async function syncCashPassOnStatusChange(
  storefrontId: string,
  nextStatus: string
): Promise<{
  success: boolean;
  cashPatch?: Record<string, unknown>;
  error?: string;
}> {
  try {
    const { supabase } = await verifyBillingAccess({ adminOnly: true });

    const { data: store, error } = await supabase
      .from('storefronts')
      .select('billing_method, cash_pass_status')
      .eq('id', storefrontId)
      .single();

    if (error) return { success: false, error: error.message };
    if (!store || String(store.billing_method || '').toUpperCase() !== 'CASH') {
      return { success: true, cashPatch: {} };
    }

    const normalizedNext = String(nextStatus || '').toUpperCase();
    const cashStatus = String(store.cash_pass_status || '').toUpperCase();

    if (normalizedNext === 'ONBOARDING' && cashStatus === 'PLEDGED_UNPAID') {
      const cashPatch = {
        cash_pass_status: 'OFFER_SENT',
        cash_payment_due_date: null,
      };
      const { error: upErr } = await supabase
        .from('storefronts')
        .update(cashPatch)
        .eq('id', storefrontId);

      if (upErr) return { success: false, error: upErr.message };
      revalidateStorefrontSurfaces(storefrontId);
      return { success: true, cashPatch };
    }

    return { success: true, cashPatch: {} };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Cash Pass status sync failed.' };
  }
}