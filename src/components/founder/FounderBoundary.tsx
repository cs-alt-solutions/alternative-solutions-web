/* src/components/founder/FounderBoundary.tsx */
import React from 'react';
import { WEBSITE_COPY } from '@/utils/glossary';
import { HeartHandshake, KeyRound, Sparkles } from 'lucide-react';

const BUBBLE_THEMES = {
  fuchsia: {
    border: 'border-fuchsia-400/25',
    iconBox: 'bg-fuchsia-500/10 border-fuchsia-400/30 text-fuchsia-400',
    topBar: 'from-fuchsia-400/80 to-fuchsia-400/10',
  },
  cyan: {
    border: 'border-cyan-400/25',
    iconBox: 'bg-cyan-500/10 border-cyan-400/30 text-cyan-400',
    topBar: 'from-cyan-400/80 to-cyan-400/10',
  },
  emerald: {
    border: 'border-emerald-400/25',
    iconBox: 'bg-emerald-500/10 border-emerald-400/30 text-emerald-400',
    topBar: 'from-emerald-400/80 to-emerald-400/10',
  },
} as const;

function renderBubbleIcon(id: string) {
  switch (id) {
    case 'good-humans':
      return <HeartHandshake size={20} />;
    case 'zero-hostage':
      return <KeyRound size={20} />;
    case 'human-pace':
    default:
      return <Sparkles size={20} />;
  }
}

export default function FounderBoundary() {
  const { BOUNDARY } = WEBSITE_COPY.FOUNDER.ABOUT;

  return (
    <section className="bg-[#07080a] py-16 md:py-24 border-b border-white/8">
      <div className="max-w-5xl mx-auto px-6">
        
        <div className="max-w-2xl mx-auto text-center mb-12">
          <p className="text-xs font-mono font-semibold uppercase tracking-widest text-fuchsia-400 mb-3">
            {BOUNDARY.EYEBROW}
          </p>
          <h2 className="text-3xl sm:text-4xl tracking-tight mb-3">
            <span className="font-light text-zinc-300">{BOUNDARY.TITLE_1}</span>{' '}
            <span className="font-bold text-white">{BOUNDARY.TITLE_2}</span>
          </h2>
          <p className="text-base text-zinc-400 leading-relaxed">
            {BOUNDARY.SUBHEAD}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {BOUNDARY.BUBBLES.map((bubble) => {
            const theme = BUBBLE_THEMES[bubble.accent];

            return (
              <div
                key={bubble.id}
                className={`relative rounded-2xl bg-[#0e1118] border ${theme.border} overflow-hidden p-7 flex flex-col`}
              >
                <div className={`absolute top-0 inset-x-0 h-0.5 bg-linear-to-r ${theme.topBar}`} />

                <div
                  className={`w-10 h-10 rounded-xl border flex items-center justify-center mb-5 shrink-0 ${theme.iconBox}`}
                >
                  {renderBubbleIcon(bubble.id)}
                </div>

                <h3 className="text-lg font-semibold text-white tracking-tight mb-2.5">
                  {bubble.title}
                </h3>

                <p className="text-sm text-zinc-300 leading-relaxed">
                  {bubble.desc}
                </p>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}