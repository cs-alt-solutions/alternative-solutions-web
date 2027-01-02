/* src/components/dashboard/analytics/TrafficControlsBar.tsx */
'use client';

import React from 'react';
import { ExternalLink, Eye, EyeOff, Printer } from 'lucide-react';
import {
  Timeframe,
  TIMEFRAME_META,
  TrafficViewMode,
  VERCEL_ENGINE_URL,
  VERCEL_HQ_URL,
} from './types';

interface TrafficControlsBarProps {
  activeView: TrafficViewMode;
  onChangeView: (view: TrafficViewMode) => void;
  timeframe: Timeframe;
  onChangeTimeframe: (tf: Timeframe) => void;
  ignoreMyBrowser: boolean;
  onToggleIgnore: () => void;
}

const VIEW_TABS: { id: TrafficViewMode; label: string }[] = [
  { id: 'ALL', label: 'All Traffic' },
  { id: 'HQ', label: 'My Website (HQ)' },
  { id: 'STOREFRONTS', label: 'Client Sites' },
];

const TIMEFRAMES: Timeframe[] = ['24h', '3d', '7d', '30d'];

export default function TrafficControlsBar({
  activeView,
  onChangeView,
  timeframe,
  onChangeTimeframe,
  ignoreMyBrowser,
  onToggleIgnore,
}: TrafficControlsBarProps) {
  return (
    <div className="bg-[#0d1017] border border-white/10 rounded-2xl p-3.5 sm:p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-3.5 shadow-xl print:hidden">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1 bg-black/60 p-1 rounded-xl border border-white/10">
          {VIEW_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeView(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer ${
                activeView === tab.id
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/35'
                  : 'text-zinc-400 hover:text-white border border-transparent'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Crypto-style Timeframe Scrubber */}
        <div className="flex items-center gap-1 bg-black/60 p-1 rounded-xl border border-white/10">
          {TIMEFRAMES.map((tf) => (
            <button
              key={tf}
              type="button"
              onClick={() => onChangeTimeframe(tf)}
              title={TIMEFRAME_META[tf].label}
              className={`px-2.5 py-1.5 rounded-lg text-[10px] font-mono font-black uppercase tracking-wider transition-all cursor-pointer ${
                timeframe === tf
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/35'
                  : 'text-zinc-500 hover:text-white border border-transparent'
              }`}
            >
              {TIMEFRAME_META[tf].shortLabel}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onToggleIgnore}
          title="Stop counting your own visits on alternativesolutions.io from this browser"
          className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest border transition-all cursor-pointer ${
            ignoreMyBrowser
              ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
              : 'bg-black/50 border-white/10 text-zinc-400 hover:text-white hover:border-white/25'
          }`}
        >
          {ignoreMyBrowser ? <EyeOff size={13} /> : <Eye size={13} />}
          {ignoreMyBrowser ? 'Ignoring My Browser' : 'Counting My Browser'}
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          title="Print or Save Snapshot as PDF"
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-zinc-200 text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer"
        >
          <Printer size={12} /> Print Report
        </button>

        <a
          href={VERCEL_HQ_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-400/30 text-cyan-300 text-[10px] font-black uppercase tracking-widest transition-all"
        >
          HQ Vercel <ExternalLink size={12} />
        </a>

        <a
          href={VERCEL_ENGINE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-fuchsia-500/10 hover:bg-fuchsia-500/20 border border-fuchsia-400/30 text-fuchsia-300 text-[10px] font-black uppercase tracking-widest transition-all"
        >
          Engine Vercel <ExternalLink size={12} />
        </a>
      </div>
    </div>
  );
}