/* src/app/actions/billing/security.ts */
import Stripe from 'stripe';
import { headers } from 'next/headers';
import { createClient } from '@/utils/supabase/server';

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
  apiVersion: '2026-02-25.clover',
});

const ADMIN_EMAILS = [
  process.env.NEXT_PUBLIC_ADMIN_EMAIL,
  process.env.ADMIN_EMAIL,
  'courtney@alternativesolutions.io',
]
  .filter(Boolean)
  .map((e) => String(e).toLowerCase());

export async function getAuthenticatedUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !user.email) {
    throw new Error('Unauthorized: Active session required.');
  }

  return {
    supabase,
    user,
    isAdmin: ADMIN_EMAILS.includes(user.email.toLowerCase()),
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
  if (isAdmin) return { supabase, isAdmin: true };
  if (adminOnly) throw new Error('Unauthorized: Admin clearance required.');

  let query = supabase.from('storefronts').select('id, contact_email');
  if (storefrontId) {
    query = query.eq('id', storefrontId);
  } else if (customerId) {
    query = query.eq('stripe_customer_id', customerId);
  } else {
    throw new Error('Unauthorized: Missing billing target.');
  }

  const { data: store } = await query.maybeSingle();
  if (!store || store.contact_email?.toLowerCase() !== user.email!.toLowerCase()) {
    throw new Error('Unauthorized: You do not have access to this billing record.');
  }

  return { supabase, isAdmin: false };
}

export async function resolveAppOrigin() {
  const headersList = await headers();
  return (
    headersList.get('origin') ||
    process.env.NEXT_PUBLIC_BASE_URL ||
    'https://www.alternativesolutions.io'
  );
}