/* src/components/dashboard/analytics/StorefrontTrafficPanel.tsx */
'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight, BarChart3, Clock, Smartphone, Store } from 'lucide-react';
import { MiniSparkline } from '@/components/analytics/charts/TelemetryWidgets';
import { StoreStatRow } from './types';

interface StorefrontTrafficPanelProps {
  stores: StoreStatRow[];
}

export default function StorefrontTrafficPanel({ stores }: StorefrontTrafficPanelProps) {
  return (
    <div className="bg-[#0d1017] border border-fuchsia-500/20 rounded-2xl p-5 sm:p-6 shadow-2xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-5 border-b border-white/10">
        <div>
          <h2 className="text-sm sm:text-base font-black text-white uppercase tracking-widest flex items-center gap-2.5">
            <BarChart3 size={18} className="text-emerald-400" />
            Client Storefronts — Traffic & Portal Logins
          </h2>
          <p className="text-[11px] text-zinc-400 mt-0.5">
            Live activity sparklines, visitor counts, and client portal login timestamps.
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-zinc-400">
          <Store size={13} className="text-fuchsia-400" />
          {stores.length} Tracked
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
        {stores.map((store) => {
          const sparkColor =
            store.bucket === 'LIVE'
              ? '#34d399'
              : store.bucket === 'PROTOTYPE'
                ? '#e879f9'
                : '#22d3ee';

          return (
            <div
              key={store.id}
              className="p-4 rounded-xl bg-black/50 border border-white/8 hover:border-white/20 transition-all flex flex-col justify-between gap-3.5 print:break-inside-avoid"
            >
              {/* Top: Brand + Bucket + External Link */}
              <div className="flex items-start justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-zinc-900 border border-white/10 flex items-center justify-center shrink-0 overflow-hidden">
                    {store.brand_logo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={store.brand_logo}
                        alt={store.business_name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="font-bold text-xs text-zinc-500 uppercase">
                        {store.business_name?.charAt(0) || '?'}
                      </span>
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <Link
                        href={`/dashboard/storefronts/${store.id}`}
                        className="text-sm font-bold text-white hover:text-cyan-400 transition-colors truncate"
                      >
                        {store.business_name}
                      </Link>
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-widest border ${
                          store.bucket === 'LIVE'
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                            : store.bucket === 'PROTOTYPE'
                              ? 'bg-fuchsia-500/10 text-fuchsia-400 border-fuchsia-500/20'
                              : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                        }`}
                      >
                        {store.bucket}
                      </span>
                      <span className="text-[10px] font-mono text-zinc-500 truncate">
                        {store.custom_domain || `/${store.slug}`}
                      </span>
                    </div>
                  </div>
                </div>

                <a
                  href={`https://${store.custom_domain || `storefronts.alternativesolutions.io/${store.slug}`}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 rounded-lg bg-zinc-900 border border-white/10 text-zinc-400 hover:text-white hover:border-cyan-500/40 transition-all shrink-0 print:hidden"
                  title="Open Storefront"
                >
                  <ArrowUpRight size={13} />
                </a>
              </div>

              {/* Middle: Metrics + Live Sparkline */}
              <div className="flex items-end justify-between gap-3 pt-2 border-t border-white/6">
                <div className="flex items-center gap-3.5">
                  <div>
                    <span className="text-base font-black text-white block leading-none">
                      {store.pageViews}
                    </span>
                    <span className="text-[8px] font-mono text-zinc-500 uppercase">Views</span>
                  </div>
                  <div>
                    <span className="text-base font-black text-emerald-400 block leading-none">
                      {store.uniqueVisitors}
                    </span>
                    <span className="text-[8px] font-mono text-zinc-500 uppercase">Uniques</span>
                  </div>
                  <div>
                    <span className="text-xs font-bold text-cyan-400 inline-flex items-center gap-0.5 leading-none">
                      <Smartphone size={10} /> {store.mobilePct}%
                    </span>
                    <span className="text-[8px] font-mono text-zinc-500 uppercase block">
                      Mobile
                    </span>
                  </div>
                </div>

                <MiniSparkline values={store.sparkline} color={sparkColor} />
              </div>

              {/* Bottom: Portal Login Stamp */}
              {!store.is_template && (
                <div className="flex items-center gap-1.5 text-[10px] font-mono text-zinc-400 pt-2 border-t border-white/6">
                  <Clock size={10} className="text-cyan-400 shrink-0" />
                  <span className="truncate">
                    Portal Login:{' '}
                    {store.last_login
                      ? new Date(store.last_login).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          hour: 'numeric',
                          minute: '2-digit',
                        })
                      : 'Never'}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}