/* src/components/home/FounderTeaser.tsx */
import React from 'react';
import Link from 'next/link';
import { WEBSITE_COPY } from '@/utils/glossary';
import { ArrowRight } from 'lucide-react';

export default function FounderTeaser() {
  const copy = WEBSITE_COPY.PUBLIC_SITE.HOME.FOUNDER_TEASER;

  return (
    <section className="relative z-20 w-full bg-[#07080a] border-t border-white/8 py-20 md:py-28">
      <div className="max-w-5xl mx-auto px-6">
        <div className="relative rounded-3xl p-px bg-linear-to-r from-cyan-400/45 via-fuchsia-400/45 to-emerald-400/45 shadow-[0_24px_80px_rgba(0,0,0,0.75)]">
          <div className="relative rounded-[23px] bg-[#0e1017] p-8 sm:p-12 overflow-hidden">
            {/* Soft multi-color corner wash */}
            <div className="absolute -top-24 -right-24 w-72 h-72 bg-fuchsia-500/12 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              <div className="lg:col-span-5 lg:text-right lg:border-r lg:border-white/10 lg:pr-10">
                <p className="text-xs font-mono font-semibold uppercase tracking-widest text-fuchsia-400 mb-3">
                  {copy.TAG}
                </p>
                <h2 className="text-3xl sm:text-4xl tracking-tight leading-[1.12]">
                  <span className="block font-light text-zinc-300">
                    {copy.TITLE_1}
                  </span>
                  <span className="block font-bold text-white mt-1">
                    {copy.TITLE_2}
                  </span>
                </h2>
              </div>

              <div className="lg:col-span-7">
                <p className="text-base text-zinc-300 leading-relaxed mb-7">
                  {copy.BODY}
                </p>

                <Link
                  href={copy.LINK}
                  className="group inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-white/8 border border-fuchsia-400/40 text-white text-sm font-bold hover:bg-linear-to-r hover:from-fuchsia-400 hover:to-cyan-400 hover:text-zinc-950 hover:border-transparent transition-all duration-300"
                >
                  {copy.CTA}
                  <ArrowRight size={15} className="group-hover:translate-x-0.5 transition-transform shrink-0" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}