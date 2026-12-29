/* src/components/home/PortalShowcase.tsx */
'use client';

import React, { useState } from 'react';
import { WEBSITE_COPY } from '@/utils/glossary';
import type { PortalToolId } from '@/config/marketing/home';
import { Check, QrCode, UploadCloud, Sparkles, TrendingUp } from 'lucide-react';

const CARD_THEMES = {
  emerald: {
    border: 'hover:border-emerald-400/50',
    eyebrow: 'text-emerald-400',
    glow: 'from-emerald-500/15 via-emerald-500/5 to-transparent',
  },
  fuchsia: {
    border: 'hover:border-fuchsia-400/50',
    eyebrow: 'text-fuchsia-400',
    glow: 'from-fuchsia-500/15 via-fuchsia-500/5 to-transparent',
  },
  amber: {
    border: 'hover:border-amber-400/50',
    eyebrow: 'text-amber-400',
    glow: 'from-amber-500/15 via-amber-500/5 to-transparent',
  },
  cyan: {
    border: 'hover:border-cyan-400/50',
    eyebrow: 'text-cyan-400',
    glow: 'from-cyan-500/15 via-cyan-500/5 to-transparent',
  },
} as const;

function renderMiniWidget(id: PortalToolId) {
  switch (id) {
    case 'storefront':
      return (
        <div className="w-full h-full p-5 flex items-center justify-center">
          <div className="w-full max-w-xs rounded-xl bg-[#0b0d12]/90 border border-emerald-400/25 p-4 shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono text-zinc-400">Weekend Hours</span>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold text-emerald-300">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                LIVE SYNCED
              </span>
            </div>
            <div className="rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-xs text-white font-medium">
              Sat–Sun · 9:00 AM – 4:00 PM
            </div>
            <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500">
              <span>Self-serve or queued help</span>
              <span className="text-emerald-400 font-bold">Saved ✓</span>
            </div>
          </div>
        </div>
      );

    case 'share':
      return (
        <div className="w-full h-full p-5 flex items-center justify-center">
          <div className="w-full max-w-xs rounded-xl bg-[#0b0d12]/90 border border-fuchsia-400/25 p-4 shadow-xl flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl bg-linear-to-br from-cyan-400 via-fuchsia-400 to-amber-300 p-0.5 shrink-0">
              <div className="w-full h-full rounded-[10px] bg-zinc-950 flex items-center justify-center text-white">
                <QrCode size={32} strokeWidth={1.6} />
              </div>
            </div>
            <div className="min-w-0 flex-1 space-y-2">
              <div className="text-xs font-bold text-white">Branded QR Card</div>
              <div className="flex items-center gap-1.5">
                <span className="w-4 h-4 rounded-full bg-cyan-400 ring-2 ring-white/40" />
                <span className="w-4 h-4 rounded-full bg-fuchsia-400" />
                <span className="w-4 h-4 rounded-full bg-emerald-400" />
                <span className="w-4 h-4 rounded-full bg-amber-400" />
              </div>
              <p className="text-[10px] font-mono text-fuchsia-300">Auto-forwards to .com</p>
            </div>
          </div>
        </div>
      );

    case 'vault':
      return (
        <div className="w-full h-full p-5 flex items-center justify-center">
          <div className="w-full max-w-xs rounded-xl bg-[#0b0d12]/90 border border-amber-400/25 p-4 shadow-xl space-y-3">
            <div className="grid grid-cols-3 gap-2">
              <div className="h-14 rounded-lg bg-linear-to-br from-amber-400/35 to-rose-500/20 border border-amber-400/30" />
              <div className="h-14 rounded-lg bg-linear-to-br from-cyan-400/30 to-emerald-500/20 border border-cyan-400/25" />
              <div className="h-14 rounded-lg border border-dashed border-amber-400/50 bg-amber-400/5 flex flex-col items-center justify-center text-amber-300 gap-1">
                <UploadCloud size={15} />
                <span className="text-[9px] font-mono font-bold">DROP</span>
              </div>
            </div>
            <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400">
              <span>Phone → Active Gallery</span>
              <span className="text-amber-300 font-bold">Auto-sized</span>
            </div>
          </div>
        </div>
      );

    case 'analytics':
    default:
      return (
        <div className="w-full h-full p-5 flex items-center justify-center">
          <div className="w-full max-w-xs rounded-xl bg-[#0b0d12]/90 border border-cyan-400/25 p-4 shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white">Weekly Visitors</span>
              <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-cyan-300">
                <TrendingUp size={13} /> +38%
              </span>
            </div>
            <div className="h-14 flex items-end gap-1.5 pt-2">
              {[35, 52, 44, 68, 60, 84, 100].map((height, idx) => (
                <div
                  key={idx}
                  style={{ height: `${height}%` }}
                  className={`flex-1 rounded-t-sm ${
                    idx === 6
                      ? 'bg-linear-to-t from-cyan-400 to-fuchsia-400'
                      : 'bg-cyan-400/30'
                  }`}
                />
              ))}
            </div>
            <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400">
              <span>Top source: QR + Socials</span>
              <span className="text-cyan-300">Live</span>
            </div>
          </div>
        </div>
      );
  }
}

