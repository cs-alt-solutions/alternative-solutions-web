/* src/components/founder/FounderBoundary.tsx */
import React from 'react';
import { WEBSITE_COPY } from '@/utils/glossary';
import { ShieldAlert } from 'lucide-react';

export default function FounderBoundary() {
  const { BOUNDARY } = WEBSITE_COPY.FOUNDER.ABOUT;

  return (
    <section className="bg-[#07080a] py-16 md:py-24 border-b border-white/8">
      <div className="max-w-5xl mx-auto px-6">
        <div className="relative rounded-3xl p-px bg-linear-to-r from-fuchsia-400/45 via-cyan-400/35 to-emerald-400/40">
          <div className="rounded-[23px] bg-[#0e1017] p-8 sm:p-12">
            <div className="flex items-center gap-2.5 text-fuchsia-400 mb-4">
              <ShieldAlert size={18} />
              <span className="text-xs font-mono font-semibold uppercase tracking-widest">
                {BOUNDARY.EYEBROW}
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-4">
              {BOUNDARY.TITLE}
            </h2>

            <blockquote className="text-lg sm:text-2xl font-medium text-zinc-100 leading-relaxed border-l-2 border-fuchsia-400/60 pl-5 mb-4">
              {BOUNDARY.QUOTE}
            </blockquote>

            <p className="text-sm text-zinc-400">{BOUNDARY.NOTE}</p>
          </div>
        </div>
      </div>
    </section>
  );
}