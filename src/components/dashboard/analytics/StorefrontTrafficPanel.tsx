/* src/components/dashboard/analytics/StorefrontTrafficPanel.tsx */
'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight, BarChart3, Clock, Smartphone, Store } from 'lucide-react';
import { StoreStatRow } from './types';

interface StorefrontTrafficPanelProps {
  stores: StoreStatRow[];
}

export default function StorefrontTrafficPanel({ stores }: StorefrontTrafficPanelProps) {
  return (
    <div className="bg-[#0d1017] border border-fuchsia-500/20 rounded-2xl p-5 sm:p-6 shadow-2xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 mb-5 border-b border-white/10">
        <div>
          <h2 className="text-sm sm:text-base font-black text-white uppercase tracking-widest flex items-center gap-2.5">
            <BarChart3 size={18} className="text-emerald-400" />
            Individual Storefront Traffic & Portal Logins
          </h2>
          <p className="text-[11px] text-zinc-400 mt-1">
            Per-client visitor breakdown and latest Client Portal login timestamps.
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-zinc-400">
          <Store size={13} className="text-fuchsia-400" />
          {stores.length} Tracked
        </span>
      </div>

      <div className="space-y-2.5">
        {stores.map((store) => (
          <div
            key={store.id}
            className="p-3.5 rounded-xl bg-black/50 border border-white/8 hover:border-white/20 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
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
                <div className="flex items-center gap-2">
                  <Link
                    href={`/dashboard/storefronts/${store.id}`}
                    className="text-sm font-bold text-white hover:text-cyan-400 transition-colors truncate"
                  >
                    {store.business_name}
                  </Link>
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
                </div>

                <div className="flex flex-wrap items-center gap-3 text-[10px] font-mono text-zinc-500 mt-0.5">
                  <span>{store.custom_domain || `/${store.slug}`}</span>
                  {!store.is_template && (
                    <span className="flex items-center gap-1 text-zinc-400">
                      <Clock size={10} className="text-cyan-400" />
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
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-4 pt-2 sm:pt-0 border-t sm:border-t-0 border-white/8">
              <div className="flex items-center gap-4">
                <div className="text-left sm:text-right">
                  <span className="text-xs font-black text-white block">{store.pageViews}</span>
                  <span className="text-[9px] font-mono text-zinc-500 uppercase">Views</span>
                </div>
                <div className="text-left sm:text-right">
                  <span className="text-xs font-black text-emerald-400 block">{store.uniqueVisitors}</span>
                  <span className="text-[9px] font-mono text-zinc-500 uppercase">Uniques</span>
                </div>
                <div className="text-left sm:text-right hidden md:block">
                  <span className="text-xs font-bold text-cyan-400 flex items-center gap-0.5">
                    <Smartphone size={11} /> {store.mobilePct}%
                  </span>
                  <span className="text-[9px] font-mono text-zinc-500 uppercase">Mobile</span>
                </div>
              </div>

              <a
                href={`https://${store.custom_domain || `storefronts.alternativesolutions.io/${store.slug}`}`}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-lg bg-zinc-900 border border-white/10 text-zinc-400 hover:text-white hover:border-cyan-500/40 transition-all"
                title="Open Storefront"
              >
                <ArrowUpRight size={14} />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}