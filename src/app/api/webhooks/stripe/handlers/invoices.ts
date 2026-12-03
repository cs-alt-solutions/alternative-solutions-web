/* src/app/api/webhooks/stripe/handlers/invoices.ts */
import Stripe from 'stripe';
import {
  WebhookContext,
  getInvoiceSubscriptionId,
  appendAuditEntry,
  bustDashboardCaches,
} from '../helpers';
import { sendPaymentRecoveryAlert, sendPaymentFailedAlert } from '../notifications';

export async function handleInvoicePaymentSucceeded(
  { supabaseAdmin }: WebhookContext,
  invoice: Stripe.Invoice
) {
  const subscriptionId = getInvoiceSubscriptionId(invoice);
  if (!subscriptionId) return;

  const customerId = invoice.customer as string;
  const { data: store } = await supabaseAdmin
    .from('storefronts')
    .select('*')
    .eq('stripe_customer_id', customerId)
    .maybeSingle();

  if (
    !store ||
    !['PAST_DUE', 'MAINTENANCE', 'CANCELED'].includes(store.status)
  ) {
    return;
  }

  const previousStatus = store.status;
  const paidAmt = ((invoice.amount_paid ?? 0) / 100).toFixed(2);
  const updatedNotes = appendAuditEntry(
    store.audit_notes,
    'PAYMENT_CLEARED',
    `Recovery payment cleared ($${paidAmt}). Restored from ${previousStatus} to ACTIVE.`
  );

  const { error: updateError } = await supabaseAdmin
    .from('storefronts')
    .update({
      status: 'ACTIVE',
      audit_notes: updatedNotes,
      updated_at: new Date().toISOString(),
    })
    .eq('id', store.id);

  if (updateError) {
    throw new Error(`Supabase recovery update failed: ${updateError.message}`);
  }

  bustDashboardCaches(store.id);
  await sendPaymentRecoveryAlert(store.business_name, previousStatus);
}

export async function handleInvoicePaymentFailed(
  { supabaseAdmin }: WebhookContext,
  invoice: Stripe.Invoice
) {
  const customerId = invoice.customer as string;
  const { data: store } = await supabaseAdmin
    .from('storefronts')
    .select('*')
    .eq('stripe_customer_id', customerId)
    .maybeSingle();

  if (!store) return;

  const dueAmt = ((invoice.amount_due ?? 0) / 100).toFixed(2);
  const updatedNotes = appendAuditEntry(
    store.audit_notes,
    'PAYMENT_FAILED',
    `Stripe payment failed ($${dueAmt} due). Storefront flagged PAST_DUE.`
  );

  const { error: updateError } = await supabaseAdmin
    .from('storefronts')
    .update({
      status: 'PAST_DUE',
      audit_notes: updatedNotes,
      updated_at: new Date().toISOString(),
    })
    .eq('id', store.id);

  if (updateError) {
    throw new Error(`Supabase failed-payment update failed: ${updateError.message}`);
  }

  bustDashboardCaches(store.id);
  await sendPaymentFailedAlert(store.business_name);
}