/* src/app/actions/billing/offline/payments.ts */
'use server';

import { verifyBillingAccess } from '../security';
import { dispatchSystemEmail } from '@/app/actions/emails';
import type { BillingMethod, CashPassStatus, CashPassTerm } from '@/utils/portal';
import {
  DEFAULT_HANDOFF_DAYS,
  addDaysIsoDate,
  formatReadableDate,
  getAppOrigin,
  resolveClientDisplayName,
  revalidateStorefrontSurfaces,
} from './helpers';

export async function logCashPassPayment(input: {
  storefrontId: string;
  planTier: 'Standard' | 'Professional';
  cashPassTerm: CashPassTerm;
  amount: number;
  paymentMethod: string;
  paidThroughDate: string;
  promoteFromOnboarding?: boolean;
  sendReceiptEmail?: boolean;
  notes?: string;
}) {
  try {
    const { supabase } = await verifyBillingAccess({ adminOnly: true });

    const { data: store, error: fetchErr } = await supabase
      .from('storefronts')
      .select('*')
      .eq('id', input.storefrontId)
      .single();

    if (fetchErr) return { success: false as const, error: `Database error: ${fetchErr.message}` };
    if (!store) return { success: false as const, error: 'Storefront not found.' };

    const { error: insertErr } = await supabase.from('offline_payments').insert([
      {
        storefront_id: input.storefrontId,
        amount: input.amount,
        term_months: input.cashPassTerm,
        plan_tier: input.planTier,
        payment_method: input.paymentMethod || 'Cash',
        paid_through_date: input.paidThroughDate,
        notes: input.notes?.trim() || null,
      },
    ]);

    if (insertErr) {
      return { success: false as const, error: `Payment log failed: ${insertErr.message}` };
    }

    const now = new Date().toISOString();
    const shouldPromote =
      Boolean(input.promoteFromOnboarding) &&
      ['ONBOARDING', 'AWAITING_PAYMENT'].includes(String(store.status || '').toUpperCase());
    const nextStatus = shouldPromote ? 'PENDING_BUILD' : store.status;

    const logEntry = {
      id: crypto.randomUUID(),
      author: 'ADMIN',
      type: 'CASH_PASS_LOGGED',
      message: `Logged $${input.amount.toFixed(2)} (${input.paymentMethod}) for ${input.cashPassTerm}-Month ${input.planTier} Cash Pass • Active through ${input.paidThroughDate}${
        shouldPromote ? ' • Promoted to Work Queue' : ''
      }`,
      timestamp: now,
    };

    const existingLogs = Array.isArray(store.audit_notes) ? store.audit_notes : [];

    const { error: updateErr } = await supabase
      .from('storefronts')
      .update({
        billing_method: 'CASH',
        plan_tier: input.planTier,
        cash_pass_term: input.cashPassTerm,
        cash_pass_status: 'PAID',
        cash_payment_due_date: null,
        paid_through_date: input.paidThroughDate,
        status: nextStatus,
        audit_notes: [...existingLogs, logEntry],
        updated_at: now,
      })
      .eq('id', input.storefrontId);

    if (updateErr) return { success: false as const, error: updateErr.message };

    if (input.sendReceiptEmail && store.contact_email) {
      await dispatchSystemEmail({
        to: store.contact_email,
        subject: `Receipt: ${input.cashPassTerm}-Month Cash Pass for ${store.business_name}`,
        type: 'CASH_PASS_RECEIPT',
        data: {
          clientName: resolveClientDisplayName(store),
          projectName: store.business_name,
          planTier: input.planTier,
          termMonths: input.cashPassTerm,
          amountPaid: input.amount,
          paymentMethod: input.paymentMethod || 'Cash',
          paidThroughDate: formatReadableDate(input.paidThroughDate),
          portalUrl: `${getAppOrigin()}/portal/${store.id}/billing`,
        },
      });
    }

    revalidateStorefrontSurfaces(input.storefrontId);
    return {
      success: true as const,
      updated: {
        billing_method: 'CASH' as BillingMethod,
        plan_tier: input.planTier,
        cash_pass_term: input.cashPassTerm,
        cash_pass_status: 'PAID' as CashPassStatus,
        cash_payment_due_date: null,
        paid_through_date: input.paidThroughDate,
        status: nextStatus as string,
      },
    };
  } catch (error: any) {
    console.error('LOG CASH PASS PAYMENT ERROR:', error);
    return { success: false as const, error: error.message || 'Failed to log cash payment.' };
  }
}