export default function PortalShowcase() {
  const copy = WEBSITE_COPY.PUBLIC_SITE.HOME.PORTAL_SHOWCASE;
  const [failedVideos, setFailedVideos] = useState<Record<string, boolean>>({});

  return (
    <section className="relative z-20 w-full bg-[#07080a] border-t border-white/8 py-20 md:py-28">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* TIGHT HEADER */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-xl">
            <p className="inline-flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-widest text-fuchsia-400 mb-3">
              <Sparkles size={13} />
              {copy.TAG}
            </p>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.08] mb-3">
              {copy.TITLE}
            </h2>
            <p className="text-base text-zinc-400">{copy.SUBHEAD}</p>
          </div>

          {/* COMPACT INCLUDED STRIP */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-zinc-300">
            <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-500">
              {copy.ALSO_INCLUDED_LABEL}
            </span>
            {copy.ALSO_INCLUDED_ITEMS.map((item: string) => (
              <span key={item} className="inline-flex items-center gap-1.5">
                <Check size={13} className="text-cyan-400 shrink-0" strokeWidth={3} />
                {item}
              </span>
            ))}
          </div>
        </div>

        {/* 4 VISUAL-FIRST CARDS (AUTO-SWAP TO SILENT LOOPING VIDEO ONCE videoSrc IS SET) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {copy.CARDS.map((card) => {
            const theme = CARD_THEMES[card.accent];
            const showVideo =
              Boolean(card.videoSrc && card.videoSrc.trim()) &&
              !failedVideos[card.id];

            return (
              <div
                key={card.id}
                className={`rounded-2xl bg-[#0e1118] border border-white/10 ${theme.border} overflow-hidden flex flex-col transition-all duration-300`}
              >
                {/* VISUAL STAGE */}
                <div className={`relative w-full h-44 border-b border-white/8 bg-linear-to-br ${theme.glow} overflow-hidden`}>
                  {showVideo ? (
                    <video
                      key={card.videoSrc}
                      src={card.videoSrc}
                      autoPlay
                      loop
                      muted
                      playsInline
                      onError={() =>
                        setFailedVideos((prev) => ({ ...prev, [card.id]: true }))
                      }
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    renderMiniWidget(card.id)
                  )}
                </div>

                {/* SHORT, SNAPPY CAPTION */}
                <div className="p-5 flex-1 flex flex-col">
                  <p className={`text-[10px] font-mono font-bold uppercase tracking-widest mb-1.5 ${theme.eyebrow}`}>
                    {card.eyebrow}
                  </p>
                  <h3 className="text-base font-bold text-white tracking-tight mb-1.5">
                    {card.title}
                  </h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    {card.oneLiner}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}