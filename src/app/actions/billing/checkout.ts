/* src/app/actions/billing/checkout.ts */
'use server';

import Stripe from 'stripe';
import { stripe, verifyBillingAccess, resolveAppOrigin } from './security';

export async function createStorefrontCheckout(
  storefrontId: string,
  customerEmail: string,
  existingCustomerId?: string
) {
  try {
    await verifyBillingAccess({ storefrontId });

    const priceId = process.env.STRIPE_PRICE_ID_FOUNDATION;
    if (!priceId) throw new Error('Missing STRIPE_PRICE_ID_FOUNDATION environment variable.');

    const origin = await resolveAppOrigin();
    const sessionConfig: Stripe.Checkout.SessionCreateParams = {
      client_reference_id: storefrontId,
      metadata: { storefront_id: storefrontId, tier: 'FOUNDATION' },
      line_items: [{ price: priceId, quantity: 1 }],
      mode: 'subscription',
      subscription_data: {
        metadata: { storefront_id: storefrontId, tier: 'FOUNDATION' },
      },
      success_url: `${origin}/portal/${storefrontId}?payment=success`,
      cancel_url: `${origin}/portal/${storefrontId}?payment=canceled`,
      allow_promotion_codes: true,
    };

    if (existingCustomerId) {
      sessionConfig.customer = existingCustomerId;
    } else {
      sessionConfig.customer_email = customerEmail || undefined;
    }

    const session = await stripe.checkout.sessions.create(sessionConfig);
    return { url: session.url };
  } catch (error: any) {
    return { error: error.message };
  }
}

export async function createProTierCheckout(
  storefrontId: string,
  customerEmail: string,
  customDomain: string,
  existingCustomerId?: string
) {
  try {
    await verifyBillingAccess({ storefrontId });

    const priceId = process.env.STRIPE_PRICE_ID_PROFESSIONAL;
    if (!priceId) throw new Error('Missing STRIPE_PRICE_ID_PROFESSIONAL environment variable.');

    const origin = await resolveAppOrigin();
    const sessionConfig: Stripe.Checkout.SessionCreateParams = {
      client_reference_id: storefrontId,
      metadata: {
        storefront_id: storefrontId,
        tier: 'PROFESSIONAL',
        custom_domain: customDomain || '',
      },
      line_items: [{ price: priceId, quantity: 1 }],
      mode: 'subscription',
      subscription_data: {
        metadata: {
          storefront_id: storefrontId,
          tier: 'PROFESSIONAL',
          custom_domain: customDomain || '',
        },
      },
      success_url: `${origin}/portal/${storefrontId}?payment=success`,
      cancel_url: `${origin}/portal/${storefrontId}?payment=canceled`,
      allow_promotion_codes: true,
    };

    if (existingCustomerId) {
      sessionConfig.customer = existingCustomerId;
    } else {
      sessionConfig.customer_email = customerEmail || undefined;
    }

    const session = await stripe.checkout.sessions.create(sessionConfig);
    return { url: session.url };
  } catch (error: any) {
    return { error: error.message };
  }
}

export async function createCustomerPortalSession(customerId: string, storefrontId: string) {
  try {
    await verifyBillingAccess({ storefrontId, customerId });
    const origin = await resolveAppOrigin();

    const session = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: `${origin}/portal/${storefrontId}/billing`,
    });

    return { url: session.url };
  } catch (error: any) {
    return { error: error.message };
  }
}

/**
 * Generates a direct Stripe Upgrade link you can copy & paste into Messenger/email
 * for an active $5/mo subscriber to confirm upgrading to $15/mo Professional (prorated, no double billing).
 */
export async function createProUpgradeLink(
  customerId: string,
  subscriptionId: string,
  storefrontId: string
) {
  try {
    await verifyBillingAccess({ storefrontId, customerId });
    const origin = await resolveAppOrigin();

    try {
      const session = await stripe.billingPortal.sessions.create({
        customer: customerId,
        return_url: `${origin}/portal/${storefrontId}/billing`,
        flow_data: {
          type: 'subscription_update',
          subscription_update: { subscription: subscriptionId },
        },
      });
      return { url: session.url };
    } catch {
      // Fallback to standard Billing Portal if subscription_update flow isn't enabled in Stripe settings yet
      const fallback = await stripe.billingPortal.sessions.create({
        customer: customerId,
        return_url: `${origin}/portal/${storefrontId}/billing`,
      });
      return { url: fallback.url };
    }
  } catch (error: any) {
    return { error: error.message };
  }
}

/**
 * Admin-only 1-Click Switch to Professional ($15/mo).
 * Swaps the active Stripe subscription price in-place with automatic proration.
 */
export async function upgradeSubscriptionToPro(storefrontId: string, subscriptionId: string) {
  try {
    const { supabase } = await verifyBillingAccess({ storefrontId, adminOnly: true });

    const proPriceId = process.env.STRIPE_PRICE_ID_PROFESSIONAL;
    if (!proPriceId) throw new Error('Missing STRIPE_PRICE_ID_PROFESSIONAL environment variable.');

    const sub = await stripe.subscriptions.retrieve(subscriptionId);
    const currentItem = sub.items.data[0];
    if (!currentItem) throw new Error('No active subscription item found.');

    if (currentItem.price.id === proPriceId) {
      return { success: true, alreadyPro: true };
    }

    await stripe.subscriptions.update(subscriptionId, {
      items: [{ id: currentItem.id, price: proPriceId }],
      proration_behavior: 'create_prorations',
      metadata: { ...sub.metadata, storefront_id: storefrontId, tier: 'PROFESSIONAL' },
    });

    await supabase
      .from('storefronts')
      .update({ plan_tier: 'Professional', updated_at: new Date().toISOString() })
      .eq('id', storefrontId);

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}