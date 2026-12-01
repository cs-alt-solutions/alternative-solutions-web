/* src/app/dashboard/page.tsx */
import React from 'react';
import Link from 'next/link';
import { AlertTriangle, ArrowRight } from 'lucide-react';
import { createClient } from '@/utils/supabase/server';
import { WEBSITE_COPY } from '@/utils/glossary';
import { STOREFRONT_LIFECYCLE, StorefrontStatus } from '@/config/lifecycle';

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
        created_at: app.created_at,
        is_priority: app.is_priority,
        link: `/dashboard/storefronts?application=${app.id}`
      }));
    }
  } catch (err) {
    console.error("Failed to fetch pending applications:", err);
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
    console.error("Failed to fetch maintenance/billing alerts:", err);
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
      const storefrontIds = [...new Set(tickets.map(t => t.storefront_id))];

      const { data: storefrontsData } = await supabase
        .from('storefronts')
        .select('id, business_name')
        .in('id', storefrontIds);

      const storefrontMap = storefrontsData?.reduce((acc: any, curr: any) => {
        acc[curr.id] = curr.business_name;
        return acc;
      }, {});

      activeRequests = tickets.map(t => ({
        ...t,
        storefronts: { business_name: storefrontMap?.[t.storefront_id] || 'Client Workspace' }
      }));
    }
  } catch (err) {
    console.error("Failed to fetch client requests:", err);
  }

  return (
    <div className="p-4 md:p-6 w-full space-y-6 animate-in fade-in duration-500">

      <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-4 pb-4 border-b border-zinc-800">
        <div>
          <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight uppercase">
            {copy.TITLE}
          </h1>
          <p className="text-zinc-400 mt-1">Welcome back. Here is your operational status.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="h-3 w-3 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-bold text-emerald-500 tracking-widest uppercase">System Online</span>
        </div>
      </div>

      <TelemetryRow />

      {/* BILLING & MAINTENANCE ALERT STRIP (Red if billing failed, Yellow if Maintenance/Hidden only) */}
      {flaggedStorefronts.length > 0 && (
        <div
          className={`bg-zinc-950 border rounded-2xl overflow-hidden shadow-2xl relative ${
            hasBillingIssue ? 'border-red-500/40' : 'border-yellow-500/40'
          }`}
        >
          <div
            className={`absolute top-0 left-0 w-full h-1 bg-linear-to-r ${
              hasBillingIssue
                ? 'from-red-500 to-rose-600'
                : 'from-yellow-400 to-amber-500'
            }`}
          />
          <div className="p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div
                  className={`p-2 rounded-lg border ${
                    hasBillingIssue
                      ? 'bg-red-500/10 border-red-500/30 text-red-400'
                      : 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400'
                  }`}
                >
                  <AlertTriangle size={16} className={hasBillingIssue ? 'animate-pulse' : ''} />
                </div>
                <div>
                  <h2
                    className={`text-xs font-black uppercase tracking-widest ${
                      hasBillingIssue ? 'text-red-400' : 'text-yellow-400'
                    }`}
                  >
                    {hasBillingIssue
                      ? `Billing Alerts & Offline Storefronts (${flaggedStorefronts.length})`
                      : `Maintenance & Hidden Storefronts (${flaggedStorefronts.length})`}
                  </h2>
                  <p className="text-xs text-zinc-400">
                    {hasBillingIssue
                      ? 'One or more client accounts have a failed payment and need attention.'
                      : 'These client sites are temporarily offline for maintenance or hidden from public view.'}
                  </p>
                </div>
              </div>
              <Link
                href="/dashboard/storefronts"
                className={`text-[10px] font-black uppercase tracking-widest flex items-center gap-1 shrink-0 ${
                  hasBillingIssue
                    ? 'text-red-400 hover:text-red-300'
                    : 'text-yellow-400 hover:text-yellow-300'
                }`}
              >
                View All <ArrowRight size={12} />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
              {flaggedStorefronts.map((store) => {
                const statusCfg = STOREFRONT_LIFECYCLE[store.status as StorefrontStatus];
                const isStoreBilling = ['PAST_DUE', 'PAYMENT_FAILED'].includes(
                  (store.status || '').toUpperCase()
                );
                return (
                  <Link
                    key={store.id}
                    href={`/dashboard/storefronts/${store.id}`}
                    className={`flex items-center justify-between gap-3 p-3 rounded-xl bg-zinc-900/70 hover:bg-zinc-900 border border-zinc-800 transition-all group ${
                      isStoreBilling ? 'hover:border-red-500/40' : 'hover:border-yellow-500/40'
                    }`}
                  >
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-bold text-white truncate transition-colors ${
                          isStoreBilling ? 'group-hover:text-red-300' : 'group-hover:text-yellow-300'
                        }`}
                      >
                        {store.business_name}
                      </p>
                      <p className="text-[10px] font-mono text-zinc-500 truncate">/{store.slug}</p>
                    </div>
                    <span
                      className={`shrink-0 px-2 py-1 rounded text-[10px] font-black uppercase tracking-widest border ${
                        statusCfg?.badgeColor ||
                        (isStoreBilling
                          ? 'bg-red-500/15 text-red-400 border-red-500/40'
                          : 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30')
                      }`}
                    >
                      {statusCfg?.label || store.status}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">

        {/* LEFT COLUMN: The Primary Focus */}
        <div className="xl:col-span-8 space-y-6">
          <div className="bg-zinc-950 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl relative">
            <div className="absolute top-0 left-0 w-full h-1 bg-linear-to-r from-fuchsia-500 to-cyan-500" />
            <StorefrontIntakePanel items={recentLeads} copy={copy.DIRECTIVE} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <NetworkPulse />
            <QuickQrCard />
          </div>
        </div>

        {/* RIGHT COLUMN: Infrastructure & Radars */}
        <div className="xl:col-span-4 space-y-6">

          <div className="bg-zinc-950 border border-amber-500/30 rounded-2xl overflow-hidden shadow-2xl relative animate-in fade-in slide-in-from-top-4">
            <div className="absolute top-0 left-0 w-full h-1 bg-linear-to-r from-amber-500 to-orange-500" />
            <ActiveClientRequests requests={activeRequests} />
          </div>

          <PlatformTrackerPanel copy={copy.INFRASTRUCTURE} />
        </div>

      </div>
    </div>
  );
}