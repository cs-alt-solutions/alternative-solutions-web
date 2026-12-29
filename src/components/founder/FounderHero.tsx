/* src/components/founder/FounderHero.tsx */
import React from 'react';
import { WEBSITE_COPY } from '@/utils/glossary';

export default function FounderHero() {
  const copy = WEBSITE_COPY.FOUNDER.ABOUT;

  return (
    <section className="relative pt-28 md:pt-36 pb-16 md:pb-20 border-b border-white/8 overflow-hidden">
      <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-xl h-128 bg-linear-to-br from-fuchsia-500/12 via-cyan-500/8 to-transparent rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-5xl mx-auto px-6 relative z-10">
        <p className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-fuchsia-400 tracking-wide mb-5">
          <span className="w-2 h-2 rounded-full bg-linear-to-r from-fuchsia-400 to-cyan-400 animate-pulse" />
          {copy.EYEBROW}
        </p>

        <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.06] text-white mb-6 max-w-3xl">
          {copy.TITLE_1}{' '}
          <span className="text-transparent bg-clip-text bg-linear-to-r from-fuchsia-400 via-cyan-400 to-emerald-300">
            {copy.TITLE_2}
          </span>
        </h1>

        <p className="text-base sm:text-xl text-zinc-300 leading-relaxed max-w-3xl font-normal">
          {copy.INTRO}
        </p>
      </div>
    </section>
  );
}