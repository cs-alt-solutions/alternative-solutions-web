/* src/components/home/StorefrontOffer.tsx */
import React from 'react';
import Link from 'next/link';
import { WEBSITE_COPY, SUBSCRIPTION_PLANS } from '@/utils/glossary';
import type { SubscriptionPlan } from '@/config/plans';
import { Check, ArrowRight, ShieldCheck, Lock, Sparkles, Wrench, Compass } from 'lucide-react';

function getPerkIcon(id: string) {
  switch (id) {
    case 'zero-traps':
      return <ShieldCheck size={18} className="text-emerald-400 shrink-0" />;
    case 'rate-lock':
      return <Lock size={18} className="text-cyan-400 shrink-0" />;
    case 'founding-crew':
    default:
      return <Sparkles size={18} className="text-fuchsia-400 shrink-0" />;
  }
}

export default function StorefrontOffer() {
  const copy = WEBSITE_COPY.PUBLIC_SITE.HOME.PRICING;

  return (
    <section
      className="relative z-20 w-full bg-[#0d1017] border-t border-white/8 py-20 md:py-28 scroll-mt-24"
      id="pricing"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="max-w-2xl mx-auto text-center mb-12">
          <p className="text-xs font-mono font-semibold uppercase tracking-widest text-emerald-400 mb-3">
            {copy.TAG}
          </p>
          <h2 className="text-3xl sm:text-5xl tracking-tight leading-[1.08] mb-3">
            <span className="font-light text-zinc-300">{copy.TITLE_1}</span>{' '}
            <span className="font-bold text-white">{copy.TITLE_2}</span>
          </h2>
          <p className="text-base md:text-lg text-zinc-400">{copy.SUBHEAD}</p>
        </div>

        <div className="relative rounded-3xl bg-[#07080a] border border-white/12 overflow-hidden shadow-[0_28px_80px_rgba(0,0,0,0.7)] mb-12">
          <div className="h-1 w-full bg-linear-to-r from-cyan-400 via-fuchsia-400 to-emerald-400" />

          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-white/10">
            {SUBSCRIPTION_PLANS.map((tier: SubscriptionPlan) => {
              const isHighlighted = Boolean(tier.highlight);

              return (
                <div key={tier.id} className="p-8 sm:p-10 flex flex-col">
                  <div className="flex items-center justify-between gap-3 mb-5">
                    <h3 className="text-xl font-semibold text-white tracking-tight">
                      {tier.name}
                    </h3>
                    {tier.badge && (
                      <span
                        className={`text-[11px] font-mono font-bold uppercase tracking-widest ${
                          isHighlighted ? 'text-cyan-400' : 'text-fuchsia-400'
                        }`}
                      >
                        {tier.badge}
                      </span>
                    )}
                  </div>

                  <div className="flex items-baseline gap-1.5 mb-3">
                    <span
                      className={`text-5xl font-extrabold tracking-tight ${
                        isHighlighted
                          ? 'text-transparent bg-clip-text bg-linear-to-r from-cyan-400 to-emerald-300'
                          : 'text-white'
                      }`}
                    >
                      {tier.price}
                    </span>
                    {tier.period && (
                      <span className="text-sm font-mono text-zinc-400">{tier.period}</span>
                    )}
                  </div>

                  <p className="text-sm text-zinc-400 leading-relaxed mb-7 pb-6 border-b border-white/10">
                    {tier.description}
                  </p>

                  <ul className="space-y-3.5 flex-1">
                    {tier.features.map((feature: string) => (
                      <li
                        key={feature}
                        className="flex items-start gap-3 text-sm text-zinc-200 leading-snug"
                      >
                        <Check
                          size={16}
                          strokeWidth={3}
                          className={`shrink-0 mt-0.5 ${
                            isHighlighted ? 'text-cyan-400' : 'text-fuchsia-400'
                          }`}
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>

          <div className="px-8 sm:px-10 py-7 bg-white/3 border-t border-white/10 flex flex-col items-center text-center gap-3">
            <Link
              href={copy.CTA_LINK}
              className="group inline-flex items-center justify-center gap-2.5 w-full sm:w-auto px-9 py-4 rounded-xl text-sm font-bold bg-linear-to-r from-cyan-400 via-teal-300 to-emerald-300 text-zinc-950 shadow-[0_0_28px_rgba(34,211,238,0.28)] hover:shadow-[0_0_40px_rgba(34,211,238,0.5)] hover:scale-[1.01] transition-all duration-300"
            >
              {copy.CTA_LABEL}
              <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform shrink-0" />
            </Link>
            <p className="text-xs text-zinc-400">{copy.CTA_NOTE}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-0 md:divide-x divide-white/10 pb-10 border-b border-white/10">
          {copy.PERKS.map((perk, idx) => (
            <div
              key={perk.id}
              className={idx === 0 ? 'md:pr-8' : idx === 1 ? 'md:px-8' : 'md:pl-8'}
            >
              <div className="flex items-center gap-2.5 mb-2">
                {getPerkIcon(perk.id)}
                <h4 className="text-base font-semibold text-white">{perk.title}</h4>
              </div>
              <p className="text-sm text-zinc-300 leading-relaxed">{perk.desc}</p>
            </div>
          ))}
        </div>

        <div className="pt-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <Link
            href={copy.WALKTHROUGH.LINK}
            className="group inline-flex flex-wrap items-center gap-2.5 text-sm text-zinc-300 hover:text-white transition-colors"
          >
            <Compass size={17} className="text-emerald-400 shrink-0" />
            <span>{copy.WALKTHROUGH.PROMPT}</span>
            <span className="inline-flex items-center gap-1 font-bold text-emerald-400 group-hover:translate-x-0.5 transition-transform">
              {copy.WALKTHROUGH.CTA}
              <ArrowRight size={14} />
            </span>
          </Link>

          <Link
            href={copy.TECH_FRIEND.LINK}
            className="group inline-flex flex-wrap items-center gap-2.5 text-sm text-zinc-300 hover:text-white transition-colors"
          >
            <Wrench size={17} className="text-cyan-400 shrink-0" />
            <span>{copy.TECH_FRIEND.PROMPT}</span>
            <span className="inline-flex items-center gap-1 font-bold text-cyan-400 group-hover:translate-x-0.5 transition-transform">
              {copy.TECH_FRIEND.CTA}
              <ArrowRight size={14} />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}