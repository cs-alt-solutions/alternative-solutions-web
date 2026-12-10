/* src/components/portal/developer-tools/DeveloperToolsModule.tsx */
'use client';

import React from 'react';
import { Briefcase, Lock, Puzzle, Plug, FlaskConical, Rocket } from 'lucide-react';
import { PORTAL_COPY } from '@/config/clients/portal';
import PortalPageHeader from '../core/PortalPageHeader';

const CARD_ICONS = {
  modules: Puzzle,
  integrations: Plug,
  'early-access': FlaskConical,
} as const;

export default function DeveloperToolsModule({ clientId }: { clientId: string }) {
  const copy = PORTAL_COPY.businessTools;

  return (
    <div className="max-w-6xl mx-auto animate-in fade-in duration-500 pb-12" data-client-id={clientId}>
      <PortalPageHeader
        icon={Briefcase}
        title={copy.title}
        subtitle={copy.subtitle}
        accent="fuchsia"
      />

      {/* IN THE LAB BANNER */}
      <div className="bg-fuchsia-500/5 border border-fuchsia-500/20 rounded-3xl p-8 lg:p-10 relative overflow-hidden mb-8 shadow-xl flex flex-col items-center justify-center text-center">
        <div className="absolute top-0 right-0 w-96 h-96 bg-fuchsia-500/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center">
          <div className="w-16 h-16 bg-zinc-950 border border-zinc-800 rounded-2xl flex items-center justify-center mb-6 shadow-inner">
            <Rocket size={28} className="text-fuchsia-500" />
          </div>
          <h2 className="text-2xl md:text-3xl font-black text-white uppercase tracking-wider mb-4">
            {copy.bannerTitle}
          </h2>
          <p className="text-sm text-zinc-400 max-w-xl leading-relaxed">{copy.bannerBody}</p>
          <div className="mt-7 px-4 py-1.5 bg-fuchsia-500/10 border border-fuchsia-500/20 text-fuchsia-400 text-[10px] font-mono uppercase tracking-widest rounded-full">
            {copy.bannerStatus}
          </div>
        </div>
      </div>

      {/* LOCKED FEATURE GRID */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {copy.cards.map((card) => {
          const Icon = CARD_ICONS[card.id as keyof typeof CARD_ICONS] || Puzzle;
          return (
            <div
              key={card.id}
              className="bg-zinc-950/40 border border-zinc-800/50 rounded-3xl p-6 flex flex-col relative overflow-hidden grayscale opacity-75"
            >
              <div className="absolute top-6 right-6 text-zinc-600">
                <Lock size={16} />
              </div>
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-zinc-800/50 rounded-lg text-zinc-400">
                  <Icon size={18} />
                </div>
                <h3 className="text-sm font-bold text-zinc-300 uppercase tracking-widest">
                  {card.title}
                </h3>
              </div>
              <p className="text-xs text-zinc-500 leading-relaxed">{card.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}