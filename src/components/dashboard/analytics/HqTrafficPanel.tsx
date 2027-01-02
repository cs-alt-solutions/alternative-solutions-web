/* src/components/dashboard/analytics/HqTrafficPanel.tsx */
'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { Activity, ArrowRight, ArrowUpRight, Smartphone } from 'lucide-react';
import {
  DeviceDonutCard,
  PeakHoursCard,
  ReferrerSourcesCard,
} from '@/components/analytics/charts/TelemetryWidgets';
import { PageStatRow, ReferrerStat } from './types';

interface HqTrafficPanelProps {
  hqTableMissing: boolean;
  pageStats: PageStatRow[];
  maxViews: number;
  referrers: ReferrerStat[];
  mobileCount: number;
  desktopCount: number;
  hourlyCounts: number[];
}

export default function HqTrafficPanel({
  hqTableMissing,
  pageStats,
  maxViews,
  referrers,
  mobileCount,
  desktopCount,
  hourlyCounts,
}: HqTrafficPanelProps) {
  const funnel = useMemo(() => {
    const home = pageStats.find((p) => p.path === '/')?.views || 0;
    const explore = pageStats
      .filter((p) => ['/storefronts', '/founder', '/under-the-hood'].includes(p.path))
      .reduce((sum, p) => sum + p.views, 0);
    const apply = pageStats.find((p) => p.path === '/storefronts/apply')?.views || 0;
    const rate = home > 0 ? Math.min(100, Math.round((apply / home) * 100)) : 0;
    return { home, explore, apply, rate };
  }, [pageStats]);

  return (
    <div className="bg-[#0d1017] border border-cyan-500/20 rounded-2xl p-5 sm:p-6 shadow-2xl relative overflow-hidden">
      <div className="absolute top-0 inset-x-0 h-0.5 bg-linear-to-r from-cyan-400 via-fuchsia-400 to-emerald-400" />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-5 border-b border-white/10">
        <div>
          <h2 className="text-sm sm:text-base font-black text-white uppercase tracking-widest flex items-center gap-2.5">
            <Activity size={18} className="text-cyan-400" />
            alternativesolutions.io — Telemetry Bento
          </h2>
          <p className="text-[11px] text-zinc-400 mt-0.5">
            Conversion funnel, page distribution, device split, traffic sources, and active hours.
          </p>
        </div>

        <Link
          href="/"
          target="_blank"
          className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-widest text-cyan-400 hover:text-cyan-300 self-start sm:self-auto print:hidden"
        >
          Open Live Site <ArrowUpRight size={13} />
        </Link>
      </div>

      {hqTableMissing ? (
        <div className="rounded-xl bg-amber-500/10 border border-amber-400/30 p-5 text-sm text-amber-200">
          Run the <code className="font-mono text-amber-300">hq_page_analytics</code> SQL script in
          Supabase to activate page-by-page tracking.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* LEFT 7 COLS: FUNNEL + COMPACT PAGE BREAKDOWN */}
          <div className="lg:col-span-7 space-y-4">
            {/* Compact Conversion Funnel Strip */}
            <div className="rounded-xl bg-black/50 border border-white/8 p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-zinc-400">
                  HQ Visitor Journey
                </span>
                <span className="text-[10px] font-mono font-bold text-emerald-400">
                  {funnel.rate}% Home → Build Intent
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 items-center">
                <div className="rounded-lg bg-cyan-500/10 border border-cyan-400/20 p-2.5 text-center relative">
                  <span className="text-[9px] font-mono uppercase text-cyan-300 block">1. Home</span>
                  <span className="text-lg font-black text-white">{funnel.home}</span>
                  <ArrowRight
                    size={12}
                    className="text-zinc-500 absolute -right-2.5 top-1/2 -translate-y-1/2 z-10 hidden sm:block"
                  />
                </div>

                <div className="rounded-lg bg-fuchsia-500/10 border border-fuchsia-400/20 p-2.5 text-center relative">
                  <span className="text-[9px] font-mono uppercase text-fuchsia-300 block">
                    2. Explore
                  </span>
                  <span className="text-lg font-black text-white">{funnel.explore}</span>
                  <ArrowRight
                    size={12}
                    className="text-zinc-500 absolute -right-2.5 top-1/2 -translate-y-1/2 z-10 hidden sm:block"
                  />
                </div>

                <div className="rounded-lg bg-emerald-500/10 border border-emerald-400/25 p-2.5 text-center">
                  <span className="text-[9px] font-mono uppercase text-emerald-300 block">
                    3. Start Build
                  </span>
                  <span className="text-lg font-black text-white">{funnel.apply}</span>
                </div>
              </div>
            </div>

            {/* Tight Page Breakdown List */}
            <div className="rounded-xl bg-black/50 border border-white/8 divide-y divide-white/6 overflow-hidden">
              {pageStats.map((page) => {
                const barPct =
                  page.views > 0 ? Math.max(5, Math.round((page.views / maxViews) * 100)) : 0;
                const barColor =
                  page.accent === 'emerald'
                    ? 'from-emerald-400 to-cyan-400'
                    : page.accent === 'fuchsia'
                      ? 'from-fuchsia-400 to-cyan-400'
                      : 'from-cyan-400 to-teal-300';

                return (
                  <div
                    key={page.path}
                    className="px-4 py-3 hover:bg-white/3 transition-colors flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline gap-2">
                        <Link
                          href={page.path}
                          target="_blank"
                          className="text-xs sm:text-sm font-bold text-white hover:text-cyan-400 transition-colors truncate"
                        >
                          {page.label}
                        </Link>
                        <span className="text-[10px] font-mono text-zinc-500 truncate hidden sm:inline">
                          {page.path}
                        </span>
                      </div>

                      <div className="mt-1.5 h-1.5 w-full rounded-full bg-white/5 overflow-hidden">
                        <div
                          style={{ width: `${barPct}%` }}
                          className={`h-full rounded-full bg-linear-to-r ${barColor} transition-all duration-500`}
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-3.5 shrink-0">
                      <div className="text-right min-w-10">
                        <span className="text-xs font-black text-white block">{page.views}</span>
                        <span className="text-[8px] font-mono text-zinc-500 uppercase">Views</span>
                      </div>
                      <div className="text-right min-w-10">
                        <span className="text-xs font-black text-emerald-400 block">
                          {page.uniques}
                        </span>
                        <span className="text-[8px] font-mono text-zinc-500 uppercase">Uniq</span>
                      </div>
                      <div className="text-right hidden sm:block min-w-11">
                        <span className="text-[11px] font-bold text-cyan-400 inline-flex items-center gap-0.5">
                          <Smartphone size={10} /> {page.mobilePct}%
                        </span>
                        <span className="text-[8px] font-mono text-zinc-500 uppercase block">
                          Mob
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT 5 COLS: 3 VISUAL TELEMETRY CARDS */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <DeviceDonutCard mobileCount={mobileCount} desktopCount={desktopCount} />
            <ReferrerSourcesCard referrers={referrers} title="Where Visitors Came From" />
            <PeakHoursCard hourlyCounts={hourlyCounts} title="HQ Peak Hours (24h)" />
          </div>
        </div>
      )}
    </div>
  );
}