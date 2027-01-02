/* src/components/dashboard/analytics/TrafficKpiStrip.tsx */
'use client';

import React from 'react';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { PeriodDelta, Timeframe, TIMEFRAME_META } from './types';

interface TrafficKpiStripProps {
  timeframe: Timeframe;
  hqTotalViews: number;
  hqTotalUniques: number;
  hqDelta: PeriodDelta;
  applyPageViews: number;
  applyDelta: PeriodDelta;
  storeTotalViews: number;
  storeTotalUniques: number;
  storeDelta: PeriodDelta;
  hqMobilePct: number;
  trackedStoreCount: number;
}

function DeltaBadge({ delta }: { delta?: PeriodDelta }) {
  if (!delta || delta.pct === null) return null;

  if (delta.direction === 'new') {
    return (
      <span className="px-1.5 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-400/30 text-[9px] font-mono font-black text-emerald-300 uppercase">
        NEW
      </span>
    );
  }

  if (delta.direction === 'flat') {
    return (
      <span className="px-1.5 py-0.5 rounded-md bg-white/5 border border-white/10 text-[9px] font-mono font-bold text-zinc-400">
        0%
      </span>
    );
  }

  const isUp = delta.direction === 'up';
  return (
    <span
      className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[9px] font-mono font-black border ${
        isUp
          ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300'
          : 'bg-rose-500/15 border-rose-400/30 text-rose-300'
      }`}
    >
      {isUp ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
      {isUp ? '+' : ''}
      {delta.pct}%
    </span>
  );
}

export default function TrafficKpiStrip({
  timeframe,
  hqTotalViews,
  hqTotalUniques,
  hqDelta,
  applyPageViews,
  applyDelta,
  storeTotalViews,
  storeTotalUniques,
  storeDelta,
  hqMobilePct,
  trackedStoreCount,
}: TrafficKpiStripProps) {
  const compareLabel = TIMEFRAME_META[timeframe].compareLabel;

  const cards = [
    {
      label: 'HQ Website Views',
      value: hqTotalViews,
      sub: `${hqTotalUniques} unique • ${compareLabel}`,
      delta: hqDelta,
      border: 'border-cyan-400/20',
      text: 'text-cyan-400',
      bar: 'from-cyan-400/80 to-transparent',
    },
    {
      label: 'Start Your Build Hits',
      value: applyPageViews,
      sub: `/storefronts/apply • ${compareLabel}`,
      delta: applyDelta,
      border: 'border-emerald-400/20',
      text: 'text-emerald-400',
      bar: 'from-emerald-400/80 to-transparent',
    },
    {
      label: 'Client Site Views',
      value: storeTotalViews,
      sub: `${storeTotalUniques} unique • ${compareLabel}`,
      delta: storeDelta,
      border: 'border-fuchsia-400/20',
      text: 'text-fuchsia-400',
      bar: 'from-fuchsia-400/80 to-transparent',
    },
    {
      label: 'HQ Mobile Share',
      value: `${hqMobilePct}%`,
      sub: `${trackedStoreCount} tracked client sites`,
      delta: undefined,
      border: 'border-white/10',
      text: 'text-zinc-400',
      bar: 'from-cyan-400 via-fuchsia-400 to-emerald-400 opacity-60',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
      {cards.map((card) => (
        <div
          key={card.label}
          className={`bg-[#0d1017] border ${card.border} rounded-2xl p-4 relative overflow-hidden print:break-inside-avoid`}
        >
          <div className={`absolute top-0 inset-x-0 h-0.5 bg-linear-to-r ${card.bar}`} />
          <div className="flex items-center justify-between gap-2">
            <span
              className={`text-[10px] font-mono font-bold uppercase tracking-widest truncate ${card.text}`}
            >
              {card.label}
            </span>
            <DeltaBadge delta={card.delta} />
          </div>
          <div className="mt-1.5">
            <span className="text-2xl sm:text-3xl font-black text-white block leading-tight">
              {card.value}
            </span>
            <span className="text-[10px] font-mono text-zinc-500 block truncate mt-1">
              {card.sub}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}