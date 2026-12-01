/* src/components/dashboard/ledger/SubscriptionsTab.tsx */
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { supabase } from '@/utils/supabase';
import { CreditCard, RefreshCw, Loader2, AlertTriangle, ArrowRight } from 'lucide-react';
import { getGlobalInvoices } from '@/app/actions/billing';
import { classifyStorefront } from '@/config/dashboard/overview';
import { ROUTES } from '@/utils/glossary';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';
import GlobalPaymentHistory from './feed/GlobalPaymentHistory';
import MetricsOverview from './MetricsOverview';
import ActiveSubscriptionsTable from './ActiveSubscriptionsTable';
import ReceiptModal from './ReceiptModal';

export default function SubscriptionsTab() {
  const [enrichedStorefronts, setEnrichedStorefronts] = useState<any[]>([]);
  const [globalInvoices, setGlobalInvoices] = useState<any[]>([]);
  const [metrics, setMetrics] = useState({ gross: 0, net: 0, discount: 0, foundation: 0, pro: 0 });
  const [health, setHealth] = useState({
    live: 0,
    pipeline: 0,
    paused: 0,
    pastDue: 0,
    atRiskAmount: 0,
  });
  const [diagnostics, setDiagnostics] = useState({ env: 'UNKNOWN', count: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [isInvoicesLoading, setIsInvoicesLoading] = useState(true);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [previewReceiptUrl, setPreviewReceiptUrl] = useState<string | null>(null);

  const fetchAllData = useCallback(async () => {
    setIsLoading(true);
    setIsInvoicesLoading(true);
    setSyncError(null);

    const { data: rawStores, error } = await supabase
      .from('storefronts')
      .select(
        'id, business_name, contact_email, plan_tier, created_at, status, is_template, stripe_subscription_id, stripe_customer_id, current_period_end'
      )
      .not('stripe_subscription_id', 'is', null)
      .order('created_at', { ascending: false });

    if (error) {
      setSyncError(`Database Error: ${error.message}`);
      setIsLoading(false);
      setIsInvoicesLoading(false);
      return;
    }

    // Keep all non-template, non-canceled billed storefronts (including PAST_DUE & LIVE_TEST)
    const activeStores = (rawStores || []).filter((store) => {
      const bucket = classifyStorefront(store);
      return bucket !== 'PROTOTYPE' && bucket !== 'IGNORED';
    });

    const invoiceData = await getGlobalInvoices();
    const validInvoices = invoiceData.success && invoiceData.invoices ? invoiceData.invoices : [];

    if (invoiceData.success && invoiceData.diagnostics) {
      setDiagnostics({
        env: invoiceData.diagnostics.environment,
        count: invoiceData.diagnostics.rawCount,
      });
    }

    const allLedger = validInvoices.map((inv: any) => {
      const matchedStore = activeStores.find(
        (s: any) =>
          (s.stripe_customer_id && inv.customerId && s.stripe_customer_id === inv.customerId) ||
          (s.stripe_subscription_id && inv.subscriptionId && s.stripe_subscription_id === inv.subscriptionId)
      );
      return {
        ...inv,
        storefrontName: matchedStore ? matchedStore.business_name : 'Unlinked Stripe Payment',
        isMatched: !!matchedStore,
      };
    });

    const strictLedger = allLedger.filter((inv: any) => inv.isMatched);
    setGlobalInvoices(strictLedger);

    let gross = 0;
    let net = 0;
    let foundation = 0;
    let pro = 0;
    let live = 0;
    let pipeline = 0;
    let paused = 0;
    let pastDue = 0;
    let atRiskAmount = 0;

    const enriched = activeStores.map((store: any) => {
      const rawStatus = (store.status || '').toUpperCase().trim();
      const bucket = classifyStorefront(store);
      const isPastDue = ['PAST_DUE', 'PAYMENT_FAILED'].includes(rawStatus);

      const displayTier = store.plan_tier || 'Standard';
      const isPro =
        displayTier.toLowerCase().includes('pro') ||
        displayTier.toLowerCase().includes('professional');
      const expectedPrice = isPro ? 15 : 5;

      if (isPro) pro++;
      else foundation++;

      if (isPastDue) pastDue++;
      else if (bucket === 'LIVE') live++;
      else if (bucket === 'ATTENTION') paused++;
      else pipeline++;

      gross += expectedPrice;

      const storeInvoices = strictLedger.filter(
        (inv: any) =>
          (store.stripe_customer_id && inv.customerId === store.stripe_customer_id) ||
          (store.stripe_subscription_id && inv.subscriptionId === store.stripe_subscription_id)
      );

      const ltv = storeInvoices.reduce((sum: number, inv: any) => sum + (Number(inv.amount) || 0), 0);

      let actualPaid = expectedPrice;
      let originalPrice = expectedPrice;
      let isPromo = false;
      let promoDetails = '';

      if (storeInvoices.length > 0) {
        const latestInv = storeInvoices[0];
        actualPaid =
          latestInv.amount !== undefined && latestInv.amount !== null
            ? Number(latestInv.amount)
            : expectedPrice;
        originalPrice =
          latestInv.subtotal !== undefined && latestInv.subtotal !== null
            ? Number(latestInv.subtotal)
            : expectedPrice;

        if (originalPrice > actualPaid) {
          isPromo = true;
          promoDetails = actualPaid === 0 ? '100% OFF' : 'DISCOUNT APPLIED';
        }
      }

      if (isPastDue) atRiskAmount += actualPaid;
      net += actualPaid;

      return {
        ...store,
        displayTier,
        expectedPrice: originalPrice,
        actualPaid,
        ltv,
        isPromo,
        promoDetails,
        isPastDue,
        invoices: storeInvoices,
      };
    });

    setEnrichedStorefronts(enriched);
    setMetrics({ gross, net, discount: gross - net, foundation, pro });
    setHealth({ live, pipeline, paused, pastDue, atRiskAmount });

    if (invoiceData.error) setSyncError(invoiceData.error);

    setIsLoading(false);
    setIsInvoicesLoading(false);
  }, []);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  const pastDueStores = enrichedStorefronts.filter((s) => s.isPastDue);

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-20 relative">
      {/* HEADER */}
      <div className={`${DASHBOARD_UI.PANEL} flex flex-col sm:flex-row sm:items-center justify-between gap-4`}>
        <div>
          <h2 className={`${DASHBOARD_UI.TEXT.PAGE_TITLE} flex items-center gap-2.5`}>
            <CreditCard size={22} className="text-emerald-400 shrink-0" /> Storefront Revenue
          </h2>
          <p className={DASHBOARD_UI.TEXT.PAGE_SUBTITLE}>
            Live client subscriptions, pipeline billing, and past-due alerts.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {!isInvoicesLoading && (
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

          <button type="button" onClick={fetchAllData} className={DASHBOARD_UI.CONTROL.BTN_SECONDARY}>
            {isLoading || isInvoicesLoading ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <RefreshCw size={14} />
            )}
            Sync Stripe
          </button>
        </div>
      </div>

      {/* PAST-DUE ALERT STRIP (Never hides failed clients from financial view) */}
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

      <MetricsOverview
        metrics={metrics}
        activeCount={enrichedStorefronts.length}
        enrichedStorefronts={enrichedStorefronts}
        isLoading={isLoading}
      />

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
            isInvoicesLoading={isInvoicesLoading}
            onViewReceipt={setPreviewReceiptUrl}
          />
        </div>
      </div>

      {previewReceiptUrl && (
        <ReceiptModal url={previewReceiptUrl} onClose={() => setPreviewReceiptUrl(null)} />
      )}
    </div>
  );
}