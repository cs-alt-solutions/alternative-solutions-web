/* src/components/dashboard/ledger/MonthlyPlanMix.tsx */
'use client';

import React, { useMemo, useState } from 'react';
import { Layers, Loader2 } from 'lucide-react';
import type { LedgerMetrics, MonthlyRevenuePoint } from '@/app/actions/billing/ledger/types';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';
import { LEDGER_COPY } from '@/config/dashboard/ledger';
import { formatCompactCurrency } from '@/utils/formatters';

type TimeRange = 3 | 6 | 12;

interface MonthlyPlanMixProps {
  series: MonthlyRevenuePoint[];
  metrics: LedgerMetrics;
  isLoading: boolean;
  selectedMonth?: string | null;
  onSelectMonth?: (monthLabel: string) => void;
}

function DeltaPill({ delta, suffix, tone }: { delta: number; suffix: string; tone: 'cyan' | 'fuchsia' | 'emerald' }) {
  if (delta === 0) return null;
  const sign = delta > 0 ? '+' : '';
  const color =
    delta < 0
      ? 'bg-rose-500/10 text-rose-300 border-rose-500/30'
      : tone === 'fuchsia'
        ? 'bg-fuchsia-500/10 text-fuchsia-300 border-fuchsia-500/30'
        : tone === 'emerald'
          ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
          : 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30';

  return (
    <span className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold border ${color}`}>
      {sign}{delta} {suffix}
    </span>
  );
}

export default function MonthlyPlanMix({
  series,
  metrics,
  isLoading,
  selectedMonth,
  onSelectMonth,
}: MonthlyPlanMixProps) {
  const [range, setRange] = useState<TimeRange>(6);
  const copy = LEDGER_COPY.PLAN_MIX;

  const rows = useMemo(() => {
    const startIdx = Math.max(0, series.length - range);
    return series
      .slice(startIdx)
      .map((point, i) => {
        const prev = series[startIdx + i - 1] || null;
        const totalPlans = point.stdCount + point.proCount + point.cashPassCount;
        return {
          point,
          totalPlans,
          stdDelta: prev ? point.stdCount - prev.stdCount : 0,
          proDelta: prev ? point.proCount - prev.proCount : 0,
          cashDelta: prev ? point.cashPassCount - prev.cashPassCount : 0,
        };
      })
      .reverse();
  }, [series, range]);

  const maxPlans = Math.max(1, ...rows.map((r) => r.totalPlans));
  const rangeTotal = rows.reduce((sum, r) => sum + r.point.cleared, 0);

  return (
    <div className={DASHBOARD_UI.PANEL}>
      {/* HEADER + RANGE SWITCHER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-800/70">
        <div className="flex items-center gap-2.5 min-w-0">
          <Layers size={16} className="text-emerald-400 shrink-0" />
          <div className="min-w-0">
            <h3 className={DASHBOARD_UI.TEXT.SECTION_TITLE}>{copy.TITLE}</h3>
            <p className={`${DASHBOARD_UI.TEXT.META} text-zinc-500 mt-0.5`}>
              {formatCompactCurrency(rangeTotal)} {copy.SUBTITLE_CLEARED} {rows.length} {copy.SUBTITLE_MONTHS}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
          <div className="hidden md:flex items-center gap-3 text-[10px] font-mono uppercase tracking-wider text-zinc-400">
            <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-xs bg-cyan-400" />{copy.LEGEND_STD}</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-xs bg-fuchsia-400" />{copy.LEGEND_PRO}</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-xs bg-emerald-400" />{copy.LEGEND_CASH}</span>
          </div>

          <div className="flex bg-zinc-950 p-0.5 rounded-lg border border-zinc-800/80">
            {copy.RANGES.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setRange(r.id)}
                className={`px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider rounded-md transition-colors cursor-pointer ${
                  range === r.id ? 'bg-emerald-500/15 text-emerald-400' : 'text-zinc-500 hover:text-zinc-200'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* CURRENT ACTIVE ROSTER STRIP */}
      <div className="py-3 border-b border-zinc-800/60 flex flex-wrap items-center gap-2 text-[11px] font-mono">
        <span className="text-zinc-500 uppercase tracking-wider">{copy.CURRENT_ROSTER_LABEL}</span>
        <span className="px-2 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/25 text-cyan-300 font-bold">
          {metrics.foundation} {copy.LEGEND_STD} · {copy.STD_RATE}
        </span>
        <span className="px-2 py-0.5 rounded bg-fuchsia-500/10 border border-fuchsia-500/25 text-fuchsia-300 font-bold">
          {metrics.pro} {copy.LEGEND_PRO} · {copy.PRO_RATE}
        </span>
        {metrics.cashPassCount > 0 && (
          <span className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 font-bold">
            {metrics.cashPassCount} {copy.CASH_PASS_UNIT}
          </span>
        )}
      </div>

      {/* MONTHLY BREAKDOWN ROWS */}
      {isLoading ? (
        <div className="h-44 flex items-center justify-center">
          <Loader2 className="w-5 h-5 text-emerald-400 animate-spin" />
        </div>
      ) : (
        <div className={`${DASHBOARD_UI.LIST} pt-1`}>
          {rows.map(({ point, totalPlans, stdDelta, proDelta, cashDelta }) => {
            const isSelected = selectedMonth === point.label;
            const hasDelta = stdDelta !== 0 || proDelta !== 0 || cashDelta !== 0;

            return (
              <button
                key={point.key}
                type="button"
                onClick={() => onSelectMonth?.(point.label)}
                className={`w-full text-left py-3 px-2 -mx-2 rounded-lg transition-colors cursor-pointer grid grid-cols-1 md:grid-cols-12 items-center gap-2.5 ${
                  isSelected ? 'bg-zinc-900/80 ring-1 ring-emerald-500/30' : 'hover:bg-zinc-900/40'
                }`}
              >
                {/* Month Label */}
                <div className="md:col-span-2 flex items-center gap-2">
                  <span className={`text-xs font-mono font-bold uppercase tracking-wider ${point.isCurrent ? 'text-emerald-400' : 'text-zinc-200'}`}>
                    {point.label}
                  </span>
                  {point.isCurrent && (
                    <span className="text-[8px] font-mono font-bold uppercase px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                      {copy.CURRENT_BADGE}
                    </span>
                  )}
                </div>

                {/* Stacked Mix Bar + Counts */}
                <div className="md:col-span-5 space-y-1.5">
                  <div className="h-2 w-full rounded-full bg-zinc-900 overflow-hidden flex gap-0.5">
                    {totalPlans > 0 && (
                      <>
                        {point.stdCount > 0 && (
                          <div style={{ width: `${(point.stdCount / maxPlans) * 100}%` }} className="h-full bg-cyan-400 rounded-l-full" />
                        )}
                        {point.proCount > 0 && (
                          <div style={{ width: `${(point.proCount / maxPlans) * 100}%` }} className="h-full bg-fuchsia-400" />
                        )}
                        {point.cashPassCount > 0 && (
                          <div style={{ width: `${(point.cashPassCount / maxPlans) * 100}%` }} className="h-full bg-emerald-400 rounded-r-full" />
                        )}
                      </>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono text-zinc-400">
                    {totalPlans === 0 ? (
                      <span className="text-zinc-600">{copy.NO_ACTIVITY}</span>
                    ) : (
                      <>
                        {point.stdCount > 0 && <span className="text-cyan-300">{point.stdCount} {LEDGER_COPY.METRICS.STD_LABEL}</span>}
                        {point.proCount > 0 && <span className="text-fuchsia-300">{point.proCount} {LEDGER_COPY.METRICS.PRO_LABEL}</span>}
                        {point.cashPassCount > 0 && (
                          <span className="text-emerald-300">
                            {point.cashPassCount} {copy.LEGEND_CASH} ({formatCompactCurrency(point.cashPassCleared)})
                          </span>
                        )}
                      </>
                    )}
                  </div>
                </div>

                {/* Month-over-Month Changes */}
                <div className="md:col-span-3 flex flex-wrap items-center gap-1.5">
                  {hasDelta ? (
                    <>
                      <DeltaPill delta={stdDelta} suffix={LEDGER_COPY.METRICS.STD_LABEL} tone="cyan" />
                      <DeltaPill delta={proDelta} suffix={LEDGER_COPY.METRICS.PRO_LABEL} tone="fuchsia" />
                      <DeltaPill delta={cashDelta} suffix={copy.LEGEND_CASH} tone="emerald" />
                    </>
                  ) : totalPlans > 0 ? (
                    <span className="text-[10px] font-mono text-zinc-600">{copy.NO_CHANGE}</span>
                  ) : null}
                </div>

                {/* Cleared Total */}
                <div className="md:col-span-2 text-left md:text-right">
                  <span className={`text-sm font-mono font-bold ${point.cleared > 0 ? 'text-emerald-400' : 'text-zinc-600'}`}>
                    {formatCompactCurrency(point.cleared)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}