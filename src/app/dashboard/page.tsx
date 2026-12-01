/* src/app/dashboard/page.tsx */
import React from 'react';
import Link from 'next/link';
import { AlertTriangle, ArrowRight } from 'lucide-react';
import { createClient } from '@/utils/supabase/server';
import { WEBSITE_COPY, ROUTES } from '@/utils/glossary';
import { STOREFRONT_LIFECYCLE, StorefrontStatus } from '@/config/lifecycle';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';

import StorefrontIntakePanel, { ApplicationItem } from '@/components/dashboard/overview/StorefrontIntakePanel';
import PlatformTrackerPanel from '@/components/dashboard/overview/PlatformTrackerPanel';
import TelemetryRow from '@/components/dashboard/overview/TelemetryRow';
import NetworkPulse from '@/components/dashboard/overview/NetworkPulse';
import ActiveClientRequests from '@/components/dashboard/overview/ActiveClientRequests';
import QuickQrCard from '@/components/dashboard/overview/QuickQrCard';

export const dynamic = 'force-dynamic';

export default async function DashboardOverview() {
  const supabase = await createClient();
  const copy = WEBSITE_COPY.DASHBOARD.OVERVIEW;

  let recentLeads: ApplicationItem[] = [];
  try {
    const { data: applications, error } = await supabase
      .from('storefront_applications')
      .select('*')
      .eq('status', 'PENDING')
      .order('is_priority', { ascending: false, nullsFirst: false })
      .order('created_at', { ascending: true })
      .limit(6);

    if (!error && applications) {
      recentLeads = applications.map((app) => ({
        id: app.id,
        type: 'LEAD',
        title: app.business_name || 'New Application',
        subtitle: app.contact_email,
        email: app.contact_email,
        applicant_name: app.contact_name || app.applicant_name,
        created_at: app.created_at,
        is_priority: app.is_priority,
        link: ROUTES.DASHBOARD.STOREFRONT_APPLICATION(app.id),
      }));
    }
  } catch (err) {
    console.error('Failed to fetch pending applications:', err);
  }

  let flaggedStorefronts: any[] = [];
  try {
    const { data: flagged, error } = await supabase
      .from('storefronts')
      .select('id, business_name, slug, status, updated_at')
      .eq('is_template', false)
      .in('status', ['MAINTENANCE', 'PAST_DUE', 'PAYMENT_FAILED', 'HIDDEN'])
      .order('updated_at', { ascending: false });

    if (!error && flagged) {
      flaggedStorefronts = flagged;
    }
  } catch (err) {
    console.error('Failed to fetch maintenance/billing alerts:', err);
  }

  const hasBillingIssue = flaggedStorefronts.some((s) =>
    ['PAST_DUE', 'PAYMENT_FAILED'].includes((s.status || '').toUpperCase())
  );

  let activeRequests: any[] = [];
  try {
    const { data: tickets, error } = await supabase
      .from('support_tickets')
      .select('*')
      .eq('status', 'OPEN')
      .order('created_at', { ascending: false })
      .limit(5);

    if (error) throw error;

    if (tickets && tickets.length > 0) {
      const storefrontIds = [...new Set(tickets.map((t) => t.storefront_id))];

      const { data: storefrontsData } = await supabase
        .from('storefronts')
        .select('id, business_name')
        .in('id', storefrontIds);

      const storefrontMap = storefrontsData?.reduce((acc: any, curr: any) => {
        acc[curr.id] = curr.business_name;
        return acc;
      }, {});

      activeRequests = tickets.map((t) => ({
        ...t,
        storefronts: { business_name: storefrontMap?.[t.storefront_id] || 'Client Workspace' },
      }));
    }
  } catch (err) {
    console.error('Failed to fetch client requests:', err);
  }

  return (
    <div className={DASHBOARD_UI.PAGE}>

      {/* HEADER */}
      <div className={DASHBOARD_UI.PAGE_HEADER}>
        <div>
          <h1 className={DASHBOARD_UI.TEXT.PAGE_TITLE}>{copy.TITLE}</h1>
          <p className={DASHBOARD_UI.TEXT.PAGE_SUBTITLE}>Welcome back. Here is your operational pulse.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-bold text-emerald-500 tracking-widest uppercase">System Online</span>
        </div>
      </div>

      {/* 1. COMPACT BILLING / MAINTENANCE ALERT STRIP */}
      {flaggedStorefronts.length > 0 && (
        <div
          className={`flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl border ${
            hasBillingIssue
              ? 'bg-red-500/5 border-red-500/30'
              : 'bg-yellow-500/5 border-yellow-500/30'
          }`}
        >
          <div className="flex flex-wrap items-center gap-2.5 min-w-0">
            <AlertTriangle
              size={16}
              className={hasBillingIssue ? 'text-red-400 animate-pulse shrink-0' : 'text-yellow-400 shrink-0'}
            />
            <span
              className={`text-xs font-black uppercase tracking-widest ${
                hasBillingIssue ? 'text-red-400' : 'text-yellow-400'
              }`}
            >
              {hasBillingIssue ? 'Billing Alert:' : 'Offline / Maintenance:'}
            </span>

            <div className="flex flex-wrap items-center gap-2">
              {flaggedStorefronts.map((store) => {
                const statusCfg = STOREFRONT_LIFECYCLE[store.status as StorefrontStatus];
                return (
                  <Link
                    key={store.id}
                    href={ROUTES.DASHBOARD.STOREFRONT(store.id)}
                    className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900/90 hover:bg-zinc-800 border border-zinc-700/70 text-xs font-semibold text-white transition-colors"
                  >
                    <span>{store.business_name}</span>
                    <span className="text-[10px] font-mono uppercase text-zinc-400">
                      · {statusCfg?.label || store.status}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>

          <Link
            href={ROUTES.DASHBOARD.STOREFRONTS}
            className={`${DASHBOARD_UI.TEXT.ACTION_LINK} ${
              hasBillingIssue ? 'text-red-400 hover:text-red-300' : 'text-yellow-400 hover:text-yellow-300'
            }`}
          >
            Manage <ArrowRight size={13} />
          </Link>
        </div>
      )}

      {/* 2. PENDING APPLICATIONS */}
      <StorefrontIntakePanel items={recentLeads} copy={copy.DIRECTIVE} />

      {/* 3. CIRCULAR TELEMETRY STRIP */}
      <TelemetryRow />

      {/* 4. MAIN OPERATIONS GRID */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8 space-y-5">
          <NetworkPulse />
          <QuickQrCard />
        </div>

        <div className="xl:col-span-4 space-y-5">
          <ActiveClientRequests requests={activeRequests} />
          <PlatformTrackerPanel copy={copy.INFRASTRUCTURE} />
        </div>
      </div>

    </div>
  );
}