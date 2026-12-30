/* src/components/storefronts/apply/ApplyHero.tsx */
import React from 'react';
import { APPLY_PAGE } from '@/config/marketing/apply';
import { ArrowDown, Check } from 'lucide-react';

export default function ApplyHero() {
  return (
    <section className="relative pt-24 md:pt-34 pb-12 md:pb-16 border-b border-white/8 overflow-hidden">
      <div className="absolute -top-24 right-0 w-lg h-128 bg-linear-to-br from-cyan-500/12 via-fuchsia-500/8 to-emerald-500/8 rounded-full blur-[130px] pointer-events-none" />

      <div className="max-w-5xl mx-auto px-6 relative z-10">
        <p className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-cyan-400 tracking-wide mb-4">
          <span className="w-2 h-2 rounded-full bg-linear-to-r from-cyan-400 to-emerald-400 animate-pulse" />
          {APPLY_PAGE.EYEBROW}
        </p>

        <h1 className="text-4xl sm:text-5xl md:text-6xl tracking-tight leading-[1.08] mb-5 max-w-3xl">
          <span className="font-light text-zinc-200">{APPLY_PAGE.TITLE_1}</span>{' '}
          <span className="font-extrabold text-transparent bg-clip-text bg-linear-to-r from-cyan-400 via-fuchsia-400 to-emerald-300 animate-text-gradient">
            {APPLY_PAGE.TITLE_2}
          </span>
        </h1>

        <p className="text-base sm:text-lg text-zinc-400 leading-relaxed max-w-2xl mb-7">
          {APPLY_PAGE.SUBHEAD}
        </p>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 pb-7 border-b border-white/10">
          {APPLY_PAGE.REASSURANCE.map((item) => (
            <span key={item} className="inline-flex items-center gap-2 text-sm text-zinc-200 font-medium">
              <Check size={15} strokeWidth={3} className="text-emerald-400 shrink-0" />
              {item}
            </span>
          ))}
        </div>

        <div className="mt-7">
          <a
            href="#apply-form"
            className="group inline-flex items-center justify-center w-full sm:w-auto gap-2.5 px-7 py-3.5 rounded-xl text-sm font-bold bg-linear-to-r from-cyan-400 via-teal-300 to-emerald-300 text-zinc-950 shadow-[0_0_24px_rgba(34,211,238,0.25)] hover:shadow-[0_0_36px_rgba(34,211,238,0.45)] transition-all duration-300"
          >
            {APPLY_PAGE.JUMP_CTA}
            <ArrowDown size={16} className="group-hover:translate-y-0.5 transition-transform" />
          </a>
        </div>
      </div>
    </section>
  );
}
