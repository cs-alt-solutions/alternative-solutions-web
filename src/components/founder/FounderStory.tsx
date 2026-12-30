/* src/components/founder/FounderStory.tsx */
import React from 'react';
import { WEBSITE_COPY } from '@/utils/glossary';
import { MessageCircle } from 'lucide-react';

const ACCENT_STYLES = {
  cyan: {
    eyebrow: 'text-cyan-400',
    num: 'text-cyan-400/70 border-cyan-400/25 bg-cyan-500/10',
    bar: 'border-cyan-400/50',
  },
  fuchsia: {
    eyebrow: 'text-fuchsia-400',
    num: 'text-fuchsia-400/70 border-fuchsia-400/25 bg-fuchsia-500/10',
    bar: 'border-fuchsia-400/50',
  },
  emerald: {
    eyebrow: 'text-emerald-400',
    num: 'text-emerald-400/70 border-emerald-400/25 bg-emerald-500/10',
    bar: 'border-emerald-400/50',
  },
} as const;

export default function FounderStory() {
  const copy = WEBSITE_COPY.FOUNDER.ABOUT;

  return (
    <section className="bg-[#0d1017] py-16 md:py-24 border-b border-white/8">
      <div className="max-w-5xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
        
        {/* LEFT COLUMN: SCANNABLE CHAPTERS */}
        <div className="lg:col-span-8 space-y-14">
          {copy.PILLARS.map((pillar) => {
            const style = ACCENT_STYLES[pillar.accent];

            return (
              <article
                key={pillar.id}
                className="space-y-5 pb-14 border-b border-white/8 last:pb-0 last:border-b-0"
              >
                {/* CHAPTER HEADER */}
                <div className="flex items-start gap-3.5">
                  <span
                    className={`mt-0.5 inline-flex items-center justify-center w-8 h-8 rounded-lg border text-[11px] font-mono font-bold shrink-0 ${style.num}`}
                  >
                    {pillar.number}
                  </span>
                  <div className="space-y-1.5">
                    <p
                      className={`text-xs font-mono font-semibold uppercase tracking-widest ${style.eyebrow}`}
                    >
                      {pillar.eyebrow}
                    </p>
                    <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
                      {pillar.title}
                    </h2>
                  </div>
                </div>

                {/* PLAYFUL ASIDE CALLOUT */}
                {pillar.asideNote && (
                  <div
                    className={`rounded-xl bg-white/3 border border-white/8 border-l-2 ${style.bar} px-4 py-3.5 flex items-start gap-3`}
                  >
                    <MessageCircle
                      size={16}
                      className={`mt-0.5 shrink-0 ${style.eyebrow}`}
                    />
                    <p className="text-sm text-zinc-300 italic leading-relaxed">
                      {pillar.asideNote}
                    </p>
                  </div>
                )}

                {/* BODY PARAGRAPHS */}
                <div className="space-y-4">
                  {pillar.paragraphs.map((paragraph, idx) => (
                    <p key={idx} className="text-base text-zinc-300 leading-relaxed">
                      {paragraph}
                    </p>
                  ))}
                </div>

                {/* 3-STEP HORIZONTAL MINI-STRIP */}
                {pillar.steps && pillar.steps.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                    {pillar.steps.map((step, idx) => (
                      <div
                        key={step.label}
                        className="rounded-xl bg-[#07080a] border border-white/10 p-4 space-y-1.5"
                      >
                        <p className="text-[10px] font-mono uppercase tracking-widest text-fuchsia-400">
                          0{idx + 1} · {step.label}
                        </p>
                        <p className="text-xs text-zinc-300 leading-relaxed">
                          {step.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {/* HIGHLIGHT STAT BEAT */}
                {pillar.statHighlight && (
                  <div className="rounded-2xl bg-linear-to-r from-fuchsia-500/10 via-cyan-500/8 to-transparent border border-white/10 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4">
                    <span className="text-4xl sm:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-linear-to-r from-fuchsia-400 via-cyan-400 to-emerald-300 shrink-0">
                      {pillar.statHighlight.value}
                    </span>
                    <p className="text-sm sm:text-base text-zinc-200 leading-relaxed font-medium">
                      {pillar.statHighlight.text}
                    </p>
                  </div>
                )}

                {/* ANTI-CORPORATE CHIPS */}
                {pillar.chips && pillar.chips.length > 0 && (
                  <div className="flex flex-wrap gap-2.5 pt-1">
                    {pillar.chips.map((chip) => (
                      <span
                        key={chip}
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#07080a] border border-emerald-400/25 text-xs font-mono text-emerald-300"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        {chip}
                      </span>
                    ))}
                  </div>
                )}

                {/* CLOSING BEAT */}
                {pillar.closingLine && (
                  <p className="text-base text-zinc-300 leading-relaxed">
                    {pillar.closingLine}
                  </p>
                )}
              </article>
            );
          })}
        </div>

        {/* RIGHT COLUMN: STICKY SNAPSHOT CARD */}
        <aside className="lg:col-span-4 lg:sticky lg:top-28 rounded-2xl bg-[#07080a] border border-white/10 overflow-hidden">
          <div className="h-1 w-full bg-linear-to-r from-fuchsia-400 via-cyan-400 to-emerald-400" />
          <div className="p-6 sm:p-7">
            <div className="flex items-center justify-between gap-2 mb-6">
              <p className="text-[11px] font-mono font-bold uppercase tracking-widest text-cyan-400">
                {copy.SNAPSHOT.EYEBROW}
              </p>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-mono text-zinc-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                {copy.SNAPSHOT.STATUS}
              </span>
            </div>

            <dl className="divide-y divide-white/10">
              {copy.SNAPSHOT.ITEMS.map((item) => (
                <div key={item.label} className="py-3.5 first:pt-0 last:pb-0">
                  <dt className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 mb-1">
                    {item.label}
                  </dt>
                  <dd className="text-sm font-medium text-zinc-100">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </aside>

      </div>
    </section>
  );
}