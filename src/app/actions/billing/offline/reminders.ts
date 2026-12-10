/* src/app/actions/billing/offline/reminders.ts */
'use server';

import { verifyBillingAccess } from '../security';
import { dispatchSystemEmail } from '@/app/actions/emails';
import {
  DEFAULT_HANDOFF_DAYS,
  addDaysIsoDate,
  formatReadableDate,
  getAppOrigin,
  resolveClientDisplayName,
  revalidateStorefrontSurfaces,
} from './helpers';

export async function extendCashPassWindow(input: {
  storefrontId: string;
  extraDays?: number;
  reason?: string;
}) {
  try {
    const { supabase } = await verifyBillingAccess({ adminOnly: true });

    const { data: store, error } = await supabase
      .from('storefronts')
      .select('*')
      .eq('id', input.storefrontId)
      .single();

    if (error) return { success: false as const, error: `Database error: ${error.message}` };
    if (!store) return { success: false as const, error: 'Storefront not found.' };

    const daysToAdd = input.extraDays || DEFAULT_HANDOFF_DAYS;
    const base = store.cash_payment_due_date
      ? new Date(`${String(store.cash_payment_due_date).split('T')[0]}T00:00:00`)
      : new Date();
    const startDate = base.getTime() > Date.now() ? base : new Date();
    const newDueDate = addDaysIsoDate(startDate, daysToAdd);

    const now = new Date().toISOString();
    const existingLogs = Array.isArray(store.audit_notes) ? store.audit_notes : [];
    const logEntry = {
      id: crypto.randomUUID(),
      author: 'ADMIN',
      type: 'CASH_WINDOW_EXTENDED',
      message: `Extended cash handoff window by ${daysToAdd} days to ${newDueDate}${
        input.reason?.trim() ? ` • Reason: ${input.reason.trim()}` : ''
      }.`,
      timestamp: now,
    };

    const { error: updateErr } = await supabase
      .from('storefronts')
      .update({
        cash_payment_due_date: newDueDate,
        audit_notes: [...existingLogs, logEntry],
        updated_at: now,
      })
      .eq('id', input.storefrontId);

    if (updateErr) return { success: false as const, error: updateErr.message };

    revalidateStorefrontSurfaces(input.storefrontId);
    return { success: true as const, newDueDate };
  } catch (error: any) {
    return { success: false as const, error: error.message || 'Failed to extend window.' };
  }
}

export async function sendCashPassReminder(input: {
  storefrontId: string;
  mode: 'MEETUP' | 'RENEWAL';
}) {
  try {
    const { supabase } = await verifyBillingAccess({ adminOnly: true });

    const { data: store, error } = await supabase
      .from('storefronts')
      .select('*')
      .eq('id', input.storefrontId)
      .single();

    if (error) return { success: false as const, error: `Database error: ${error.message}` };
    if (!store || !store.contact_email) {
      return { success: false as const, error: 'Storefront or client email not found.' };
    }

    const planTier = String(store.plan_tier || '').toLowerCase().includes('pro')
      ? 'Professional'
      : 'Standard';
    const termMonths = Number(store.cash_pass_term) || 6;
    const amountDue = (planTier === 'Professional' ? 15 : 5) * termMonths;
    const rawDate = input.mode === 'MEETUP' ? store.cash_payment_due_date : store.paid_through_date;
    const targetDate = rawDate ? formatReadableDate(String(rawDate)) : 'Soon';

    const emailRes = await dispatchSystemEmail({
      to: store.contact_email,
      subject:
        input.mode === 'MEETUP'
          ? `Quick Check-In: Cash Pass Handoff for ${store.business_name}`
          : `Renewal Heads-Up: ${store.business_name} Cash Pass`,
      type: 'CASH_PASS_REMINDER',
      data: {
        mode: input.mode,
        clientName: resolveClientDisplayName(store),
        projectName: store.business_name,
        planTier,
        termMonths,
        amountDue,
        targetDate,
        portalUrl: `${getAppOrigin()}/portal/${store.id}/billing`,
      },
    });

    if (!emailRes.success) {
      return { success: false as const, error: emailRes.error || 'Failed to send reminder.' };
    }

    const now = new Date().toISOString();
    const existingLogs = Array.isArray(store.audit_notes) ? store.audit_notes : [];
    const logEntry = {
      id: crypto.randomUUID(),
      author: 'ADMIN',
      type: input.mode === 'MEETUP' ? 'CASH_MEETUP_REMINDER_SENT' : 'CASH_RENEWAL_REMINDER_SENT',
      message: `Sent ${
        input.mode === 'MEETUP' ? '7-day handoff' : 'renewal'
      } reminder email to ${store.contact_email}.`,
      timestamp: now,
    };

    await supabase
      .from('storefronts')
      .update({ audit_notes: [...existingLogs, logEntry], updated_at: now })
      .eq('id', store.id);

    revalidateStorefrontSurfaces(store.id);
    return { success: true as const };
  } catch (error: any) {
    return { success: false as const, error: error.message || 'Failed to send reminder.' };
  }
}