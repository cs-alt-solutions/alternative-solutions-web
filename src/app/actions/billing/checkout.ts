/* src/app/actions/billing/checkout.ts */
'use server';

import Stripe from 'stripe';
import { revalidatePath } from 'next/cache';
import {
  stripe,
  verifyBillingAccess,
  resolveAppOrigin,
  extractStripeCustomerId,
} from './security';

export async function createStorefrontCheckout(
  storefrontId: string,
  customerEmail: string,
  existingCustomerId?: string
) {
  try {
    const { isAdmin, store } = await verifyBillingAccess({ storefrontId });
    if (!store) throw new Error('Storefront not found.');

    const priceId = process.env.STRIPE_PRICE_ID_FOUNDATION;
    if (!priceId) throw new Error('Missing STRIPE_PRICE_ID_FOUNDATION environment variable.');

    const origin = await resolveAppOrigin();
    const verifiedCustomerId = store.stripe_customer_id || undefined;
    const verifiedEmail =
      store.contact_email || (isAdmin ? customerEmail?.trim() : undefined) || undefined;

    if (existingCustomerId && verifiedCustomerId && existingCustomerId !== verifiedCustomerId) {
      throw new Error('Unauthorized: Stripe customer ID does not match this storefront.');
    }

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

    if (verifiedCustomerId) {
      sessionConfig.customer = verifiedCustomerId;
    } else {
      sessionConfig.customer_email = verifiedEmail;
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
    const { isAdmin, store } = await verifyBillingAccess({ storefrontId });
    if (!store) throw new Error('Storefront not found.');

    const priceId = process.env.STRIPE_PRICE_ID_PROFESSIONAL;
    if (!priceId) throw new Error('Missing STRIPE_PRICE_ID_PROFESSIONAL environment variable.');

    const origin = await resolveAppOrigin();
    const verifiedCustomerId = store.stripe_customer_id || undefined;
    const verifiedEmail =
      store.contact_email || (isAdmin ? customerEmail?.trim() : undefined) || undefined;

    if (existingCustomerId && verifiedCustomerId && existingCustomerId !== verifiedCustomerId) {
      throw new Error('Unauthorized: Stripe customer ID does not match this storefront.');
    }

    const safeDomain = String(customDomain || '').trim().slice(0, 253);

    const sessionConfig: Stripe.Checkout.SessionCreateParams = {
      client_reference_id: storefrontId,
      metadata: {
        storefront_id: storefrontId,
        tier: 'PROFESSIONAL',
        custom_domain: safeDomain,
      },
      line_items: [{ price: priceId, quantity: 1 }],
      mode: 'subscription',
      subscription_data: {
        metadata: {
          storefront_id: storefrontId,
          tier: 'PROFESSIONAL',
          custom_domain: safeDomain,
        },
      },
      success_url: `${origin}/portal/${storefrontId}?payment=success`,
      cancel_url: `${origin}/portal/${storefrontId}?payment=canceled`,
      allow_promotion_codes: true,
    };

    if (verifiedCustomerId) {
      sessionConfig.customer = verifiedCustomerId;
    } else {
      sessionConfig.customer_email = verifiedEmail;
    }

    const session = await stripe.checkout.sessions.create(sessionConfig);
    return { url: session.url };
  } catch (error: any) {
    return { error: error.message };
  }
}

export async function createCustomerPortalSession(customerId: string, storefrontId: string) {
  try {
    const { store } = await verifyBillingAccess({ storefrontId, customerId });
    if (!store?.stripe_customer_id || store.stripe_customer_id !== customerId) {
      throw new Error('Unauthorized: Billing customer mismatch.');
    }

    const origin = await resolveAppOrigin();

    const session = await stripe.billingPortal.sessions.create({
      customer: store.stripe_customer_id,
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
    const { store } = await verifyBillingAccess({ storefrontId, customerId });
    if (!store?.stripe_customer_id || store.stripe_customer_id !== customerId) {
      throw new Error('Unauthorized: Billing customer mismatch.');
    }

    const sub = await stripe.subscriptions.retrieve(subscriptionId);
    if (extractStripeCustomerId(sub.customer) !== store.stripe_customer_id) {
      throw new Error('Unauthorized: Subscription does not belong to this customer.');
    }

    const origin = await resolveAppOrigin();

    try {
      const session = await stripe.billingPortal.sessions.create({
        customer: store.stripe_customer_id,
        return_url: `${origin}/portal/${storefrontId}/billing`,
        flow_data: {
          type: 'subscription_update',
          subscription_update: { subscription: sub.id },
        },
      });
      return { url: session.url };
    } catch {
      const fallback = await stripe.billingPortal.sessions.create({
        customer: store.stripe_customer_id,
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
 * Swaps the active Stripe subscription in-place, syncs Supabase, logs to Project Timeline, and revalidates HQ caches.
 */
export async function upgradeSubscriptionToPro(storefrontId: string, subscriptionId: string) {
  try {
    const { supabase, store } = await verifyBillingAccess({ storefrontId, adminOnly: true });
    if (!store) throw new Error('Storefront not found.');

    const proPriceId = process.env.STRIPE_PRICE_ID_PROFESSIONAL;
    if (!proPriceId) throw new Error('Missing STRIPE_PRICE_ID_PROFESSIONAL environment variable.');

    const sub = await stripe.subscriptions.retrieve(subscriptionId);
    if (
      store.stripe_customer_id &&
      extractStripeCustomerId(sub.customer) !== store.stripe_customer_id
    ) {
      throw new Error('Subscription does not belong to this storefront.');
    }

    const currentItem = sub.items.data[0];
    if (!currentItem) throw new Error('No active subscription item found.');

    if (currentItem.price.id !== proPriceId) {
      await stripe.subscriptions.update(subscriptionId, {
        items: [{ id: currentItem.id, price: proPriceId }],
        // Use 'always_invoice' to bill the prorated difference immediately, or 'create_prorations' to roll into next renewal
        proration_behavior: 'create_prorations',
        metadata: { ...sub.metadata, storefront_id: storefrontId, tier: 'PROFESSIONAL' },
      });
    }

    const { data: currentStore } = await supabase
      .from('storefronts')
      .select('audit_notes')
      .eq('id', storefrontId)
      .single();

    const existingLogs = Array.isArray(currentStore?.audit_notes) ? currentStore.audit_notes : [];
    const upgradeLog = {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      author: 'SYSTEM',
      type: 'TIER_UPGRADED',
      message:
        'Subscription upgraded from Standard ($5/mo) to Professional ($15/mo). Prorated difference applied to next invoice.',
    };

    await supabase
      .from('storefronts')
      .update({
        plan_tier: 'Professional',
        audit_notes: [...existingLogs, upgradeLog],
        updated_at: new Date().toISOString(),
      })
      .eq('id', storefrontId);

    // Bust caches across Home, Ledger, and this Storefront's Grid in one shot
    revalidatePath('/dashboard', 'layout');
    revalidatePath('/dashboard/ledger', 'page');
    revalidatePath(`/dashboard/storefronts/${storefrontId}`, 'layout');

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}