/* src/components/dashboard/storefronts/manager/StorefrontStatusPill.tsx */
'use client';

import React from 'react';
import { Clock, Eye, EyeOff } from 'lucide-react';
import { STOREFRONT_LIFECYCLE, StorefrontStatus } from '@/config/lifecycle';
import { STOREFRONT_MANAGER_COPY } from '@/config/dashboard/manager';

interface StatusPillProps {
  store: any;
  daysInStage: number;
  stageBadgeText: string;
  handleRowUpdate: (id: string, field: string, value: any) => void;
}

export default function StorefrontStatusPill({
  store,
  daysInStage,
  stageBadgeText,
  handleRowUpdate,
}: StatusPillProps) {
  const copy = STOREFRONT_MANAGER_COPY.TABLE;

  if (store.is_template) {
    return (
      <button
        type="button"
        onClick={() => handleRowUpdate(store.id, 'is_published', !store.is_published)}
        title={copy.TOGGLE_PUBLIC_TITLE}
        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest border transition-all cursor-pointer ${
          store.is_published
            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20'
            : 'bg-zinc-900 border-zinc-700 text-zinc-400 hover:text-white'
        }`}
      >
        {store.is_published ? <><Eye size={10} /> {copy.PUBLIC_VISIBLE}</> : <><EyeOff size={10} /> {copy.PUBLIC_HIDDEN}</>}
      </button>
    );
  }

  const rawStatus = (store.status || 'PENDING_BUILD') as string;
  const config = STOREFRONT_LIFECYCLE[rawStatus as StorefrontStatus] || {
    label: rawStatus,
    badgeColor: 'bg-zinc-800 text-zinc-400 border-zinc-700',
  };
  const isStrictlyLive = ['ACTIVE', 'LIVE', 'LIVE_TEST'].includes(rawStatus);

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className={`inline-flex items-center px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest border ${config.badgeColor}`}>
        {config.label}
      </span>

      {!isStrictlyLive && (
        <span
          title={copy.STAGE_TIMER_TITLE}
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-sans font-bold tracking-normal border ${
            daysInStage >= 7
              ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
              : 'bg-zinc-900 text-zinc-300 border-zinc-800'
          }`}
        >
          <Clock size={10} className={daysInStage >= 7 ? 'text-amber-400' : 'text-zinc-500'} />
          <span>{stageBadgeText}</span>
        </span>
      )}
    </div>
  );
}