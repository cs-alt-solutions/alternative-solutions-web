/* src/components/portal/developer-tools/DeveloperToolsModule.tsx */
'use client';

import React, { useEffect, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Briefcase,
  FlaskConical,
  Lock,
  Plug,
  Puzzle,
  Rocket,
  Sparkles,
} from 'lucide-react';
import { supabase } from '@/utils/supabase';
import { PORTAL_COPY } from '@/config/clients/portal';
import PortalPageHeader from '../core/PortalPageHeader';
import ClientTrafficPanel from './ClientTrafficPanel';

const CARD_ICONS = {
  modules: Puzzle,
  integrations: Plug,
  'early-access': FlaskConical,
} as const;

type ActiveTool = 'hub' | 'analytics';

export default function DeveloperToolsModule({ clientId }: { clientId: string }) {
  const copy = PORTAL_COPY.businessTools;
  const [activeTool, setActiveTool] = useState<ActiveTool>('hub');
  const [recentViewsCount, setRecentViewsCount] = useState<number | null>(null);

  useEffect(() => {
    if (!clientId) return;
    let cancelled = false;

    const fetchQuickPulse = async () => {
      try {
        const sinceIso = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
        const { count, error } = await supabase
          .from('storefront_analytics')
          .select('id', { count: 'exact', head: true })
          .eq('storefront_id', clientId)
          .gte('created_at', sinceIso);

        if (!cancelled && !error && typeof count === 'number') {
          setRecentViewsCount(count);
        }
      } catch (err) {
        console.error('Quick pulse fetch error:', err);
      }
    };

    fetchQuickPulse();
    return () => {
      cancelled = true;
    };
  }, [clientId]);

  if (activeTool === 'analytics') {
    return (
      <div
        className="max-w-6xl mx-auto animate-in fade-in duration-300 pb-14 space-y-5"
        data-client-id={clientId}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
          <button
            type="button"
            onClick={() => setActiveTool('hub')}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-zinc-950/80 hover:bg-zinc-900 border border-white/10 hover:border-cyan-400/40 text-xs font-bold uppercase tracking-widest text-zinc-300 hover:text-white transition-all cursor-pointer group"
          >
            <ArrowLeft
              size={14}
              className="text-cyan-400 group-hover:-translate-x-0.5 transition-transform"
            />
            {copy.backToHub}
          </button>

          <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-500">
            {copy.title} <span className="text-zinc-700 mx-1">/</span>{' '}
            <span className="text-cyan-400">{copy.analytics.title}</span>
          </span>
        </div>

        <ClientTrafficPanel clientId={clientId} copy={copy.analytics} />
      </div>
    );
  }

  return (
    <div
      className="max-w-6xl mx-auto animate-in fade-in duration-500 pb-14 space-y-7"
      data-client-id={clientId}
    >
      <PortalPageHeader
        icon={Briefcase}
        title={copy.title}
        subtitle={copy.subtitle}
        accent="fuchsia"
      />

      {/* 1. THE INNOVATION LAB HERO BANNER (FIRST THING THEY SEE) */}
      <div className="bg-fuchsia-500/5 border border-fuchsia-500/25 rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-2xl">
        <div className="absolute -top-24 -right-24 w-80 h-80 bg-fuchsia-500/15 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <div className="w-14 h-14 bg-zinc-950 border border-fuchsia-500/30 rounded-2xl flex items-center justify-center shrink-0 shadow-inner">
              <Rocket size={26} className="text-fuchsia-400" />
            </div>

            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-fuchsia-500/15 border border-fuchsia-400/30 text-[9px] font-mono font-bold uppercase tracking-widest text-fuchsia-300">
                  <Sparkles size={10} />
                  {copy.bannerStatus}
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-[9px] font-mono font-bold uppercase tracking-widest text-emerald-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  {copy.unlockedCounter}
                </span>
              </div>

              <h2 className="text-xl sm:text-2xl font-black text-white uppercase tracking-wider">
                {copy.bannerTitle}
              </h2>
              <p className="text-xs sm:text-sm text-zinc-300/90 leading-relaxed mt-1.5">
                {copy.bannerBody}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. TOOLKIT LAUNCHER GRID (1 UNLOCKED + 3 UPCOMING LAB TOOLS) */}
      <div className="space-y-3.5">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-[11px] font-mono font-bold uppercase tracking-widest text-zinc-400">
            {copy.toolkitHeading}
          </h3>
          <span className="text-[10px] font-mono text-zinc-500">
            {copy.toolkitHint}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* UNLOCKED TOOL #1: TRAFFIC & INSIGHTS */}
          <button
            type="button"
            onClick={() => setActiveTool('analytics')}
            className="text-left bg-[#0d1017] border border-cyan-500/35 hover:border-cyan-400/70 rounded-3xl p-6 flex flex-col justify-between relative overflow-hidden group transition-all shadow-xl hover:shadow-cyan-500/10 cursor-pointer"
          >
            <div className="absolute top-0 inset-x-0 h-0.5 bg-linear-to-r from-cyan-400 via-emerald-400 to-fuchsia-400" />
            <div className="absolute -top-16 -right-16 w-44 h-44 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none group-hover:bg-cyan-500/20 transition-colors" />

            <div className="relative z-10">
              <div className="flex items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-cyan-500/15 border border-cyan-400/30 rounded-xl text-cyan-300 group-hover:scale-105 transition-transform">
                    <Activity size={20} />
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-white uppercase tracking-widest">
                      {copy.analytics.title}
                    </h4>
                    <span className="inline-flex items-center gap-1.5 text-[9px] font-mono font-bold uppercase tracking-widest text-emerald-400 mt-0.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      {copy.analytics.badge}
                    </span>
                  </div>
                </div>

                {recentViewsCount !== null && (
                  <span className="px-2.5 py-1 rounded-lg bg-black/60 border border-white/10 text-[10px] font-mono font-bold text-cyan-300 shrink-0">
                    {recentViewsCount} {recentViewsCount === 1 ? 'visit' : 'visits'} (7d)
                  </span>
                )}
              </div>

              <p className="text-xs text-zinc-300 leading-relaxed mb-6">
                {copy.analytics.cardDesc}
              </p>
            </div>

            <div className="relative z-10 flex items-center justify-between pt-4 border-t border-white/8">
              <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">
                24H • 3D • 7D • 30D + Print
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest text-cyan-400 group-hover:text-cyan-300">
                {copy.analytics.openBtn}
                <ArrowRight
                  size={13}
                  className="group-hover:translate-x-1 transition-transform"
                />
              </span>
            </div>
          </button>

          {/* UPCOMING LAB TOOLS (LOCKED) */}
          {copy.cards.map((card) => {
            const Icon = CARD_ICONS[card.id as keyof typeof CARD_ICONS] || Puzzle;
            return (
              <div
                key={card.id}
                className="bg-zinc-950/50 border border-zinc-800/70 rounded-3xl p-6 flex flex-col justify-between relative overflow-hidden opacity-80"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-400">
                        <Icon size={20} />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-zinc-200 uppercase tracking-widest">
                          {card.title}
                        </h4>
                        <span className="text-[9px] font-mono uppercase tracking-widest text-zinc-500 block mt-0.5">
                          {copy.comingSoonTag}
                        </span>
                      </div>
                    </div>

                    <div className="p-2 rounded-lg bg-zinc-900/80 border border-zinc-800 text-zinc-600 shrink-0">
                      <Lock size={14} />
                    </div>
                  </div>

                  <p className="text-xs text-zinc-500 leading-relaxed mb-6">{card.desc}</p>
                </div>

                <div className="pt-4 border-t border-white/5 flex items-center justify-between text-[10px] font-mono text-zinc-600 uppercase tracking-widest">
                  <span>In The Lab</span>
                  <span>Unlocks Here</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}