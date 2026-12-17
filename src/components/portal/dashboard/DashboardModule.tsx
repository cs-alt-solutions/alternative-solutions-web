/* src/components/portal/dashboard/DashboardModule.tsx */
import React from 'react';
import { createClient } from '@/utils/supabase/server';
import { STOREFRONT_LIFECYCLE, StorefrontStatus } from '@/config/lifecycle';
import {
  formatDateCountdown,
  getBillingMethod,
  getCashPassStatus,
  getPlanPricing,
  getStatusDotClass,
  resolveStoreLogo,
  resolveStoreUrls,
} from '@/utils/portal';
import DashboardCommandBanner from './DashboardCommandBanner';
import DashboardQuickActions from './DashboardQuickActions';
import WorkspaceStatusCard from './WorkspaceStatusCard';
import SupportSnapshotCard from './SupportSnapshotCard';
import IncomingMessage from './IncomingMessage';

export default async function DashboardModule({ clientId }: { clientId: string }) {
  const supabase = await createClient();

  const [{ data: store }, { data: tickets }, { data: dispatchHistory }] = await Promise.all([
    supabase.from('storefronts').select('*').eq('id', clientId).single(),
    supabase
      .from('support_tickets')
      .select('id, category, topic, status')
      .eq('storefront_id', clientId)
      .order('created_at', { ascending: false })
      .limit(3),
    supabase.from('platform_updates').select('*').order('created_at', { ascending: false }).limit(10),
  ]);

  const businessName = store?.business_name || 'My Workspace';
  const logo = resolveStoreLogo(store);
  const statusKey = (store?.status as StorefrontStatus) || 'PENDING_BUILD';
  const statusConfig = STOREFRONT_LIFECYCLE[statusKey] || STOREFRONT_LIFECYCLE['PENDING_BUILD'];
  const statusDotClass = getStatusDotClass(statusKey);

  const plan = getPlanPricing(store?.plan_tier);
  const billingMethod = getBillingMethod(store);
  const cashPassStatus = getCashPassStatus(store);
  const paidThrough = formatDateCountdown(store?.paid_through_date);
  const handoffDue = formatDateCountdown(store?.cash_payment_due_date);
  const urls = resolveStoreUrls(store);

  const billingSummary =
    billingMethod === 'CASH'
      ? cashPassStatus === 'PLEDGED_UNPAID'
        ? handoffDue.formatted
          ? `Cash Pass • Due ${handoffDue.formatted}`
          : 'Cash Pass • 7d Window'
        : paidThrough.formatted
          ? `Cash Pass • Thru ${paidThrough.formatted}`
          : 'Cash Pass'
      : `$${plan.monthlyPrice}/mo`;

  return (
    <div className="max-w-7xl mx-auto w-full animate-in fade-in duration-500 pb-10 flex flex-col gap-6">
      <DashboardCommandBanner
        clientId={clientId}
        businessName={businessName}
        logo={logo}
        statusLabel={statusConfig.label}
        statusBadgeColor={statusConfig.badgeColor}
        statusDotClass={statusDotClass}
        publicUrl={urls.publicUrl}
        hasSlug={Boolean(store?.slug)}
      />

      <DashboardQuickActions clientId={clientId} />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-stretch">
        <div className="xl:col-span-2 flex">
          <IncomingMessage history={dispatchHistory || []} />
        </div>

        <div className="xl:col-span-1 flex flex-col gap-6">
          <WorkspaceStatusCard
            clientId={clientId}
            statusLabel={statusConfig.label}
            statusDotClass={statusDotClass}
            hasSlug={Boolean(store?.slug)}
            slug={store?.slug || null}
            customDomain={store?.custom_domain || null}
            isDomainReady={urls.isDomainReady}
            publicUrl={urls.publicUrl}
            displayHost={urls.displayHost}
            hasCustomDomain={urls.hasCustomDomain}
            planLabel={plan.label}
            billingSummary={billingSummary}
          />
          <SupportSnapshotCard clientId={clientId} tickets={tickets || []} />
        </div>
      </div>
    </div>
  );
}
