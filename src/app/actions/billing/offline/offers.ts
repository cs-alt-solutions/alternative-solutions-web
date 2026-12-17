/* src/app/actions/billing/offline/offers.ts */
'use server';

import { verifyBillingAccess } from '../security';
import { dispatchSystemEmail } from '@/app/actions/emails';
import { signCashPassToken, verifyCashPassToken } from '@/utils/cash-pass-token';
import { isAdminEmail, type BillingMethod, type CashPassStatus, type CashPassTerm } from '@/utils/portal';
import {
  DEFAULT_HANDOFF_DAYS,
  addDaysIsoDate,
  formatReadableDate,
  getAppOrigin,
  getSupabaseAdmin,
  resolveClientDisplayName,
  revalidateStorefrontSurfaces,
  sendAdminCashPassAlert,
} from './helpers';

const VALID_PLANS = new Set(['Standard', 'Professional']);
const VALID_TERMS = new Set<number>([3, 6, 12]);

export async function sendCashPassOffer(input: {
  storefrontId: string;
  planTier: 'Standard' | 'Professional';
  recommendedTerm: CashPassTerm;
  personalNote?: string;
}) {
  try {
    const { supabase } = await verifyBillingAccess({ adminOnly: true });

    if (!VALID_PLANS.has(input.planTier) || !VALID_TERMS.has(Number(input.recommendedTerm))) {
      return { success: false as const, error: 'Invalid Cash Pass plan tier or term.' };
    }

    const { data: store, error } = await supabase
      .from('storefronts')
      .select('*')
      .eq('id', input.storefrontId)
      .single();

    if (error) return { success: false as const, error: `Database error: ${error.message}` };
    if (!store) return { success: false as const, error: 'Storefront not found.' };
    if (!store.contact_email) {
      return { success: false as const, error: 'Client has no contact email on file.' };
    }

    const origin = getAppOrigin();
    const token = signCashPassToken(store.id, input.planTier);
    const rate = input.planTier === 'Professional' ? 15 : 5;
    const terms: CashPassTerm[] = [3, 6, 12];

    const options = terms.map((term) => ({
      term,
      amount: rate * term,
      url: `${origin}/cash-pass/accept?storefrontId=${encodeURIComponent(
        store.id
      )}&term=${term}&tier=${encodeURIComponent(input.planTier)}&token=${encodeURIComponent(token)}`,
    }));

    const emailRes = await dispatchSystemEmail({
      to: store.contact_email,
      subject: `Cash Pass Option for ${store.business_name} (Zero Auto-Pay)`,
      type: 'CASH_PASS_OFFER',
      data: {
        clientName: resolveClientDisplayName(store),
        projectName: store.business_name,
        planTier: input.planTier,
        recommendedTerm: input.recommendedTerm,
        options,
        personalNote: input.personalNote,
      },
    });

    if (!emailRes.success) {
      return { success: false as const, error: emailRes.error || 'Failed to send Cash Pass offer.' };
    }

    const now = new Date().toISOString();
    const existingLogs = Array.isArray(store.audit_notes) ? store.audit_notes : [];
    const logEntry = {
      id: crypto.randomUUID(),
      author: 'ADMIN',
      type: 'CASH_PASS_OFFER_SENT',
      message: `Sent Cash Pass Offer email to ${store.contact_email} (Recommended: ${input.recommendedTerm}-Month ${input.planTier} — $${
        rate * input.recommendedTerm
      }).`,
      timestamp: now,
    };

    const { error: updateErr } = await supabase
      .from('storefronts')
      .update({
        billing_method: 'CASH',
        plan_tier: input.planTier,
        cash_pass_term: input.recommendedTerm,
        cash_pass_status: 'OFFER_SENT',
        cash_pass_offer_sent_at: now,
        audit_notes: [...existingLogs, logEntry],
        updated_at: now,
      })
      .eq('id', store.id);

    if (updateErr) {
      return {
        success: false as const,
        error: `Email sent, but database update failed: ${updateErr.message}`,
      };
    }

    revalidateStorefrontSurfaces(store.id);
    return {
      success: true as const,
      updated: {
        billing_method: 'CASH' as BillingMethod,
        plan_tier: input.planTier,
        cash_pass_term: input.recommendedTerm,
        cash_pass_status: 'OFFER_SENT' as CashPassStatus,
      },
    };
  } catch (error: any) {
    console.error('SEND CASH PASS OFFER ERROR:', error);
    return { success: false as const, error: error.message || 'Failed to send Cash Pass offer.' };
  }
}

