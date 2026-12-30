/* src/components/founder/FounderCloser.tsx */
import React from 'react';
import Link from 'next/link';
import { WEBSITE_COPY } from '@/utils/glossary';
import { ArrowRight, Wrench } from 'lucide-react';

export default function FounderCloser() {
  const { CLOSER } = WEBSITE_COPY.FOUNDER.ABOUT;

  return (
    <section className="bg-[#0d1017] py-16 md:py-20">
      <div className="max-w-5xl mx-auto px-6 flex flex-col md:flex-row md:items-center justify-between gap-8">
        <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white max-w-xl leading-snug">
          {CLOSER.TITLE}
        </h2>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 shrink-0">
          <Link
            href={CLOSER.PRIMARY_LINK}
            className="group inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl text-sm font-bold bg-linear-to-r from-cyan-400 via-teal-300 to-emerald-300 text-zinc-950 shadow-[0_0_24px_rgba(34,211,238,0.25)] hover:shadow-[0_0_36px_rgba(34,211,238,0.45)] transition-all duration-300"
          >
            {CLOSER.PRIMARY_CTA}
            <ArrowRight size={15} className="group-hover:translate-x-0.5 transition-transform" />
          </Link>

          <Link
            href={CLOSER.SECONDARY_LINK}
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold border border-white/15 text-zinc-200 hover:border-cyan-400/50 hover:text-white transition-colors"
          >
            <Wrench size={15} className="text-cyan-400" />
            {CLOSER.SECONDARY_CTA}
          </Link>
        </div>
      </div>
    </section>
  );
}