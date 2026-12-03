/* src/app/api/webhooks/stripe/handlers/checkout.ts */
import Stripe from 'stripe';
import {
  WebhookContext,
  getPeriodEndIso,
  findStorefrontByIdentifier,
  appendAuditEntry,
  bustDashboardCaches,
} from '../helpers';
import { sendWelcomeMagicLink, sendPaidIntakeAlert } from '../notifications';

export async function handleCheckoutCompleted(
  { stripe, supabaseAdmin }: WebhookContext,
  session: Stripe.Checkout.Session
) {
  let targetIdentifier = session.client_reference_id || session.metadata?.storefront_id;
  let currentPeriodEnd: string | null = null;
  let subTier: string | undefined;

  if (session.subscription) {
    const subscription = await stripe.subscriptions.retrieve(session.subscription as string);
    if (!targetIdentifier) targetIdentifier = subscription.metadata?.storefront_id;
    subTier = subscription.metadata?.tier;
    currentPeriodEnd = getPeriodEndIso(subscription);
  }

  let storeData = targetIdentifier
    ? await findStorefrontByIdentifier(supabaseAdmin, targetIdentifier)
    : null;

  // Fallback: match by checkout email if metadata was missing (e.g., direct Payment Link)
  const checkoutEmail = session.customer_details?.email || session.customer_email;
  if (!storeData && checkoutEmail) {
    const { data } = await supabaseAdmin
      .from('storefronts')
      .select('*')
      .ilike('contact_email', checkoutEmail)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    storeData = data;
  }

  if (!storeData) return;

  const clientEmail = checkoutEmail || storeData.contact_email;
  const rawTier = (session.metadata?.tier || subTier || storeData.plan_tier || 'Standard').toLowerCase();
  const requestedTier =
    rawTier.includes('pro') || (session.amount_total ?? 0) >= 1500
      ? 'Professional'
      : 'Standard';

  const amountLabel = session.amount_total ? `$${session.amount_total / 100}/mo` : '$5/mo';
  const updatedNotes = appendAuditEntry(
    storeData.audit_notes,
    'PAYMENT_CLEARED',
    `Initial subscription activated (${requestedTier} · ${amountLabel}). Build queued.`
  );

  const { error: updateError } = await supabaseAdmin
    .from('storefronts')
    .update({
      status: 'PENDING_BUILD',
      plan_tier: requestedTier,
      stripe_customer_id: session.customer as string,
      stripe_subscription_id: session.subscription as string,
      current_period_end: currentPeriodEnd,
      audit_notes: updatedNotes,
      updated_at: new Date().toISOString(),
    })
    .eq('id', storeData.id);

  if (updateError) {
    throw new Error(`Supabase storefront update failed: ${updateError.message}`);
  }

  bustDashboardCaches(storeData.id);

  if (clientEmail) {
    await sendWelcomeMagicLink(supabaseAdmin, clientEmail, storeData.business_name);
  }

  await sendPaidIntakeAlert({
    businessName: storeData.business_name,
    clientLabel: storeData.primary_contact || storeData.contact_name || clientEmail || 'Unknown',
    tier: requestedTier,
    amountLabel,
  });
}