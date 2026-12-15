/* src/components/dashboard/ledger/MetricsOverview.tsx */
'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { Zap, BarChart3, CalendarDays, Loader2 } from 'lucide-react';
import { ROUTES } from '@/utils/glossary';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';
import { LEDGER_COPY } from '@/config/dashboard/ledger';
import { formatCurrency } from '@/utils/formatters';
import { parseDateSafe } from '@/utils/dateHelpers';
import type { LedgerMetrics } from '@/app/actions/billing/ledger/types';

interface MetricsOverviewProps {
  metrics: LedgerMetrics;
  activeCount: number;
  enrichedStorefronts: any[];
  isLoading: boolean;
}

export default function MetricsOverview({
  metrics,
  activeCount,
  enrichedStorefronts,
  isLoading,
}: MetricsOverviewProps) {
  const copy = LEDGER_COPY.METRICS;
  const totalSubs = metrics.foundation + metrics.pro || 1;
  const fndStroke = (metrics.foundation / totalSubs) * 100;
  const proStroke = (metrics.pro / totalSubs) * 100;

  const upcomingPayments = useMemo(() => {
    if (!enrichedStorefronts?.length) return [];
    const now = new Date();
    const thirtyDaysOut = now.getTime() + 30 * 24 * 60 * 60 * 1000;

    return enrichedStorefronts
      .filter((s: any) => !s.isPastDue && s.actualPaid > 0)
      .map((s: any) => {
        const isCash = String(s.billing_method || 'STRIPE').toUpperCase() === 'CASH';

        if (isCash) {
          if (s.isPledgedUnpaid) {
            const due = parseDateSafe(s.cash_payment_due_date);
            if (!due) return null;
            const termTotal = s.actualPaid * (Number(s.cash_pass_term) || 6);
            return { id: s.id, name: s.business_name, amount: termTotal, tag: copy.CASH_HANDOFF_TAG, isCash: true, dateObj: due };
          }
          const thru = parseDateSafe(s.paid_through_date);
          if (!thru || thru.getTime() > thirtyDaysOut) return null;
          return { id: s.id, name: s.business_name, amount: s.actualPaid, tag: copy.PASS_RENEWAL_TAG, isCash: true, dateObj: thru };
        }

        let nextDate = parseDateSafe(s.current_period_end);
        if (!nextDate && s.created_at) {
          const created = parseDateSafe(s.created_at);
          if (created) {
            nextDate = new Date(now.getFullYear(), now.getMonth(), created.getDate());
            if (nextDate < now) nextDate.setMonth(nextDate.getMonth() + 1);
          }
        }
        return { id: s.id, name: s.business_name, amount: s.actualPaid, tag: copy.AUTO_PAY_TAG, isCash: false, dateObj: nextDate || now };
      })
      .filter(Boolean)
      .sort((a: any, b: any) => a.dateObj.getTime() - b.dateObj.getTime())
      .slice(0, 3)
      .map((item: any) => {
        const days = Math.max(0, Math.ceil((item.dateObj.getTime() - now.getTime()) / (1000 * 3600 * 24)));
        const dateStr =
          days === 0
            ? copy.TODAY
            : days === 1
              ? copy.TOMORROW
              : days <= 7
                ? `${copy.IN_DAYS_PREFIX} ${days} ${copy.IN_DAYS_SUFFIX}`
                : item.dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        return { ...item, amountStr: formatCurrency(item.amount), dateStr };
      });
  }, [enrichedStorefronts, copy]);

  const collectedPct =
    metrics.net > 0 ? Math.min(100, Math.round(((metrics.collectedThisMonth || 0) / metrics.net) * 100)) : 0;

  return (
    <div className={`${DASHBOARD_UI.HAIRLINE_GRID} grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3`}>
      {/* 1. BILLED PORTALS */}
      <div className={`${DASHBOARD_UI.HAIRLINE_CELL} flex items-center justify-between gap-4`}>
        <div className="min-w-0">
          <p className={`${DASHBOARD_UI.TEXT.EYEBROW} flex items-center gap-1.5`}>
            <Zap size={13} className="text-cyan-400 shrink-0" /> {copy.PORTALS_TITLE}
          </p>
          <p className="text-3xl font-black text-white mt-2 leading-none">
            {activeCount}{' '}
            <span className="text-xs font-mono font-normal text-zinc-500 uppercase">{copy.ACCOUNTS_UNIT}</span>
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[11px] font-mono">
            <span className="text-cyan-400">{copy.STD_LABEL}: <span className="text-white font-bold">{metrics.foundation}</span></span>
            <span className="text-fuchsia-400">{copy.PRO_LABEL}: <span className="text-white font-bold">{metrics.pro}</span></span>
            {metrics.cashPassCount > 0 && (
              <span className="text-emerald-400">{copy.CASH_LABEL}: <span className="text-white font-bold">{metrics.cashPassCount}</span></span>
            )}
          </div>
        </div>

        <div className="relative w-16 h-16 shrink-0">
          <svg viewBox="0 0 32 32" className="w-full h-full -rotate-90 overflow-visible">
            <circle r="15.91549431" cx="16" cy="16" fill="transparent" stroke="#27272a" strokeWidth="4" />
            <circle r="15.91549431" cx="16" cy="16" fill="transparent" stroke="#06b6d4" strokeWidth="4" strokeDasharray={`${fndStroke} 100`} />
            <circle r="15.91549431" cx="16" cy="16" fill="transparent" stroke="#d946ef" strokeWidth="4" strokeDasharray={`${proStroke} 100`} strokeDashoffset={-fndStroke} />
          </svg>
        </div>
      </div>

      {/* 2. NET MRR & MONTH PROGRESS */}
      <div className={`${DASHBOARD_UI.HAIRLINE_CELL} flex flex-col justify-between gap-3`}>
        <div>
          <p className={`${DASHBOARD_UI.TEXT.EYEBROW} flex items-center gap-1.5`}>
            <BarChart3 size={13} className="text-emerald-400 shrink-0" /> {copy.MRR_TITLE}
          </p>
          <p className="text-3xl font-black text-white mt-2 leading-none">
            ${formatCurrency(metrics.net)}
            <span className="text-xs font-mono font-normal text-zinc-500">{copy.PER_MONTH}</span>
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-mono">
            <span className="text-zinc-400">{copy.GROSS_LABEL} <span className="text-white">${formatCurrency(metrics.gross)}</span></span>
            {metrics.discount > 0 && (
              <span className="text-rose-400">{copy.DISCOUNTS_LABEL} -${formatCurrency(metrics.discount)}</span>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider">
            <span className="text-emerald-400">${formatCurrency(metrics.collectedThisMonth || 0)} {copy.CLEARED_SUFFIX}</span>
            <span className="text-zinc-500">{collectedPct}{copy.OF_MONTH_SUFFIX}</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-zinc-800 overflow-hidden">
            <div className="h-full bg-emerald-400 rounded-full transition-all duration-500" style={{ width: `${collectedPct}%` }} />
          </div>
        </div>
      </div>

      {/* 3. UPCOMING PAYMENTS (STRIPE AUTO-PAYS & CASH HANDOFFS) */}
      <div className={`${DASHBOARD_UI.HAIRLINE_CELL} flex flex-col justify-between gap-3 md:col-span-2 xl:col-span-1`}>
        <p className={`${DASHBOARD_UI.TEXT.EYEBROW} flex items-center gap-1.5`}>
          <CalendarDays size={13} className="text-violet-400 shrink-0" /> {copy.UPCOMING_TITLE}
        </p>

        <div className={`flex-1 flex flex-col justify-center ${DASHBOARD_UI.LIST}`}>
          {isLoading ? (
            <p className="text-xs text-zinc-500 font-mono flex items-center gap-2 py-2">
              <Loader2 size={12} className="animate-spin" /> {copy.CALCULATING}
            </p>
          ) : upcomingPayments.length === 0 ? (
            <p className="text-xs text-zinc-500 font-mono py-2">{copy.NO_UPCOMING}</p>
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
                  <span className="text-[10px] font-mono text-zinc-500 uppercase flex items-center gap-1.5">
                    <span>{pay.dateStr}</span>
                    <span>·</span>
                    <span className={pay.isCash ? 'text-amber-300' : 'text-zinc-400'}>{pay.tag}</span>
                  </span>
                </div>
                <span className={`text-sm font-mono font-bold shrink-0 ${pay.isCash ? 'text-amber-300' : 'text-emerald-400'}`}>
                  +${pay.amountStr}
                </span>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}