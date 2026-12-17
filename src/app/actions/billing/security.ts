/* src/app/actions/billing/security.ts */
import Stripe from 'stripe';
import { headers } from 'next/headers';
import { createClient } from '@/utils/supabase/server';
import { isAdminEmail } from '@/utils/portal';
import { userHasStorefrontAccess } from '@/utils/portal-server';

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
  apiVersion: '2026-02-25.clover',
});

export interface VerifiedStoreBillingRecord {
  id: string;
  contact_email: string | null;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
}

export function extractStripeCustomerId(
  customer: string | Stripe.Customer | Stripe.DeletedCustomer | null | undefined
): string | null {
  if (!customer) return null;
  return typeof customer === 'string' ? customer : customer.id;
}

export async function getAuthenticatedUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !user.email) {
    throw new Error('Unauthorized: Active session required.');
  }

  const email = user.email;

  return {
    supabase,
    user: { ...user, email },
    isAdmin: isAdminEmail(email),
  };
}

export async function verifyBillingAccess({
  storefrontId,
  customerId,
  adminOnly = false,
}: {
  storefrontId?: string;
  customerId?: string;
  adminOnly?: boolean;
}) {
  const { supabase, user, isAdmin } = await getAuthenticatedUser();

  if (isAdmin) {
    let store: VerifiedStoreBillingRecord | null = null;
    if (storefrontId || customerId) {
      let adminQuery = supabase
        .from('storefronts')
        .select('id, contact_email, stripe_customer_id, stripe_subscription_id');
      if (storefrontId) adminQuery = adminQuery.eq('id', storefrontId);
      if (customerId) adminQuery = adminQuery.eq('stripe_customer_id', customerId);
      const { data } = await adminQuery.maybeSingle();
      store = data ?? null;
    }
    return { supabase, user, isAdmin: true as const, store };
  }

  if (adminOnly) {
    throw new Error('Unauthorized: Admin clearance required.');
  }

  if (!storefrontId && !customerId) {
    throw new Error('Unauthorized: Missing billing target.');
  }

  // Enforce BOTH identifiers whenever both are supplied (prevents cross-tenant IDOR)
  let query = supabase
    .from('storefronts')
    .select('id, contact_email, stripe_customer_id, stripe_subscription_id');

  if (storefrontId) {
    query = query.eq('id', storefrontId);
  }
  if (customerId) {
    query = query.eq('stripe_customer_id', customerId);
  }

  const { data: store } = await query.maybeSingle();
  if (!store) {
    throw new Error('Unauthorized: You do not have access to this billing record.');
  }

  const hasAccess = await userHasStorefrontAccess(supabase, user.email, store);
  if (!hasAccess) {
    throw new Error('Unauthorized: You do not have access to this billing record.');
  }

  return {
    supabase,
    user,
    isAdmin: false as const,
    store: store as VerifiedStoreBillingRecord,
  };
}

export async function resolveAppOrigin(): Promise<string> {
  const fallback = (
    process.env.NODE_ENV === 'development'
      ? 'http://localhost:3000'
      : process.env.NEXT_PUBLIC_BASE_URL ||
        process.env.NEXT_PUBLIC_SITE_URL ||
        'https://www.alternativesolutions.io'
  ).replace(/\/$/, '');

  const allowedOrigins = new Set<string>(
    [
      'https://www.alternativesolutions.io',
      'https://alternativesolutions.io',
      'https://storefronts.alternativesolutions.io',
      fallback,
      process.env.NEXT_PUBLIC_BASE_URL,
      process.env.NEXT_PUBLIC_SITE_URL,
      process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
      ...(process.env.NODE_ENV === 'development'
        ? ['http://localhost:3000', 'http://127.0.0.1:3000']
        : []),
    ]
      .filter((v): v is string => Boolean(v))
      .map((v) => v.replace(/\/$/, ''))
  );

  const headersList = await headers();
  const rawOrigin = headersList.get('origin')?.trim().replace(/\/$/, '');

  if (rawOrigin && allowedOrigins.has(rawOrigin)) {
    return rawOrigin;
  }

  return fallback;
}
