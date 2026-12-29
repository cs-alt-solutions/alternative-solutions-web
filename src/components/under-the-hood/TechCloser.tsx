/* src/components/under-the-hood/TechCloser.tsx */
import React from 'react';
import Link from 'next/link';
import { UNDER_THE_HOOD_PAGE } from '@/config/marketing/underTheHood';
import { ArrowRight } from 'lucide-react';

export default function TechCloser() {
  const { CLOSER } = UNDER_THE_HOOD_PAGE;

  return (
    <section className="bg-[#0d1017] py-16 md:py-20">
      <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-2">
            {CLOSER.TITLE}
          </h2>
          <p className="text-sm sm:text-base text-zinc-400">
            {CLOSER.SUBHEAD}
          </p>
        </div>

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
            className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl text-sm font-semibold border border-white/15 text-zinc-200 hover:border-fuchsia-400/50 hover:text-white transition-colors"
          >
            {CLOSER.SECONDARY_CTA}
          </Link>
        </div>
      </div>
    </section>
  );
}