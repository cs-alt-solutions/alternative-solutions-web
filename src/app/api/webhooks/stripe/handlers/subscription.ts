/* src/app/api/webhooks/stripe/handlers/subscription.ts */
import Stripe from 'stripe';
import {
  WebhookContext,
  getPeriodEndIso,
  findStorefrontByIdentifier,
  appendAuditEntry,
  bustDashboardCaches,
} from '../helpers';
import { sendSubscriptionChangeAlert } from '../notifications';

export async function handleSubscriptionEvent(
  { supabaseAdmin }: WebhookContext,
  event: Stripe.Event
) {
  const subscription = event.data.object as Stripe.Subscription;
  const customerId = subscription.customer as string;

  let { data: store } = await supabaseAdmin
    .from('storefronts')
    .select('*')
    .eq('stripe_customer_id', customerId)
    .maybeSingle();

  if (!store && subscription.metadata?.storefront_id) {
    store = await findStorefrontByIdentifier(supabaseAdmin, subscription.metadata.storefront_id);
  }

  if (!store) return;

  const firstPrice = subscription.items.data[0]?.price;
  const priceId = firstPrice?.id;
  const unitAmount = firstPrice?.unit_amount ?? 0;

  const isProfessional =
    (Boolean(process.env.STRIPE_PRICE_ID_PROFESSIONAL) &&
      priceId === process.env.STRIPE_PRICE_ID_PROFESSIONAL) ||
    unitAmount >= 1500;

  const updatedPlan = isProfessional ? 'Professional' : 'Standard';
  const prevIsPro = String(store.plan_tier || '')
    .toLowerCase()
    .includes('pro');

  const isCanceled =
    event.type === 'customer.subscription.deleted' || subscription.status === 'canceled';
  const updatedStatus = isCanceled ? 'CANCELED' : store.status;
  const currentPeriodEnd = getPeriodEndIso(subscription);

  const tierChanged = isProfessional !== prevIsPro;
  let updatedNotes = Array.isArray(store.audit_notes) ? store.audit_notes : [];

  if (isCanceled && store.status !== 'CANCELED') {
    updatedNotes = appendAuditEntry(
      updatedNotes,
      'SUBSCRIPTION_CANCELED',
      `Stripe subscription canceled (${updatedPlan}).`
    );
  } else if (tierChanged) {
    updatedNotes = appendAuditEntry(
      updatedNotes,
      isProfessional ? 'TIER_UPGRADED' : 'TIER_CHANGED',
      isProfessional
        ? 'Subscription upgraded to Professional ($15/mo) via Stripe.'
        : 'Subscription switched to Standard ($5/mo) via Stripe.'
    );
  }

  const { error: updateError } = await supabaseAdmin
    .from('storefronts')
    .update({
      plan_tier: updatedPlan,
      status: updatedStatus,
      stripe_customer_id: customerId,
      stripe_subscription_id: subscription.id,
      current_period_end: currentPeriodEnd,
      audit_notes: updatedNotes,
      updated_at: new Date().toISOString(),
    })
    .eq('id', store.id);

  if (updateError) {
    throw new Error(`Supabase subscription update failed: ${updateError.message}`);
  }

  bustDashboardCaches(store.id);

  if (tierChanged || isCanceled) {
    await sendSubscriptionChangeAlert({
      businessName: store.business_name,
      updatedStatus,
      updatedPlan,
      isCanceled,
    });
  }
}