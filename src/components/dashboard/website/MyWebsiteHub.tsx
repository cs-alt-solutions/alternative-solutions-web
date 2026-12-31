/* src/components/dashboard/website/MyWebsiteHub.tsx */
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Globe, Layers, ExternalLink, AlertTriangle } from 'lucide-react';
import { WEBSITE_DASHBOARD_COPY } from '@/config/dashboard/website';
import { ROUTES } from '@/config/routes';
import type { IndustryWithStats } from '@/app/actions/industries';
import IndustriesManager from './IndustriesManager';

interface MyWebsiteHubProps {
  initialIndustries: IndustryWithStats[];
  openCreatorInitially?: boolean;
}

export default function MyWebsiteHub({
  initialIndustries,
  openCreatorInitially = false,
}: MyWebsiteHubProps) {
  const [industries, setIndustries] = useState<IndustryWithStats[]>(initialIndustries);
  const [activeTab, setActiveTab] = useState<'industries'>('industries');
  const copy = WEBSITE_DASHBOARD_COPY;

  const missingPhotoLive = industries.filter(
    (item) => !item.is_system_fallback && item.liveClientCount > 0 && !item.image_url?.trim()
  );

  return (
    <div className="w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <span className="inline-flex items-center gap-2 text-[10px] font-mono font-bold uppercase tracking-[0.25em] text-cyan-400 mb-2">
            <Globe size={12} />
            {copy.HEADER.BADGE}
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight uppercase">
            {copy.HEADER.TITLE}
          </h1>
          <p className="text-sm text-zinc-400 mt-1 max-w-2xl">{copy.HEADER.SUBTITLE}</p>
        </div>

        <Link
          href={ROUTES.PUBLIC.HOME}
          target="_blank"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-cyan-400/50 text-xs font-mono uppercase tracking-wider text-zinc-200 hover:text-cyan-300 transition-all shrink-0"
        >
          <span>{copy.HEADER.VIEW_LIVE_BTN}</span>
          <ExternalLink size={14} />
        </Link>
      </div>

      {/* FAILSAFE RADAR BANNER */}
      {missingPhotoLive.length > 0 && (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 flex items-start gap-3">
          <AlertTriangle size={18} className="text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-100/90 leading-relaxed">
            <p className="font-mono font-bold uppercase tracking-wider text-amber-300 mb-1">
              {copy.RADAR.TITLE}
            </p>
            <p>
              {copy.RADAR.BODY_PREFIX}{' '}
              <span className="font-bold text-white">
                {missingPhotoLive.map((i) => i.label).join(', ')}
              </span>{' '}
              {copy.RADAR.BODY_SUFFIX}
            </p>
          </div>
        </div>
      )}

      {/* PILL TABS (EXPANDABLE FOR FUTURE HQ CONTROLS) */}
      <div className="flex items-center gap-2 flex-wrap">
        <button
          type="button"
          onClick={() => setActiveTab('industries')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono font-bold uppercase tracking-wider transition-all cursor-pointer ${
            activeTab === 'industries'
              ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
              : 'bg-zinc-900/70 text-zinc-400 border border-white/5 hover:text-white'
          }`}
        >
          <Layers size={14} />
          {copy.TABS.INDUSTRIES}
        </button>
      </div>

      {activeTab === 'industries' && (
        <IndustriesManager
          industries={industries}
          setIndustries={setIndustries}
          openCreatorInitially={openCreatorInitially}
        />
      )}
    </div>
  );
}