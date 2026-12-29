/* src/components/dashboard/analytics/HqTrafficPanel.tsx */
'use client';

import React from 'react';
import Link from 'next/link';
import { Activity, ArrowUpRight, Compass, Globe, Smartphone, Sparkles } from 'lucide-react';
import { PageStatRow, ReferrerStat } from './types';

interface HqTrafficPanelProps {
  hqTableMissing: boolean;
  pageStats: PageStatRow[];
  maxViews: number;
  referrers: ReferrerStat[];
}

export default function HqTrafficPanel({
  hqTableMissing,
  pageStats,
  maxViews,
  referrers,
}: HqTrafficPanelProps) {
  return (
    <div className="bg-[#0d1017] border border-cyan-500/20 rounded-2xl p-5 sm:p-6 shadow-2xl relative overflow-hidden">
      <div className="absolute top-0 inset-x-0 h-0.5 bg-linear-to-r from-cyan-400 via-fuchsia-400 to-emerald-400" />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 mb-5 border-b border-white/10">
        <div>
          <h2 className="text-sm sm:text-base font-black text-white uppercase tracking-widest flex items-center gap-2.5">
            <Activity size={18} className="text-cyan-400" />
            alternativesolutions.io — Page Clicks & Traffic
          </h2>
          <p className="text-[11px] text-zinc-400 mt-1">
            Page-by-page breakdown across Home, Client Sites, About, Start Your Build, Under the Hood, and Footer links.
          </p>
        </div>

        <Link
          href="/"
          target="_blank"
          className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-widest text-cyan-400 hover:text-cyan-300 self-start sm:self-auto"
        >
          Open Live Site <ArrowUpRight size={13} />
        </Link>
      </div>

      {hqTableMissing ? (
        <div className="rounded-xl bg-amber-500/10 border border-amber-400/30 p-5 text-sm text-amber-200">
          Run the <code className="font-mono text-amber-300">hq_page_analytics</code> SQL script in Supabase to activate page-by-page tracking.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          <div className="lg:col-span-8 space-y-2.5">
            {pageStats.map((page) => {
              const barPct = page.views > 0 ? Math.max(6, Math.round((page.views / maxViews) * 100)) : 0;
              const barColor =
                page.accent === 'emerald'
                  ? 'from-emerald-400 to-cyan-400'
                  : page.accent === 'fuchsia'
                    ? 'from-fuchsia-400 to-cyan-400'
                    : 'from-cyan-400 to-teal-300';

              return (
                <div
                  key={page.path}
                  className="p-3.5 rounded-xl bg-black/50 border border-white/8 hover:border-white/20 transition-all"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2.5">
                        <Link
                          href={page.path}
                          target="_blank"
                          className="text-sm font-bold text-white hover:text-cyan-400 transition-colors truncate"
                        >
                          {page.label}
                        </Link>
                        <span className="text-[10px] font-mono text-zinc-500 truncate">{page.path}</span>
                      </div>

                      <div className="mt-2 h-1.5 w-full rounded-full bg-white/5 overflow-hidden">
                        <div
                          style={{ width: `${barPct}%` }}
                          className={`h-full rounded-full bg-linear-to-r ${barColor} transition-all duration-500`}
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0 pt-1 sm:pt-0 sm:pl-4">
                      <div className="text-left sm:text-right">
                        <span className="text-xs font-black text-white block">{page.views}</span>
                        <span className="text-[9px] font-mono text-zinc-500 uppercase">Views</span>
                      </div>
                      <div className="text-left sm:text-right">
                        <span className="text-xs font-black text-emerald-400 block">{page.uniques}</span>
                        <span className="text-[9px] font-mono text-zinc-500 uppercase">Uniques</span>
                      </div>
                      <div className="text-left sm:text-right hidden sm:block min-w-12">
                        <span className="text-xs font-bold text-cyan-400 inline-flex items-center gap-0.5">
                          <Smartphone size={11} /> {page.mobilePct}%
                        </span>
                        <span className="text-[9px] font-mono text-zinc-500 uppercase block">Mobile</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-4 rounded-xl bg-black/50 border border-white/8 p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-fuchsia-400 mb-4">
                <Compass size={15} />
                <h3 className="text-xs font-mono font-bold uppercase tracking-widest">
                  Where Visitors Came From
                </h3>
              </div>

              {referrers.length === 0 ? (
                <div className="py-8 text-center">
                  <Sparkles size={20} className="text-zinc-600 mx-auto mb-2" />
                  <p className="text-xs text-zinc-500 leading-relaxed">
                    No external referrers logged yet for this timeframe. Click around your site to verify live tracking.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {referrers.map((ref) => (
                    <div
                      key={ref.source}
                      className="flex items-center justify-between gap-3 py-2 border-b border-white/8 last:border-b-0"
                    >
                      <span className="flex items-center gap-2 text-xs font-medium text-zinc-200 truncate">
                        <Globe size={13} className="text-cyan-400 shrink-0" />
                        <span className="truncate">{ref.source}</span>
                      </span>
                      <span className="text-xs font-mono font-bold text-white shrink-0">{ref.count}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <p className="mt-6 pt-4 border-t border-white/8 text-[11px] text-zinc-500 leading-relaxed">
              Tip: Toggle <span className="text-zinc-300 font-semibold">Ignoring My Browser</span> above once you finish testing so your own visits never inflate your public stats.
            </p>
          </div>

        </div>
      )}
    </div>
  );
}