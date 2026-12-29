/* src/components/founder/FounderStory.tsx */
import React from 'react';
import { WEBSITE_COPY } from '@/utils/glossary';

const EYEBROW_COLORS = {
  cyan: 'text-cyan-400',
  fuchsia: 'text-fuchsia-400',
  emerald: 'text-emerald-400',
} as const;

export default function FounderStory() {
  const copy = WEBSITE_COPY.FOUNDER.ABOUT;

  return (
    <section className="bg-[#0d1017] py-16 md:py-24 border-b border-white/8">
      <div className="max-w-5xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
        
        <div className="lg:col-span-8 space-y-12">
          {copy.PILLARS.map((pillar) => (
            <article key={pillar.id} className="space-y-4">
              <div className="space-y-2">
                <p
                  className={`text-xs font-mono font-semibold uppercase tracking-widest ${EYEBROW_COLORS[pillar.accent]}`}
                >
                  {pillar.eyebrow}
                </p>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                  {pillar.title}
                </h2>
              </div>

              <div className="space-y-4">
                {pillar.paragraphs.map((paragraph, idx) => (
                  <p key={idx} className="text-base text-zinc-300 leading-relaxed">
                    {paragraph}
                  </p>
                ))}
              </div>
            </article>
          ))}
        </div>

        <aside className="lg:col-span-4 lg:sticky lg:top-28 rounded-2xl bg-[#07080a] border border-white/10 p-6 sm:p-7">
          <p className="text-[11px] font-mono font-bold uppercase tracking-widest text-cyan-400 mb-6">
            {copy.SNAPSHOT.EYEBROW}
          </p>
          <dl className="divide-y divide-white/10">
            {copy.SNAPSHOT.ITEMS.map((item) => (
              <div key={item.label} className="py-3.5 first:pt-0 last:pb-0">
                <dt className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 mb-1">
                  {item.label}
                </dt>
                <dd className="text-sm font-semibold text-zinc-100">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </aside>

      </div>
    </section>
  );
}