export async function saveOfflineBillingMode(input: {
  storefrontId: string;
  billingMethod: BillingMethod;
  planTier: 'Standard' | 'Professional';
  cashPassTerm?: CashPassTerm | null;
  cashPassStatus?: CashPassStatus | null;
  paidThroughDate?: string | null;
  cashPaymentDueDate?: string | null;
  promoteFromOnboarding?: boolean;
  notes?: string;
}) {
  try {
    const { supabase } = await verifyBillingAccess({ adminOnly: true });

    const { data: currentStore, error: fetchErr } = await supabase
      .from('storefronts')
      .select('*')
      .eq('id', input.storefrontId)
      .single();

    if (fetchErr) return { success: false as const, error: `Database error: ${fetchErr.message}` };
    if (!currentStore) return { success: false as const, error: 'Storefront not found.' };

    const now = new Date().toISOString();
    const shouldPromote =
      Boolean(input.promoteFromOnboarding) &&
      ['ONBOARDING', 'AWAITING_PAYMENT'].includes(String(currentStore.status || '').toUpperCase());
    const nextStatus = shouldPromote ? 'PENDING_BUILD' : currentStore.status;

    const isCash = input.billingMethod === 'CASH';
    const nextCashStatus: CashPassStatus | null = isCash
      ? input.cashPassStatus || (input.paidThroughDate ? 'PAID' : 'PLEDGED_UNPAID')
      : null;

    const nextDueDate =
      isCash && nextCashStatus === 'PLEDGED_UNPAID'
        ? input.cashPaymentDueDate || addDaysIsoDate(new Date(), DEFAULT_HANDOFF_DAYS)
        : null;

    const logEntry = {
      id: crypto.randomUUID(),
      author: 'ADMIN',
      type: 'BILLING_MODE_UPDATED',
      message: isCash
        ? `Updated Cash Pass (${input.cashPassTerm || 6} mo • ${input.planTier} • ${nextCashStatus})${
            input.notes?.trim() ? ` • ${input.notes.trim()}` : ''
          }`
        : `Switched billing mode back to Stripe Subscription (${input.planTier}).`,
      timestamp: now,
    };

    const existingLogs = Array.isArray(currentStore.audit_notes) ? currentStore.audit_notes : [];

    const updatePayload = {
      billing_method: input.billingMethod,
      plan_tier: input.planTier,
      cash_pass_term: isCash ? input.cashPassTerm || 6 : null,
      cash_pass_status: nextCashStatus,
      paid_through_date: isCash && nextCashStatus === 'PAID' ? input.paidThroughDate || null : null,
      cash_payment_due_date: nextDueDate,
      status: nextStatus,
      audit_notes: [...existingLogs, logEntry],
      updated_at: now,
    };

    const { error: updateErr } = await supabase
      .from('storefronts')
      .update(updatePayload)
      .eq('id', input.storefrontId);

    if (updateErr) return { success: false as const, error: updateErr.message };

    revalidateStorefrontSurfaces(input.storefrontId);
    return {
      success: true as const,
      updated: {
        billing_method: updatePayload.billing_method,
        plan_tier: updatePayload.plan_tier,
        cash_pass_term: updatePayload.cash_pass_term,
        cash_pass_status: updatePayload.cash_pass_status,
        paid_through_date: updatePayload.paid_through_date,
        cash_payment_due_date: updatePayload.cash_payment_due_date,
        status: updatePayload.status as string,
      },
    };
  } catch (error: any) {
    console.error('SAVE OFFLINE BILLING ERROR:', error);
    return { success: false as const, error: error.message || 'Failed to update billing mode.' };
  }
}