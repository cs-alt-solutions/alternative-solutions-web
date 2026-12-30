/* eslint-disable @next/next/no-img-element */
/* src/components/under-the-hood/TechHero.tsx */
import React from 'react';
import { UNDER_THE_HOOD_PAGE } from '@/config/marketing/underTheHood';

export default function TechHero() {
  const copy = UNDER_THE_HOOD_PAGE;

  return (
    <section className="relative pt-28 md:pt-34 pb-16 md:pb-24 border-b border-white/8 overflow-hidden">
      <div className="absolute -top-24 right-0 w-136 h-136 bg-linear-to-br from-cyan-500/12 via-fuchsia-500/10 to-emerald-500/8 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-6xl mx-auto px-6 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <div className="lg:col-span-7">
          <p className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-cyan-400 tracking-wide mb-5">
            <span className="w-2 h-2 rounded-full bg-linear-to-r from-cyan-400 to-fuchsia-400 animate-pulse" />
            {copy.EYEBROW}
          </p>

          <h1 className="text-4xl sm:text-5xl md:text-6xl tracking-tight leading-[1.08] mb-6">
            <span className="font-light text-zinc-200">{copy.TITLE_1}</span>{' '}
            <span className="font-extrabold text-transparent bg-clip-text bg-linear-to-r from-cyan-400 via-fuchsia-400 to-emerald-300 animate-text-gradient">
              {copy.TITLE_2}
            </span>
          </h1>

          <p className="text-base sm:text-lg text-zinc-300 leading-relaxed max-w-2xl">
            {copy.INTRO}
          </p>
        </div>

        {/* SKELETON CHAMELEON WITH FEATHERED RIGHT EDGE + ORGANIC PARTICLE BLEED */}
        <div className="lg:col-span-5 flex items-center justify-center">
          <div className="relative w-full max-w-sm flex items-center justify-center">
            {/* Soft ambient glow behind the mascot */}
            <div className="absolute inset-6 rounded-full bg-linear-to-tr from-cyan-500/18 via-fuchsia-500/15 to-emerald-500/10 blur-3xl pointer-events-none" />

            {/* Feathered image wrapper (dissolves the hard right crop seamlessly) */}
            <div className="relative z-10 w-full mask-feather-right">
              <img
                src={copy.MASCOT_IMAGE}
                alt={copy.MASCOT_ALT}
                className="w-full h-auto max-h-88 object-contain drop-shadow-[0_0_28px_rgba(34,211,238,0.28)] select-none"
              />
            </div>

            {/* Subtle drifting neon particles + micro-streaks continuing off the right edge */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-y-4 right-0 w-16 z-20">
              <span className="absolute top-[22%] right-5 w-1.5 h-1.5 rounded-full bg-cyan-400/80 shadow-[0_0_10px_rgba(34,211,238,0.9)] animate-tile-float" />
              <span className="absolute top-[36%] right-1 w-4 h-px bg-linear-to-r from-cyan-400/70 to-transparent animate-pulse" />
              <span className="absolute top-[48%] right-3 w-1 h-1 rounded-full bg-fuchsia-400/80 shadow-[0_0_8px_rgba(232,121,249,0.9)] animate-pulse" />
              <span className="absolute top-[60%] right-6 w-5 h-px bg-linear-to-r from-fuchsia-400/60 to-transparent animate-tile-float" />
              <span className="absolute top-[72%] right-2 w-1.5 h-1.5 rounded-full bg-emerald-300/75 shadow-[0_0_10px_rgba(52,211,153,0.85)] animate-tile-float" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}