/* src/components/dashboard/broadcast/BroadcastWorkspace.tsx */
'use client';

import React, { useState } from 'react';
import { Radio, Mail } from 'lucide-react';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';
import { BROADCAST_PAGE_COPY } from '@/config/dashboard/broadcast';
import { EmailPreviewPersona } from '@/config/dashboard/broadcastPersonas';
import DispatchManager from './DispatchManager';
import EmailPreviewStudio from './EmailPreviewStudio';

interface BroadcastWorkspaceProps {
  initialUpdates: any[];
  defaultTestEmail: string;
  storefrontPersonas?: EmailPreviewPersona[];
}

export default function BroadcastWorkspace({
  initialUpdates,
  defaultTestEmail,
  storefrontPersonas = [],
}: BroadcastWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<'dispatch' | 'previews'>('dispatch');
  const copy = BROADCAST_PAGE_COPY;

  return (
    <div className="space-y-4">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-800/70">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 min-w-0">
          <div className="flex items-center gap-2">
            <Radio className="text-cyan-400 animate-pulse shrink-0" size={14} />
            <h1 className="text-xl md:text-2xl font-black text-white tracking-tight uppercase">
              {copy.TITLE}
            </h1>
          </div>
          <p className={`${DASHBOARD_UI.TEXT.BODY_MUTED} truncate`}>{copy.SUBTITLE}</p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-zinc-950 border border-zinc-800 rounded-xl shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('dispatch')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer ${
              activeTab === 'dispatch'
                ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30'
                : 'text-zinc-500 hover:text-zinc-200 border border-transparent'
            }`}
          >
            <Radio size={12} /> {copy.TABS.DISPATCH}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('previews')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer ${
              activeTab === 'previews'
                ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30'
                : 'text-zinc-500 hover:text-zinc-200 border border-transparent'
            }`}
          >
            <Mail size={12} /> {copy.TABS.PREVIEWS}
          </button>
        </div>
      </header>

      {activeTab === 'dispatch' ? (
        <DispatchManager initialUpdates={initialUpdates} />
      ) : (
        <EmailPreviewStudio
          defaultTestEmail={defaultTestEmail}
          storefrontPersonas={storefrontPersonas}
        />
      )}
    </div>
  );
}