export async function acceptCashPassOffer(input: {
  storefrontId: string;
  planTier: 'Standard' | 'Professional';
  selectedTerm: CashPassTerm;
  token: string;
}) {
  try {
    if (!VALID_PLANS.has(input.planTier) || !VALID_TERMS.has(Number(input.selectedTerm))) {
      return { success: false as const, error: 'Invalid Cash Pass plan or term selected.' };
    }

    if (!verifyCashPassToken(input.storefrontId, input.planTier, input.token)) {
      return { success: false as const, error: 'This Cash Pass link is invalid or expired.' };
    }

    const supabaseAdmin = getSupabaseAdmin();
    const { data: store, error } = await supabaseAdmin
      .from('storefronts')
      .select('*')
      .eq('id', input.storefrontId)
      .single();

    if (error) return { success: false as const, error: `Database error: ${error.message}` };
    if (!store) return { success: false as const, error: 'Storefront workspace not found.' };

    if (String(store.cash_pass_status || '').toUpperCase() === 'PAID') {
      return {
        success: false as const,
        error: 'This Cash Pass has already been paid and activated.',
      };
    }

    const now = new Date();
    const nowIso = now.toISOString();
    const dueDateIso = addDaysIsoDate(now, DEFAULT_HANDOFF_DAYS);
    const totalAmount = (input.planTier === 'Professional' ? 15 : 5) * input.selectedTerm;

    const shouldPromote = ['ONBOARDING', 'AWAITING_PAYMENT'].includes(
      String(store.status || '').toUpperCase()
    );
    const nextStatus = shouldPromote ? 'PENDING_BUILD' : store.status;

    const existingLogs = Array.isArray(store.audit_notes) ? store.audit_notes : [];
    const logEntry = {
      id: crypto.randomUUID(),
      author: 'CLIENT',
      type: 'CASH_PASS_ACCEPTED',
      message: `Client accepted ${input.selectedTerm}-Month ${input.planTier} Cash Pass ($${totalAmount}). 7-day cash handoff window open through ${dueDateIso}.`,
      timestamp: nowIso,
    };

    const { error: updateErr } = await supabaseAdmin
      .from('storefronts')
      .update({
        billing_method: 'CASH',
        plan_tier: input.planTier,
        cash_pass_term: input.selectedTerm,
        cash_pass_status: 'PLEDGED_UNPAID',
        cash_payment_due_date: dueDateIso,
        status: nextStatus,
        audit_notes: [...existingLogs, logEntry],
        updated_at: nowIso,
      })
      .eq('id', store.id);

    if (updateErr) return { success: false as const, error: updateErr.message };

    await sendAdminCashPassAlert({
      storefrontId: store.id,
      businessName: store.business_name,
      contactEmail: store.contact_email,
      termMonths: input.selectedTerm,
      planTier: input.planTier,
      totalAmount,
      nextStatus,
      dueDateIso,
    });

    const origin = getAppOrigin();
    let redirectUrl = `${origin}/portal/${store.id}`;

    if (store.contact_email) {
      const { data: linkData, error: linkErr } = await supabaseAdmin.auth.admin.generateLink({
        type: 'magiclink',
        email: store.contact_email,
        options: { redirectTo: `${origin}/portal/${store.id}` },
      });

      if (!linkErr && linkData?.properties?.hashed_token) {
        if (linkData.user?.id && !isAdminEmail(store.contact_email)) {
          const { data: existingProfile } = await supabaseAdmin
            .from('profiles')
            .select('role')
            .eq('id', linkData.user.id)
            .maybeSingle();

          if (!existingProfile || !['ADMIN', 'STAFF'].includes(existingProfile.role)) {
            await supabaseAdmin.from('profiles').upsert(
              {
                id: linkData.user.id,
                email: store.contact_email,
                full_name: resolveClientDisplayName(store),
                role: 'CLIENT_OWNER',
                workspace_id: store.id,
                status: 'ACTIVE',
              },
              { onConflict: 'id' }
            );
          }
        }
        redirectUrl = `${origin}/api/auth/callback?token_hash=${encodeURIComponent(
          linkData.properties.hashed_token
        )}&type=magiclink&next=${encodeURIComponent(`/portal/${store.id}`)}`;
      } else if (!linkErr && linkData?.properties?.action_link) {
        redirectUrl = linkData.properties.action_link;
      }
    }

    revalidateStorefrontSurfaces(store.id);
    return { success: true as const, redirectUrl, dueDate: formatReadableDate(dueDateIso) };
  } catch (error: any) {
    console.error('ACCEPT CASH PASS ERROR:', error);
    return { success: false as const, error: error.message || 'Could not activate Cash Pass.' };
  }
}