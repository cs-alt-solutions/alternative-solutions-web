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

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.06] text-white mb-6">
            {copy.TITLE_1}{' '}
            <span className="text-transparent bg-clip-text bg-linear-to-r from-cyan-400 via-fuchsia-400 to-emerald-300">
              {copy.TITLE_2}
            </span>
          </h1>

          <p className="text-base sm:text-lg text-zinc-300 leading-relaxed max-w-2xl">
            {copy.INTRO}
          </p>
        </div>

        <div className="lg:col-span-5 flex items-center justify-center">
          <div className="relative w-full max-w-sm flex items-center justify-center">
            <div className="absolute inset-8 rounded-full bg-linear-to-tr from-cyan-500/18 via-fuchsia-500/15 to-transparent blur-3xl pointer-events-none" />
            <img
              src={copy.MASCOT_IMAGE}
              alt={copy.MASCOT_ALT}
              className="relative z-10 w-full h-auto max-h-88 object-contain drop-shadow-[0_0_28px_rgba(34,211,238,0.28)] select-none"
            />
          </div>
        </div>
      </div>
    </section>
  );
}