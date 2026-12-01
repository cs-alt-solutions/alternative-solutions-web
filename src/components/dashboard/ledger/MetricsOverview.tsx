/* src/components/dashboard/ledger/MetricsOverview.tsx */
'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { Zap, BarChart3, CalendarDays, Loader2 } from 'lucide-react';
import { ROUTES } from '@/utils/glossary';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';

const formatCurrency = (val: any) => {
  if (val === null || val === undefined) return '0.00';
  const num = Number(val);
  return isNaN(num) ? '0.00' : num.toFixed(2);
};

export default function MetricsOverview({
  metrics,
  activeCount,
  enrichedStorefronts,
  isLoading,
}: any) {
  const totalSubs = metrics.foundation + metrics.pro || 1;
  const fndStroke = (metrics.foundation / totalSubs) * 100;
  const proStroke = (metrics.pro / totalSubs) * 100;

  // Exclude PAST_DUE accounts from healthy upcoming auto-pays (they surface in the red alert strip)
  const upcomingPayments = useMemo(() => {
    if (!enrichedStorefronts || enrichedStorefronts.length === 0) return [];

    const now = new Date();

    return enrichedStorefronts
      .filter((s: any) => s.actualPaid > 0 && !s.isPastDue)
      .map((s: any) => {
        let safeDate = new Date(now);
        try {
          if (s.current_period_end) {
            const parsed =
              typeof s.current_period_end === 'number' && s.current_period_end < 2000000000
                ? s.current_period_end * 1000
                : s.current_period_end;
            safeDate = new Date(parsed);
          } else if (s.created_at) {
            const created = new Date(s.created_at);
            safeDate = new Date(now.getFullYear(), now.getMonth(), created.getDate());
            if (safeDate < now) safeDate.setMonth(safeDate.getMonth() + 1);
          }
          if (isNaN(safeDate.getTime())) safeDate = new Date(now);
        } catch {
          safeDate = new Date(now);
        }
        return { ...s, nextDateObj: safeDate };
      })
      .sort((a: any, b: any) => a.nextDateObj.getTime() - b.nextDateObj.getTime())
      .slice(0, 3)
      .map((s: any) => {
        const diff = s.nextDateObj.getTime() - now.getTime();
        const days = Math.max(0, Math.ceil(diff / (1000 * 3600 * 24)));
        let dateStr = s.nextDateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        if (days === 0) dateStr = 'Today';
        else if (days === 1) dateStr = 'Tomorrow';
        else if (days <= 7) dateStr = `In ${days} days`;

        return {
          id: s.id,
          name: s.business_name,
          amount: formatCurrency(s.actualPaid),
          dateStr,
        };
      });
  }, [enrichedStorefronts]);

  const collectedPct =
    metrics.net > 0 ? Math.min(100, Math.round(((metrics.collectedThisMonth || 0) / metrics.net) * 100)) : 0;

  return (
    <div className={`${DASHBOARD_UI.HAIRLINE_GRID} grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3`}>
      {/* 1. BILLED PORTALS */}
      <div className={`${DASHBOARD_UI.HAIRLINE_CELL} flex items-center justify-between gap-4`}>
        <div className="min-w-0">
          <p className={`${DASHBOARD_UI.TEXT.EYEBROW} flex items-center gap-1.5`}>
            <Zap size={13} className="text-cyan-400 shrink-0" /> Billed Portals
          </p>
          <p className="text-3xl font-black text-white mt-2 leading-none">
            {activeCount}{' '}
            <span className="text-xs font-mono font-normal text-zinc-500 uppercase">Accounts</span>
          </p>
          <div className="mt-3 flex items-center gap-4 text-[11px] font-mono">
            <span className="text-cyan-400">
              STD: <span className="text-white font-bold">{metrics.foundation}</span>
            </span>
            <span className="text-fuchsia-400">
              PRO: <span className="text-white font-bold">{metrics.pro}</span>
            </span>
          </div>
        </div>

        <div className="relative w-16 h-16 shrink-0">
          <svg viewBox="0 0 32 32" className="w-full h-full -rotate-90 overflow-visible">
            <circle r="15.91549431" cx="16" cy="16" fill="transparent" stroke="#27272a" strokeWidth="4" />
            <circle
              r="15.91549431"
              cx="16"
              cy="16"
              fill="transparent"
              stroke="#06b6d4"
              strokeWidth="4"
              strokeDasharray={`${fndStroke} 100`}
            />
            <circle
              r="15.91549431"
              cx="16"
              cy="16"
              fill="transparent"
              stroke="#d946ef"
              strokeWidth="4"
              strokeDasharray={`${proStroke} 100`}
              strokeDashoffset={-fndStroke}
            />
          </svg>
        </div>
      </div>

      {/* 2. NET MRR & THIS MONTH PROGRESS */}
      <div className={`${DASHBOARD_UI.HAIRLINE_CELL} flex flex-col justify-between gap-3`}>
        <div>
          <p className={`${DASHBOARD_UI.TEXT.EYEBROW} flex items-center gap-1.5`}>
            <BarChart3 size={13} className="text-emerald-400 shrink-0" /> Net MRR
          </p>
          <p className="text-3xl font-black text-white mt-2 leading-none">
            ${formatCurrency(metrics.net)}
            <span className="text-xs font-mono font-normal text-zinc-500">/mo</span>
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-mono">
            <span className="text-zinc-400">
              Gross: <span className="text-white">${formatCurrency(metrics.gross)}</span>
            </span>
            {metrics.discount > 0 && (
              <span className="text-rose-400">
                Discounts: -${formatCurrency(metrics.discount)}
              </span>
            )}
          </div>
        </div>

        {/* REAL MONTH-TO-DATE PROGRESS BAR */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider">
            <span className="text-emerald-400">
              ${formatCurrency(metrics.collectedThisMonth || 0)} cleared
            </span>
            <span className="text-zinc-500">{collectedPct}% of month</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-zinc-800 overflow-hidden">
            <div
              className="h-full bg-emerald-400 rounded-full transition-all duration-500"
              style={{ width: `${collectedPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* 3. UPCOMING AUTO-PAYS */}
      <div className={`${DASHBOARD_UI.HAIRLINE_CELL} flex flex-col justify-between gap-3 md:col-span-2 xl:col-span-1`}>
        <p className={`${DASHBOARD_UI.TEXT.EYEBROW} flex items-center gap-1.5`}>
          <CalendarDays size={13} className="text-violet-400 shrink-0" /> Upcoming Auto-Pays
        </p>

        <div className={`flex-1 flex flex-col justify-center ${DASHBOARD_UI.LIST}`}>
          {isLoading ? (
            <p className="text-xs text-zinc-500 font-mono flex items-center gap-2 py-2">
              <Loader2 size={12} className="animate-spin" /> Calculating...
            </p>
          ) : upcomingPayments.length === 0 ? (
            <p className="text-xs text-zinc-500 font-mono py-2">
              No upcoming auto-pays scheduled.
            </p>
          ) : (
            upcomingPayments.map((pay: any) => (
              <Link
                key={pay.id}
                href={ROUTES.DASHBOARD.STOREFRONT(pay.id)}
                className="flex items-center justify-between py-2 first:pt-0 last:pb-0 group"
              >
                <div className="min-w-0 pr-3">
                  <span className="text-sm font-semibold text-zinc-200 group-hover:text-white truncate block transition-colors">
                    {pay.name}
                  </span>
                  <span className="text-[10px] font-mono text-zinc-500 uppercase">
                    {pay.dateStr}
                  </span>
                </div>
                <span className="text-sm font-mono font-bold text-emerald-400 shrink-0">
                  +${pay.amount}
                </span>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}