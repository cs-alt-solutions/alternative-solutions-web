/* src/components/dashboard/broadcast/BroadcastWorkspace.tsx */
'use client';

import React, { useState } from 'react';
import { Radio, Mail } from 'lucide-react';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';
import { BROADCAST_PAGE_COPY } from '@/config/dashboard/broadcast';
import DispatchManager from './DispatchManager';
import EmailPreviewStudio from './EmailPreviewStudio';

interface BroadcastWorkspaceProps {
  initialUpdates: any[];
  defaultTestEmail: string;
}

export default function BroadcastWorkspace({
  initialUpdates,
  defaultTestEmail,
}: BroadcastWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<'dispatch' | 'previews'>('dispatch');
  const copy = BROADCAST_PAGE_COPY;

  return (
    <div className="space-y-6">
      <header className={DASHBOARD_UI.PAGE_HEADER}>
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <Radio className="text-cyan-400 animate-pulse" size={14} />
            <span className="text-[11px] font-mono tracking-[0.2em] text-cyan-400 uppercase font-bold">
              {copy.EYEBROW}
            </span>
          </div>
          <h1 className={DASHBOARD_UI.TEXT.PAGE_TITLE}>{copy.TITLE}</h1>
          <p className={DASHBOARD_UI.TEXT.PAGE_SUBTITLE}>{copy.SUBTITLE}</p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-zinc-950 border border-zinc-800 rounded-xl shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('dispatch')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-[11px] font-black uppercase tracking-widest transition-all cursor-pointer ${
              activeTab === 'dispatch'
                ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30'
                : 'text-zinc-500 hover:text-zinc-200 border border-transparent'
            }`}
          >
            <Radio size={13} /> {copy.TABS.DISPATCH}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('previews')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-[11px] font-black uppercase tracking-widest transition-all cursor-pointer ${
              activeTab === 'previews'
                ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30'
                : 'text-zinc-500 hover:text-zinc-200 border border-transparent'
            }`}
          >
            <Mail size={13} /> {copy.TABS.PREVIEWS}
          </button>
        </div>
      </header>

      {activeTab === 'dispatch' ? (
        <DispatchManager initialUpdates={initialUpdates} />
      ) : (
        <EmailPreviewStudio defaultTestEmail={defaultTestEmail} />
      )}
    </div>
  );
}