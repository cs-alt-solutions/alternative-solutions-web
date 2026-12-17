/* src/app/portal/[clientId]/page.tsx */
import React from 'react';
import { redirect } from 'next/navigation';
import Stripe from 'stripe';
import { createClient } from '@/utils/supabase/server';
import { createClient as createAdminClient } from '@supabase/supabase-js';
import DashboardModule from '@/components/portal/dashboard/DashboardModule';
import BrainDump from '@/components/portal/onboarding/BrainDump';
import { hasPortalAccess } from '@/config/lifecycle';
import { ROUTES } from '@/config/routes';
import { isAdminEmail } from '@/utils/portal';

export const dynamic = 'force-dynamic';

export default async function ClientDashboardHome({
  params,
  searchParams,
}: {
  params: Promise<{ clientId: string }>;
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { clientId } = await params;
  const resolvedSearchParams = searchParams ? await searchParams : {};
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email) {
    redirect('/login');
  }

  const isAdmin = isAdminEmail(user.email);

  const { data: store } = await supabase
    .from('storefronts')
    .select('status, contact_email')
    .eq('id', clientId)
    .single();

  if (!store) {
    redirect(ROUTES.PORTAL.ROOT);
  }

  // Enforce strict server-side workspace ownership
  const ownsStore =
    store.contact_email?.trim().toLowerCase() === user.email.trim().toLowerCase();

  if (!isAdmin && !ownsStore) {
    redirect(ROUTES.PORTAL.ROOT);
  }

  const currentStatus = store.status;

  // Verify Stripe Checkout Session server-side before auto-promoting from ONBOARDING
  const rawSessionId = resolvedSearchParams?.session_id;
  const sessionId = Array.isArray(rawSessionId) ? rawSessionId[0] : rawSessionId;

  if (currentStatus === 'ONBOARDING' && sessionId && process.env.STRIPE_SECRET_KEY) {
    let verified = false;
    try {
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
      const session = await stripe.checkout.sessions.retrieve(sessionId);

      const isPaid =
        session.payment_status === 'paid' ||
        session.payment_status === 'no_payment_required';

      const metaStoreId =
        session.client_reference_id ||
        session.metadata?.storefront_id ||
        session.metadata?.storefrontId ||
        session.metadata?.clientId;

      const matchesStore = metaStoreId
        ? metaStoreId === clientId
        : Boolean(
            session.customer_details?.email &&
              store.contact_email &&
              session.customer_details.email.trim().toLowerCase() ===
                store.contact_email.trim().toLowerCase()
          );

      if (isPaid && matchesStore) {
        const supabaseAdmin = createAdminClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL as string,
          process.env.SUPABASE_SERVICE_ROLE_KEY as string
        );

        await supabaseAdmin
          .from('storefronts')
          .update({
            status: 'PENDING_BUILD',
            stripe_customer_id:
              typeof session.customer === 'string' ? session.customer : undefined,
            stripe_subscription_id:
              typeof session.subscription === 'string' ? session.subscription : undefined,
          })
          .eq('id', clientId);

        verified = true;
      }
    } catch (err) {
      console.error('Stripe session verification failed:', err);
    }

    if (verified) {
      // Clean redirect reloads layout.tsx with PortalSidebar unlocked
      redirect(ROUTES.PORTAL.OVERVIEW(clientId));
    }
  }

  if (currentStatus === 'ONBOARDING' && !isAdmin) {
    return <BrainDump clientId={clientId} contactEmail={store.contact_email} />;
  }

  if (!isAdmin && !hasPortalAccess(currentStatus)) {
    redirect(ROUTES.PORTAL.ROOT);
  }

  return <DashboardModule clientId={clientId} />;
}