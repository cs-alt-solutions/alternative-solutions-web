/* src/components/home/StorefrontOffer.tsx */
import React from 'react';
import Link from 'next/link';
import { WEBSITE_COPY } from '@/utils/glossary';
import { SubscriptionPlan } from '@/config/plans';
import { Zap, ArrowRight, Handshake } from 'lucide-react';

export default function StorefrontOffer() {
  const offer = WEBSITE_COPY.STOREFRONTS.STOREFRONT_OFFER;

  return (
    <section className="mb-20 scroll-mt-32 relative z-20" id="funding-options">
      <div className="text-center mb-12">
        <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight text-white mb-4">
          {offer.TITLE}
        </h2>
        <p className="text-slate-400 font-light max-w-xl mx-auto text-lg">
          {offer.SUBTITLE}
        </p>
      </div>

      <div className="max-w-4xl mx-auto">
        <div className="bg-[#09090b] border border-cyan-500/35 hover:border-cyan-400/60 rounded-3xl p-8 md:p-10 shadow-[0_20px_60px_rgba(0,0,0,0.85),0_0_50px_rgba(34,211,238,0.1)] transition-all duration-500 relative flex flex-col h-full group overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-linear-to-r from-transparent via-cyan-400 to-transparent opacity-60" />

          {/* TAG & HEADLINE */}
          <div className="flex flex-col text-center mb-8">
            <div className="inline-flex justify-center mb-4">
              <span className="px-3 py-1 bg-cyan-500/10 border border-cyan-500/30 rounded-full text-[10px] font-mono text-cyan-400 uppercase tracking-widest">
                {offer.TAG}
              </span>
            </div>
            <h3 className="text-3xl md:text-4xl font-black uppercase tracking-tighter mb-4 text-white">
              {offer.OFFER_TITLE}
            </h3>
            <p className="text-sm md:text-base text-slate-300 font-light max-w-2xl mx-auto leading-relaxed">
              {offer.DESC}
            </p>
          </div>

          {/* BARTER CALLOUT STRIP */}
          <div className="mb-8 p-4 md:p-5 rounded-2xl bg-[#121017] border border-fuchsia-500/30 flex flex-col sm:flex-row items-start sm:items-center gap-4 text-left">
            <div className="w-10 h-10 rounded-xl bg-fuchsia-500/15 border border-fuchsia-500/35 flex items-center justify-center text-fuchsia-400 shrink-0">
              <Handshake size={20} />
            </div>
            <div>
              <p className="text-[10px] font-mono font-bold text-fuchsia-400 uppercase tracking-widest mb-1">
                {offer.BARTER_NOTE_LABEL}
              </p>
              <p className="text-xs md:text-sm text-slate-200 font-light leading-relaxed">
                {offer.BARTER_NOTE_BODY}
              </p>
            </div>
          </div>

          {/* THE MONTHLY TIERS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
            {offer.TIERS.map((tier: SubscriptionPlan) => (
              <div
                key={tier.id}
                className="bg-[#111216] border border-zinc-800 hover:border-cyan-400/40 rounded-2xl p-6 md:p-8 flex flex-col text-left transition-colors duration-300"
              >
                <div className="flex items-baseline gap-1 mb-2">
                  <span className="text-transparent bg-clip-text bg-linear-to-r from-cyan-400 to-teal-400 font-black text-3xl">
                    {tier.price}
                  </span>
                  {tier.period && (
                    <span className="text-xs font-mono text-slate-400 uppercase tracking-widest">
                      {tier.period}
                    </span>
                  )}
                </div>

                <div className="text-sm font-bold text-white uppercase tracking-wider mb-3">
                  {tier.name}
                </div>
                <p className="text-xs text-slate-400 font-light leading-relaxed mb-6 pb-4 border-b border-zinc-800">
                  {tier.description}
                </p>

                <ul className="space-y-4 flex-1">
                  {tier.features.map((feature: string, fIdx: number) => (
                    <li key={fIdx} className="text-sm text-slate-200 flex items-start gap-3 font-light leading-snug">
                      <Zap size={16} className="text-cyan-400 shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* ACTION BUTTON */}
          <div className="mt-auto max-w-md mx-auto w-full">
            <Link
              href={offer.LINK}
              className="flex items-center justify-center gap-3 w-full py-5 text-sm font-black font-mono uppercase tracking-widest rounded-xl bg-linear-to-r from-cyan-400 to-teal-400 text-black shadow-[0_0_20px_rgba(34,211,238,0.3)] hover:shadow-[0_0_40px_rgba(34,211,238,0.6)] hover:scale-[1.02] transition-all duration-300"
            >
              {offer.BTN_TEXT}
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform shrink-0" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}