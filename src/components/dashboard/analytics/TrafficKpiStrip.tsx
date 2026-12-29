/* src/components/dashboard/analytics/TrafficKpiStrip.tsx */
'use client';

import React from 'react';

interface TrafficKpiStripProps {
  hqTotalViews: number;
  hqTotalUniques: number;
  applyPageViews: number;
  storeTotalViews: number;
  storeTotalUniques: number;
  hqMobilePct: number;
  trackedStoreCount: number;
}

export default function TrafficKpiStrip({
  hqTotalViews,
  hqTotalUniques,
  applyPageViews,
  storeTotalViews,
  storeTotalUniques,
  hqMobilePct,
  trackedStoreCount,
}: TrafficKpiStripProps) {
  const cards = [
    {
      label: 'HQ Website Views',
      value: hqTotalViews,
      sub: `${hqTotalUniques} unique`,
      border: 'border-cyan-400/20',
      text: 'text-cyan-400',
      bar: 'from-cyan-400/80 to-transparent',
    },
    {
      label: 'Start Your Build Hits',
      value: applyPageViews,
      sub: '/storefronts/apply',
      border: 'border-emerald-400/20',
      text: 'text-emerald-400',
      bar: 'from-emerald-400/80 to-transparent',
    },
    {
      label: 'Client Site Views',
      value: storeTotalViews,
      sub: `${storeTotalUniques} unique`,
      border: 'border-fuchsia-400/20',
      text: 'text-fuchsia-400',
      bar: 'from-fuchsia-400/80 to-transparent',
    },
    {
      label: 'HQ Mobile Share',
      value: `${hqMobilePct}%`,
      sub: `${trackedStoreCount} live sites`,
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
          className={`bg-[#0d1017] border ${card.border} rounded-2xl p-4 relative overflow-hidden`}
        >
          <div className={`absolute top-0 inset-x-0 h-0.5 bg-linear-to-r ${card.bar}`} />
          <span className={`text-[10px] font-mono font-bold uppercase tracking-widest block ${card.text}`}>
            {card.label}
          </span>
          <div className="flex items-baseline gap-2 mt-1.5">
            <span className="text-2xl sm:text-3xl font-black text-white">{card.value}</span>
            <span className="text-[11px] font-mono text-zinc-400 truncate">{card.sub}</span>
          </div>
        </div>
      ))}
    </div>
  );
}