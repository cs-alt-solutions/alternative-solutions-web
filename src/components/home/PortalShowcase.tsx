/* src/components/home/PortalShowcase.tsx */
'use client';

import React, { useEffect, useState } from 'react';
import { WEBSITE_COPY } from '@/utils/glossary';
import type { PortalToolId } from '@/config/marketing/home';
import { Check, QrCode, UploadCloud, Sparkles, TrendingUp } from 'lucide-react';

const CARD_THEMES = {
  emerald: {
    border: 'hover:border-emerald-400/50',
    activeBorder: 'border-emerald-400/50 shadow-[0_0_28px_rgba(52,211,153,0.14)]',
    topBar: 'from-emerald-400/80 via-emerald-400/30 to-transparent',
    eyebrow: 'text-emerald-400',
    glow: 'from-emerald-500/15 via-emerald-500/5 to-transparent',
  },
  fuchsia: {
    border: 'hover:border-fuchsia-400/50',
    activeBorder: 'border-fuchsia-400/50 shadow-[0_0_28px_rgba(232,121,249,0.14)]',
    topBar: 'from-fuchsia-400/80 via-fuchsia-400/30 to-transparent',
    eyebrow: 'text-fuchsia-400',
    glow: 'from-fuchsia-500/15 via-fuchsia-500/5 to-transparent',
  },
  amber: {
    border: 'hover:border-amber-400/50',
    activeBorder: 'border-amber-400/50 shadow-[0_0_28px_rgba(251,191,36,0.14)]',
    topBar: 'from-amber-400/80 via-amber-400/30 to-transparent',
    eyebrow: 'text-amber-400',
    glow: 'from-amber-500/15 via-amber-500/5 to-transparent',
  },
  cyan: {
    border: 'hover:border-cyan-400/50',
    activeBorder: 'border-cyan-400/50 shadow-[0_0_28px_rgba(34,211,238,0.14)]',
    topBar: 'from-cyan-400/80 via-cyan-400/30 to-transparent',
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

            <div className="relative overflow-hidden rounded-lg bg-white/5 border border-emerald-400/25 px-3 py-2 text-xs text-white font-medium flex items-center">
              <span className="relative z-10">Sat–Sun · 9:00 AM – 4:00 PM</span>
              <span className="relative z-10 ml-0.5 inline-block w-0.5 h-3.5 bg-emerald-400 animate-caret-blink" />
              <div className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-linear-to-r from-transparent via-emerald-400/18 to-transparent animate-sync-sweep" />
            </div>

            <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500">
              <span>Self-serve or queued help</span>
              <span className="text-emerald-400 font-bold animate-pulse">Saved ✓</span>
            </div>
          </div>
        </div>
      );

    case 'share':
      return (
        <div className="w-full h-full p-5 flex items-center justify-center">
          <div className="w-full max-w-xs rounded-xl bg-[#0b0d12]/90 border border-fuchsia-400/25 p-4 shadow-xl flex items-center gap-4">
            <div className="relative w-16 h-16 rounded-xl bg-linear-to-br from-cyan-400 via-fuchsia-400 to-amber-300 p-0.5 shrink-0">
              <div className="relative w-full h-full rounded-[10px] bg-zinc-950 flex items-center justify-center text-white overflow-hidden">
                <QrCode size={32} strokeWidth={1.6} />
                <div className="pointer-events-none absolute inset-x-1.5 top-0 h-0.5 rounded-full bg-linear-to-r from-cyan-400 via-fuchsia-400 to-cyan-400 shadow-[0_0_8px_rgba(232,121,249,0.9)] animate-qr-scan" />
              </div>
            </div>

            <div className="min-w-0 flex-1 space-y-2">
              <div className="text-xs font-semibold text-white">Branded QR Card</div>
              <div className="flex items-center gap-2">
                {[
                  { color: 'bg-cyan-400', delay: '0s' },
                  { color: 'bg-fuchsia-400', delay: '1.1s' },
                  { color: 'bg-emerald-400', delay: '2.2s' },
                  { color: 'bg-amber-400', delay: '3.3s' },
                ].map((dot, idx) => (
                  <span
                    key={idx}
                    style={{ animationDelay: dot.delay }}
                    className={`w-4 h-4 rounded-full ${dot.color} animate-swatch-pop`}
                  />
                ))}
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
              <div
                style={{ animationDelay: '0s' }}
                className="h-14 rounded-lg bg-linear-to-br from-amber-400/35 to-rose-500/20 border border-amber-400/30 animate-tile-float"
              />
              <div
                style={{ animationDelay: '0.7s' }}
                className="h-14 rounded-lg bg-linear-to-br from-cyan-400/30 to-emerald-500/20 border border-cyan-400/25 animate-tile-float"
              />
              <div className="h-14 rounded-lg border border-dashed border-amber-400/55 bg-amber-400/5 flex flex-col items-center justify-center text-amber-300 gap-1">
                <UploadCloud
                  size={15}
                  style={{ animationDelay: '1.4s' }}
                  className="animate-tile-float"
                />
                <span className="text-[9px] font-mono font-bold">DROP</span>
              </div>
            </div>
            <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400">
              <span>Phone → Active Gallery</span>
              <span className="text-amber-300 font-bold animate-pulse">Auto-sized</span>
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
              <span className="text-xs font-semibold text-white">Weekly Visitors</span>
              <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-cyan-300">
                <TrendingUp size={13} /> +38%
              </span>
            </div>
            <div className="h-14 flex items-end gap-1.5 pt-2">
              {[38, 54, 46, 70, 62, 86, 100].map((height, idx) => (
                <div
                  key={idx}
                  style={{
                    height: `${height}%`,
                    animationDelay: `${idx * 0.22}s`,
                  }}
                  className={`flex-1 rounded-t-sm origin-bottom animate-bar-breathe ${
                    idx === 6
                      ? 'bg-linear-to-t from-cyan-400 to-fuchsia-400'
                      : 'bg-cyan-400/35'
                  }`}
                />
              ))}
            </div>
            <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400">
              <span>Top source: QR + Socials</span>
              <span className="inline-flex items-center gap-1.5 text-cyan-300">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                Live
              </span>
            </div>
          </div>
        </div>
      );
  }
}

