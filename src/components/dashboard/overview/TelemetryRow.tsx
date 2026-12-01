/* src/components/dashboard/overview/TelemetryRow.tsx */
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '@/utils/supabase';
import { Loader2, CheckCircle2 } from 'lucide-react';
import { getGlobalInvoices } from '@/app/actions/billing';
import { OVERVIEW_COPY, classifyStorefront } from '@/config/dashboard/overview';

function RadialRing({
  percentage,
  strokeColor,
  trackColor = 'stroke-zinc-800/80',
  label,
  sublabel,
}: {
  percentage: number;
  strokeColor: string;
  trackColor?: string;
  label: string;
  sublabel?: string;
}) {
  const radius = 27;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percentage));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
      <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
        <circle
          cx="32"
          cy="32"
          r={radius}
          fill="none"
          strokeWidth="5"
          className={trackColor}
        />
        <circle
          cx="32"
          cy="32"
          r={radius}
          fill="none"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={`${strokeColor} transition-all duration-700`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        <span className="text-sm font-black text-white">{label}</span>
        {sublabel && (
          <span className="text-[8px] font-mono text-zinc-500 uppercase mt-0.5">
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
}

export default function TelemetryRow() {
  const [metrics, setMetrics] = useState({
    expectedMrr: 0,
    collectedThisMonth: 0,
    upcomingThisMonth: 0,
    totalDeployed: 0,
    activeBuilds: 0,
    holdingCount: 0,
    onboardingCount: 0,
    assetsOrReviewCount: 0,
    awaitingReview: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const copy = OVERVIEW_COPY.TELEMETRY;

  useEffect(() => {
    const fetchTelemetry = async () => {
      setIsLoading(true);

      try {
        const { data: storefronts } = await supabase
          .from('storefronts')
          .select('status, plan_tier, stripe_subscription_id, stripe_customer_id, is_template, is_published');

        let expected = 0;
        let collectedMonth = 0;
        let deployed = 0;
        let activeWorkshop = 0;
        let holding = 0;
        let onboarding = 0;
        let assetsOrReview = 0;

        if (storefronts) {
          storefronts.forEach((store) => {
            const bucket = classifyStorefront(store);
            if (bucket === 'LIVE') {
              deployed++;
            } else if (bucket === 'HOLDING') {
              holding++;
              if (store.status === 'ONBOARDING' || store.status === 'AWAITING_PAYMENT') {
                onboarding++;
              } else {
                assetsOrReview++;
              }
            } else if (bucket === 'WORKSHOP') {
              activeWorkshop++;
            }
          });

          const activeStores = storefronts.filter((store) => {
            const bucket = classifyStorefront(store);
            return (bucket === 'LIVE' || bucket === 'HOLDING' || bucket === 'WORKSHOP') && Boolean(store.stripe_subscription_id);
          });

          const invoiceData = await getGlobalInvoices();
          const validInvoices = invoiceData.success && invoiceData.invoices ? invoiceData.invoices : [];

          const activeCustomerIds = activeStores.map((s) => s.stripe_customer_id).filter(Boolean);
          const strictLedger = validInvoices.filter((inv: any) => activeCustomerIds.includes(inv.customerId));

          const now = new Date();
          const currentMonth = now.getMonth();
          const currentYear = now.getFullYear();

          strictLedger.forEach((inv: any) => {
            if (!inv.date) return;
            const invDate = new Date(inv.date);
            if (invDate.getMonth() === currentMonth && invDate.getFullYear() === currentYear) {
              collectedMonth += Number(inv.amount || 0);
            }
          });

          activeStores.forEach((store) => {
            const rawTier = (store.plan_tier || '').toLowerCase();
            const isPro = rawTier.includes('pro') || rawTier.includes('professional');
            const expectedPrice = isPro ? 15 : 5;

            const storeInvoices = strictLedger.filter((inv: any) => inv.customerId === store.stripe_customer_id);
            const effectiveRate =
              storeInvoices.length > 0 && storeInvoices[0].amount !== undefined
                ? Number(storeInvoices[0].amount)
                : expectedPrice;

            expected += effectiveRate;
          });
        }

        const { count: reviewCount } = await supabase
          .from('storefront_applications')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'PENDING');

        setMetrics({
          expectedMrr: expected,
          collectedThisMonth: collectedMonth,
          upcomingThisMonth: Math.max(0, expected - collectedMonth),
          totalDeployed: deployed,
          activeBuilds: activeWorkshop,
          holdingCount: holding,
          onboardingCount: onboarding,
          assetsOrReviewCount: assetsOrReview,
          awaitingReview: reviewCount || 0,
        });
      } catch (err) {
        console.error('Telemetry Sync Error:', err);
      }

      setIsLoading(false);
    };

    fetchTelemetry();
  }, []);

  if (isLoading) {
    return (
      <div className="w-full flex items-center justify-center p-6 bg-zinc-950/60 border border-zinc-800/70 rounded-2xl h-28">
        <Loader2 className="w-5 h-5 text-cyan-500 animate-spin" />
      </div>
    );
  }

  const workshopPct = Math.min(100, (metrics.activeBuilds / 5) * 100);
  const totalInFlight = Math.max(1, metrics.activeBuilds + metrics.holdingCount + metrics.totalDeployed);
  const holdingPct = Math.min(100, (metrics.holdingCount / totalInFlight) * 100);
  const collectedPct = metrics.expectedMrr > 0 ? Math.min(100, (metrics.collectedThisMonth / metrics.expectedMrr) * 100) : 0;
  const leadsPct = metrics.awaitingReview > 0 ? Math.min(100, metrics.awaitingReview * 25) : 100;

  return (
    <div className="border border-zinc-800/70 rounded-2xl overflow-hidden bg-zinc-800/60 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-px">

      {/* 1. APPLICATIONS */}
      <Link
        href="/dashboard/storefronts"
        className="bg-zinc-950/90 hover:bg-zinc-900/70 transition-colors px-6 py-5 flex items-center md:justify-center gap-4 group"
      >
        <RadialRing
          percentage={leadsPct}
          strokeColor={metrics.awaitingReview > 0 ? 'stroke-fuchsia-400' : 'stroke-zinc-700'}
          label={`${metrics.awaitingReview}`}
          sublabel="leads"
        />
        <div className="min-w-0">
          <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest group-hover:text-fuchsia-400 transition-colors">
            Applications
          </p>
          <p className="text-xs text-zinc-200 font-semibold mt-0.5 truncate">
            {metrics.awaitingReview > 0
              ? `${metrics.awaitingReview} Pending Review`
              : 'All caught up'}
          </p>
          <p className="text-[10px] text-zinc-500 flex items-center gap-1 mt-1">
            {metrics.awaitingReview === 0 && <CheckCircle2 size={10} className="text-emerald-400 shrink-0" />}
            {metrics.awaitingReview > 0 ? 'Awaiting approval' : '0 awaiting review'}
          </p>
        </div>
      </Link>

      {/* 2. ACTIVE BUILDS */}
      <Link
        href="/dashboard/storefronts"
        className="bg-zinc-950/90 hover:bg-zinc-900/70 transition-colors px-6 py-5 flex items-center md:justify-center gap-4 group"
      >
        <RadialRing
          percentage={workshopPct}
          strokeColor="stroke-cyan-400"
          label={`${metrics.activeBuilds}/5`}
          sublabel="slots"
        />
        <div className="min-w-0">
          <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest group-hover:text-cyan-400 transition-colors">
            Active Builds
          </p>
          <p className="text-xs text-zinc-200 font-semibold mt-0.5 truncate">
            {metrics.activeBuilds} {metrics.activeBuilds === 1 ? 'Site' : 'Sites'} in Progress
          </p>
          <p className="text-[10px] font-mono text-cyan-400 mt-1">
            {Math.max(0, 5 - metrics.activeBuilds)} {copy.SLOTS_OPEN}
          </p>
        </div>
      </Link>

      {/* 3. WAITING ON CLIENT */}
      <Link
        href="/dashboard/storefronts"
        className="bg-zinc-950/90 hover:bg-zinc-900/70 transition-colors px-6 py-5 flex items-center md:justify-center gap-4 group"
      >
        <RadialRing
          percentage={holdingPct}
          strokeColor="stroke-amber-400"
          label={`${metrics.holdingCount}`}
          sublabel="pending"
        />
        <div className="min-w-0">
          <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest group-hover:text-amber-400 transition-colors">
            Waiting on Client
          </p>
          <p className="text-xs text-zinc-200 font-semibold mt-0.5 truncate">
            {metrics.holdingCount > 0 ? 'Review & Setup' : 'None waiting'}
          </p>
          <p className="text-[10px] font-mono text-zinc-400 mt-1 truncate">
            {metrics.onboardingCount > 0 ? `${metrics.onboardingCount} ${copy.ONBOARDING_SUFFIX}` : ''}
            {metrics.onboardingCount > 0 && metrics.assetsOrReviewCount > 0 ? ' · ' : ''}
            {metrics.assetsOrReviewCount > 0 ? `${metrics.assetsOrReviewCount} ${copy.ASSETS_SUFFIX}` : ''}
            {metrics.onboardingCount === 0 && metrics.assetsOrReviewCount === 0 ? 'All clear' : ''}
          </p>
        </div>
      </Link>

      {/* 4. MONTHLY REVENUE */}
      <Link
        href="/dashboard/ledger"
        className="bg-zinc-950/90 hover:bg-zinc-900/70 transition-colors px-6 py-5 flex items-center md:justify-center gap-4 group"
      >
        <RadialRing
          percentage={collectedPct}
          strokeColor="stroke-emerald-400"
          label={`$${metrics.collectedThisMonth.toFixed(0)}`}
          sublabel={`${Math.round(collectedPct)}%`}
        />
        <div className="min-w-0">
          <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest group-hover:text-emerald-400 transition-colors">
            {copy.MRR_TITLE}
          </p>
          <p className="text-xs text-zinc-200 font-semibold mt-0.5 truncate">
            {copy.EXPECTED_PREFIX} ${metrics.expectedMrr} · <span className="text-emerald-400">{metrics.totalDeployed} {copy.LIVE_SUFFIX}</span>
          </p>
          <p className="text-[10px] font-mono text-amber-400/90 mt-1">
            {copy.UPCOMING_PREFIX} ${metrics.upcomingThisMonth}
          </p>
        </div>
      </Link>

    </div>
  );
}