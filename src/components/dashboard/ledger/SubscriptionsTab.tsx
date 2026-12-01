/* src/components/dashboard/ledger/SubscriptionsTab.tsx */
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { CreditCard, RefreshCw, Loader2, AlertTriangle, ArrowRight } from 'lucide-react';
import { getLedgerSnapshot } from '@/app/actions/billing';
import type { MonthlyRevenuePoint } from '@/app/actions/billing/ledger';
import { ROUTES } from '@/utils/glossary';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';
import MonthlyRevenueChart from './MonthlyRevenueChart';
import MetricsOverview from './MetricsOverview';
import ActiveSubscriptionsTable from './ActiveSubscriptionsTable';
import GlobalPaymentHistory from './feed/GlobalPaymentHistory';
import ReceiptModal from './ReceiptModal';

export default function SubscriptionsTab() {
  const [enrichedStorefronts, setEnrichedStorefronts] = useState<any[]>([]);
  const [globalInvoices, setGlobalInvoices] = useState<any[]>([]);
  const [monthlySeries, setMonthlySeries] = useState<MonthlyRevenuePoint[]>([]);
  const [metrics, setMetrics] = useState({
    gross: 0,
    net: 0,
    discount: 0,
    foundation: 0,
    pro: 0,
    collectedThisMonth: 0,
    upcomingThisMonth: 0,
  });
  const [health, setHealth] = useState({ live: 0, pipeline: 0, paused: 0, pastDue: 0, atRiskAmount: 0 });
  const [diagnostics, setDiagnostics] = useState({ env: 'UNKNOWN', count: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [previewReceiptUrl, setPreviewReceiptUrl] = useState<string | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<string | null | undefined>(undefined);

  const applySnapshot = useCallback((res: Awaited<ReturnType<typeof getLedgerSnapshot>>) => {
    if (res.success) {
      setEnrichedStorefronts(res.enrichedStorefronts);
      setGlobalInvoices(res.globalInvoices);
      setMonthlySeries(res.monthlySeries);
      setMetrics({
        gross: res.metrics.gross,
        net: res.metrics.net,
        discount: res.metrics.discount,
        foundation: res.metrics.foundation,
        pro: res.metrics.pro,
        collectedThisMonth: res.metrics.collectedThisMonth,
        upcomingThisMonth: res.metrics.upcomingThisMonth,
      });
      setHealth(res.health);
      setDiagnostics(res.diagnostics);
      if (res.warning) setSyncError(res.warning);
    } else {
      setSyncError(res.error);
    }
    setIsLoading(false);
  }, []);

  const loadSnapshot = useCallback(async () => {
    setIsLoading(true);
    setSyncError(null);
    const res = await getLedgerSnapshot();
    applySnapshot(res);
  }, [applySnapshot]);

  useEffect(() => {
    let active = true;
    getLedgerSnapshot().then((res) => {
      if (!active) return;
      applySnapshot(res);
    });
    return () => {
      active = false;
    };
  }, [applySnapshot]);

  const pastDueStores = enrichedStorefronts.filter((s) => s.isPastDue);

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-20 relative">
      {/* HEADER */}
      <div className={`${DASHBOARD_UI.PANEL} flex flex-col sm:flex-row sm:items-center justify-between gap-4`}>
        <div>
          <h2 className={`${DASHBOARD_UI.TEXT.SECTION_TITLE} flex items-center gap-2 text-base`}>
            <CreditCard size={18} className="text-emerald-400 shrink-0" /> Storefront Subscriptions
          </h2>
          <p className={`${DASHBOARD_UI.TEXT.META} text-zinc-400 mt-0.5`}>
            Live client subscriptions, monthly Stripe cashflow, and past-due alerts.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {!isLoading && (
            <>
              <span
                className={`${DASHBOARD_UI.CONTROL.BADGE} font-bold ${
                  diagnostics.env === 'LIVE MODE'
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                    : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                }`}
              >
                {diagnostics.env}
              </span>
              <span className={`${DASHBOARD_UI.CONTROL.BADGE} bg-zinc-900 text-zinc-400 border-zinc-800 hidden sm:inline-block`}>
                Invoices: {diagnostics.count}
              </span>
            </>
          )}

          <button type="button" onClick={loadSnapshot} className={DASHBOARD_UI.CONTROL.BTN_SECONDARY}>
            {isLoading ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
            Sync Stripe
          </button>
        </div>
      </div>

      {/* PAST-DUE ALERT STRIP */}
      {pastDueStores.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-red-500/5 border border-red-500/30">
          <div className="flex flex-wrap items-center gap-2.5 min-w-0">
            <AlertTriangle size={16} className="text-red-400 animate-pulse shrink-0" />
            <span className="text-xs font-black uppercase tracking-widest text-red-400">
              Payment Failed ({pastDueStores.length} · ${health.atRiskAmount}/mo at risk):
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {pastDueStores.map((store) => (
                <Link
                  key={store.id}
                  href={ROUTES.DASHBOARD.STOREFRONT(store.id)}
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900/90 hover:bg-zinc-800 border border-red-500/30 text-xs font-semibold text-white transition-colors"
                >
                  <span>{store.business_name}</span>
                  <span className="text-[10px] font-mono text-red-400">${store.actualPaid}/mo</span>
                </Link>
              ))}
            </div>
          </div>

          <Link
            href={ROUTES.DASHBOARD.STOREFRONTS}
            className={`${DASHBOARD_UI.TEXT.ACTION_LINK} text-red-400 hover:text-red-300`}
          >
            Manage <ArrowRight size={13} />
          </Link>
        </div>
      )}

      {/* SUBSCRIPTION HEALTH BREAKDOWN */}
      <div className={`${DASHBOARD_UI.HAIRLINE_GRID} grid grid-cols-2 lg:grid-cols-4`}>
        <div className={`${DASHBOARD_UI.HAIRLINE_CELL} flex items-center justify-between`}>
          <span className={DASHBOARD_UI.TEXT.EYEBROW}>Live &amp; Active</span>
          <span className="text-xl font-black text-emerald-400 font-mono">{health.live}</span>
        </div>
        <div className={`${DASHBOARD_UI.HAIRLINE_CELL} flex items-center justify-between`}>
          <span className={DASHBOARD_UI.TEXT.EYEBROW}>In Pipeline</span>
          <span className="text-xl font-black text-cyan-400 font-mono">{health.pipeline}</span>
        </div>
        <div className={`${DASHBOARD_UI.HAIRLINE_CELL} flex items-center justify-between`}>
          <span className={DASHBOARD_UI.TEXT.EYEBROW}>Maint. / Hidden</span>
          <span className="text-xl font-black text-amber-400 font-mono">{health.paused}</span>
        </div>
        <div className={`${DASHBOARD_UI.HAIRLINE_CELL} flex items-center justify-between`}>
          <span className={DASHBOARD_UI.TEXT.EYEBROW}>Payment Failed</span>
          <span className={`text-xl font-black font-mono ${health.pastDue > 0 ? 'text-red-400' : 'text-zinc-500'}`}>
            {health.pastDue}
          </span>
        </div>
      </div>

      {syncError && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 flex items-center gap-3">
          <AlertTriangle className="text-red-400 w-5 h-5 shrink-0" />
          <div>
            <p className="text-xs font-bold text-red-400 uppercase tracking-widest">Database Sync Error</p>
            <p className="text-xs font-mono text-red-300 mt-1">{syncError}</p>
          </div>
        </div>
      )}

      {/* KPI STRIP */}
      <MetricsOverview
        metrics={metrics}
        activeCount={enrichedStorefronts.length}
        enrichedStorefronts={enrichedStorefronts}
        isLoading={isLoading}
      />

      {/* REAL 6-MONTH CLEARED VS EXPECTED CHART */}
      <MonthlyRevenueChart
        series={monthlySeries}
        isLoading={isLoading}
        selectedMonth={selectedMonth ?? null}
        onSelectMonth={(monthLabel) => setSelectedMonth(monthLabel)}
      />

      {/* TABLE + MONTHLY FEED */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7">
          <ActiveSubscriptionsTable
            storefronts={enrichedStorefronts}
            isLoading={isLoading}
            onViewReceipt={setPreviewReceiptUrl}
          />
        </div>
        <div className="xl:col-span-5">
          <GlobalPaymentHistory
            globalInvoices={globalInvoices}
            isInvoicesLoading={isLoading}
            onViewReceipt={setPreviewReceiptUrl}
            selectedMonth={selectedMonth}
            onToggleMonth={setSelectedMonth}
          />
        </div>
      </div>

      {previewReceiptUrl && (
        <ReceiptModal url={previewReceiptUrl} onClose={() => setPreviewReceiptUrl(null)} />
      )}
    </div>
  );
}