export default function PortalShowcase() {
  const copy = WEBSITE_COPY.PUBLIC_SITE.HOME.PORTAL_SHOWCASE;
  const [failedVideos, setFailedVideos] = useState<Record<string, boolean>>({});
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Calm spotlight glide across the 4 cards (pauses and locks on hover)
  useEffect(() => {
    if (copy.CARDS.length <= 1 || isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % copy.CARDS.length);
    }, 3800);
    return () => clearInterval(timer);
  }, [copy.CARDS.length, isPaused]);

  return (
    <section className="relative z-20 w-full bg-[#07080a] border-t border-white/8 py-20 md:py-28">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* SPLIT RIGHT-WEIGHTED EDITORIAL HEADER (BREAKS UP LEFT-STACKED RHYTHM) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end mb-14">
          {/* LEFT: SUBHEAD + INCLUDED CHECKLIST */}
          <div className="lg:col-span-5 order-2 lg:order-1 space-y-5">
            <p className="text-base text-zinc-400 leading-relaxed">
              {copy.SUBHEAD}
            </p>

            <div className="pt-4 border-t border-white/8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-zinc-300">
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

          {/* RIGHT: TWO-WEIGHT HEADLINE (RIGHT-ALIGNED ON DESKTOP) */}
          <div className="lg:col-span-7 order-1 lg:order-2 lg:text-right">
            <p className="inline-flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-widest text-fuchsia-400 mb-3">
              <Sparkles size={13} />
              {copy.TAG}
            </p>
            <h2 className="text-3xl sm:text-5xl tracking-tight leading-[1.08]">
              <span className="block font-light text-zinc-300">
                {copy.TITLE_1}
              </span>
              <span className="block font-bold text-white mt-1">
                {copy.TITLE_2}
              </span>
            </h2>
          </div>
        </div>

        {/* 4 VISUAL-FIRST CARDS (AUTO-SWAP TO SILENT LOOPING VIDEO ONCE videoSrc IS SET) */}
        <div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5"
          onMouseLeave={() => setIsPaused(false)}
        >
          {copy.CARDS.map((card, idx) => {
            const theme = CARD_THEMES[card.accent];
            const isSpotlight = idx === activeIndex;
            const showVideo =
              Boolean(card.videoSrc && card.videoSrc.trim()) &&
              !failedVideos[card.id];

            return (
              <div
                key={card.id}
                onMouseEnter={() => {
                  setIsPaused(true);
                  setActiveIndex(idx);
                }}
                className={`relative rounded-2xl bg-[#0e1118] border overflow-hidden flex flex-col transition-all duration-500 ${
                  isSpotlight
                    ? `${theme.activeBorder} -translate-y-0.5`
                    : `border-white/10 ${theme.border}`
                }`}
              >
                {/* SUBTLE ACTIVE TOP HAIRLINE */}
                <div
                  className={`absolute top-0 inset-x-0 h-0.5 bg-linear-to-r ${theme.topBar} transition-opacity duration-500 z-20 ${
                    isSpotlight ? 'opacity-100' : 'opacity-0'
                  }`}
                />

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
                  <h3 className="text-base font-semibold text-white tracking-tight mb-1.5">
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