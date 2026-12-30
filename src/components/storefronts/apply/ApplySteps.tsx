/* src/components/storefronts/apply/ApplySteps.tsx */
import React from 'react';
import Link from 'next/link';
import { APPLY_PAGE } from '@/config/marketing/apply';
import { ArrowRight, Wrench } from 'lucide-react';

export default function ApplySteps() {
  return (
    <section className="bg-[#0d1017] py-12 md:py-20 border-b border-white/8">
      <div className="max-w-5xl mx-auto px-6">
        <p className="text-xs font-mono font-semibold uppercase tracking-widest text-emerald-400 mb-7 md:mb-10">
          {APPLY_PAGE.STEPS_LABEL}
        </p>

        {/* Compact mobile rows → 4-column desktop strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {APPLY_PAGE.STEPS.map((step) => (
            <div
              key={step.num}
              className="pt-4 border-t border-white/12 flex items-start gap-3.5 lg:flex-col lg:gap-0"
            >
              <span className="text-xs font-mono font-bold text-cyan-400 mt-0.5 lg:mt-0 lg:mb-2 shrink-0">
                {step.num}
              </span>
              <div className="min-w-0">
                <h2 className="text-base font-semibold text-white tracking-tight mb-1.5">
                  {step.title}
                </h2>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  {step.desc}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 md:mt-12 pt-7 border-t border-white/10 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-7">
            <p className="text-[11px] font-mono uppercase tracking-widest text-fuchsia-400 mb-1.5">
              {APPLY_PAGE.HUMAN_NOTE.EYEBROW}
            </p>
            <p className="text-sm text-zinc-300 leading-relaxed">
              <span className="text-white font-semibold">{APPLY_PAGE.HUMAN_NOTE.TITLE}</span>{' '}
              {APPLY_PAGE.HUMAN_NOTE.BODY}
            </p>
          </div>

          <div className="lg:col-span-5 lg:text-right">
            <Link
              href={APPLY_PAGE.HUMAN_NOTE.TECH_LINK}
              className="group inline-flex flex-wrap items-center gap-2 text-sm text-zinc-300 hover:text-white transition-colors"
            >
              <Wrench size={16} className="text-cyan-400 shrink-0" />
              <span>{APPLY_PAGE.HUMAN_NOTE.TECH_PROMPT}</span>
              <span className="inline-flex items-center gap-1 font-bold text-cyan-400 group-hover:translate-x-0.5 transition-transform">
                {APPLY_PAGE.HUMAN_NOTE.TECH_CTA}
                <ArrowRight size={14} />
              </span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
