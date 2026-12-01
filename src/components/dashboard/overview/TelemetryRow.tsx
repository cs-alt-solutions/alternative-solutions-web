/* src/components/dashboard/overview/TelemetryRow.tsx */
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '@/utils/supabase';
import { Loader2, CheckCircle2 } from 'lucide-react';
import { getLedgerSnapshot } from '@/app/actions/billing';
import { OVERVIEW_COPY, classifyStorefront } from '@/config/dashboard/overview';
import { ROUTES } from '@/utils/glossary';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';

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
    <div className="relative w-[68px] h-[68px] shrink-0 flex items-center justify-center">
      <svg className="w-[68px] h-[68px] -rotate-90" viewBox="0 0 64 64">
        <circle cx="32" cy="32" r={radius} fill="none" strokeWidth="5" className={trackColor} />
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
        <span className="text-[15px] font-black text-white">{label}</span>
        {sublabel && (
          <span className="text-[9px] font-mono text-zinc-500 uppercase mt-0.5">{sublabel}</span>
        )}
      </div>
    </div>
  );
}

export default function TelemetryRow() {
  const [metrics, setMetrics] = useState({
    netMrr: 0,
    collectedThisMonth: 0,
    upcomingThisMonth: 0,
    activeBilledCount: 0,
    atRiskAmount: 0,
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
    let active = true;

    const fetchTelemetry = async () => {
      try {
        const [{ data: storefronts }, { count: reviewCount }, ledger] = await Promise.all([
          supabase.from('storefronts').select('status, is_template, is_published'),
          supabase
            .from('storefront_applications')
            .select('*', { count: 'exact', head: true })
            .eq('status', 'PENDING'),
          getLedgerSnapshot(),
        ]);

        let deployed = 0;
        let activeWorkshop = 0;
        let holding = 0;
        let onboarding = 0;
        let assetsOrReview = 0;

        (storefronts || []).forEach((store) => {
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

        if (!active) return;

        setMetrics({
          netMrr: ledger.success ? ledger.metrics.net : 0,
          collectedThisMonth: ledger.success ? ledger.metrics.collectedThisMonth : 0,
          upcomingThisMonth: ledger.success ? ledger.metrics.upcomingThisMonth : 0,
          activeBilledCount: ledger.success ? ledger.metrics.activeCount : 0,
          atRiskAmount: ledger.success ? ledger.health.atRiskAmount : 0,
          totalDeployed: deployed,
          activeBuilds: activeWorkshop,
          holdingCount: holding,
          onboardingCount: onboarding,
          assetsOrReviewCount: assetsOrReview,
          awaitingReview: reviewCount || 0,
        });
      } catch (err) {
        console.error('Telemetry Sync Error:', err);
      } finally {
        if (active) setIsLoading(false);
      }
    };

    fetchTelemetry();
    return () => {
      active = false;
    };
  }, []);

  if (isLoading) {
    return (
      <div className={`${DASHBOARD_UI.PANEL} flex items-center justify-center h-28`}>
        <Loader2 className="w-5 h-5 text-cyan-500 animate-spin" />
      </div>
    );
  }

  const workshopPct = Math.min(100, (metrics.activeBuilds / 5) * 100);
  const totalInFlight = Math.max(1, metrics.activeBuilds + metrics.holdingCount + metrics.totalDeployed);
  const holdingPct = Math.min(100, (metrics.holdingCount / totalInFlight) * 100);
  const collectedPct =
    metrics.netMrr > 0 ? Math.min(100, (metrics.collectedThisMonth / metrics.netMrr) * 100) : 0;
  const leadsPct = metrics.awaitingReview > 0 ? Math.min(100, metrics.awaitingReview * 25) : 100;

  return (
    <div className={`${DASHBOARD_UI.HAIRLINE_GRID} grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4`}>
      {/* 1. APPLICATIONS */}
      <Link href={ROUTES.DASHBOARD.STOREFRONTS} className={`${DASHBOARD_UI.HAIRLINE_CELL} flex items-center md:justify-center gap-4 group`}>
        <RadialRing
          percentage={leadsPct}
          strokeColor={metrics.awaitingReview > 0 ? 'stroke-fuchsia-400' : 'stroke-zinc-700'}
          label={`${metrics.awaitingReview}`}
          sublabel="leads"
        />
        <div className="min-w-0">
          <p className={`${DASHBOARD_UI.TEXT.EYEBROW} group-hover:text-fuchsia-400 transition-colors`}>
            Applications
          </p>
          <p className={`${DASHBOARD_UI.TEXT.BODY} mt-0.5 truncate`}>
            {metrics.awaitingReview > 0 ? `${metrics.awaitingReview} Pending Review` : 'All caught up'}
          </p>
          <p className={`${DASHBOARD_UI.TEXT.META} flex items-center gap-1 mt-1`}>
            {metrics.awaitingReview === 0 && <CheckCircle2 size={11} className="text-emerald-400 shrink-0" />}
            {metrics.awaitingReview > 0 ? 'Awaiting approval' : '0 awaiting review'}
          </p>
        </div>
      </Link>

      {/* 2. ACTIVE BUILDS */}
      <Link href={ROUTES.DASHBOARD.STOREFRONTS} className={`${DASHBOARD_UI.HAIRLINE_CELL} flex items-center md:justify-center gap-4 group`}>
        <RadialRing
          percentage={workshopPct}
          strokeColor="stroke-cyan-400"
          label={`${metrics.activeBuilds}/5`}
          sublabel="slots"
        />
        <div className="min-w-0">
          <p className={`${DASHBOARD_UI.TEXT.EYEBROW} group-hover:text-cyan-400 transition-colors`}>
            Active Builds
          </p>
          <p className={`${DASHBOARD_UI.TEXT.BODY} mt-0.5 truncate`}>
            {metrics.activeBuilds} {metrics.activeBuilds === 1 ? 'Site' : 'Sites'} in Progress
          </p>
          <p className="text-[11px] font-mono text-cyan-400 mt-1">
            {Math.max(0, 5 - metrics.activeBuilds)} {copy.SLOTS_OPEN}
          </p>
        </div>
      </Link>

      {/* 3. WAITING ON CLIENT */}
      <Link href={ROUTES.DASHBOARD.STOREFRONTS} className={`${DASHBOARD_UI.HAIRLINE_CELL} flex items-center md:justify-center gap-4 group`}>
        <RadialRing
          percentage={holdingPct}
          strokeColor="stroke-amber-400"
          label={`${metrics.holdingCount}`}
          sublabel="pending"
        />
        <div className="min-w-0">
          <p className={`${DASHBOARD_UI.TEXT.EYEBROW} group-hover:text-amber-400 transition-colors`}>
            Waiting on Client
          </p>
          <p className={`${DASHBOARD_UI.TEXT.BODY} mt-0.5 truncate`}>
            {metrics.holdingCount > 0 ? 'Review & Setup' : 'None waiting'}
          </p>
          <p className={`${DASHBOARD_UI.TEXT.META} mt-1 truncate`}>
            {metrics.onboardingCount > 0 ? `${metrics.onboardingCount} ${copy.ONBOARDING_SUFFIX}` : ''}
            {metrics.onboardingCount > 0 && metrics.assetsOrReviewCount > 0 ? ' · ' : ''}
            {metrics.assetsOrReviewCount > 0 ? `${metrics.assetsOrReviewCount} ${copy.ASSETS_SUFFIX}` : ''}
            {metrics.onboardingCount === 0 && metrics.assetsOrReviewCount === 0 ? 'All clear' : ''}
          </p>
        </div>
      </Link>

      {/* 4. NET MRR (1:1 Mirror of The Ledger) */}
      <Link href={ROUTES.DASHBOARD.LEDGER} className={`${DASHBOARD_UI.HAIRLINE_CELL} flex items-center md:justify-center gap-4 group`}>
        <RadialRing
          percentage={collectedPct > 0 ? collectedPct : metrics.netMrr > 0 ? 100 : 0}
          strokeColor={metrics.atRiskAmount > 0 ? 'stroke-amber-400' : 'stroke-emerald-400'}
          label={`$${metrics.netMrr.toFixed(0)}`}
          sublabel="/mo"
        />
        <div className="min-w-0">
          <p className={`${DASHBOARD_UI.TEXT.EYEBROW} group-hover:text-emerald-400 transition-colors`}>
            Net MRR · {metrics.activeBilledCount} Billed
          </p>
          <p className={`${DASHBOARD_UI.TEXT.BODY} mt-0.5 truncate`}>
            ${metrics.collectedThisMonth.toFixed(0)} collected ·{' '}
            <span className="text-emerald-400">
              {metrics.totalDeployed} {copy.LIVE_SUFFIX}
            </span>
          </p>
          {metrics.atRiskAmount > 0 ? (
            <p className="text-[11px] font-mono text-red-400 mt-1 truncate">
              ${metrics.atRiskAmount} at risk · ${metrics.upcomingThisMonth.toFixed(0)} due
            </p>
          ) : (
            <p className="text-[11px] font-mono text-amber-400/90 mt-1 truncate">
              {copy.UPCOMING_PREFIX} ${metrics.upcomingThisMonth.toFixed(0)}
            </p>
          )}
        </div>
      </Link>
    </div>
  );
}