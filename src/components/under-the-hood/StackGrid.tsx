/* src/components/under-the-hood/StackGrid.tsx */
import React from 'react';
import { UNDER_THE_HOOD_PAGE } from '@/config/marketing/underTheHood';
import { Layers, Globe, Database, CreditCard } from 'lucide-react';

function renderStackIcon(id: string) {
  switch (id) {
    case 'nextjs':
      return <Layers size={20} />;
    case 'vercel':
      return <Globe size={20} />;
    case 'supabase':
      return <Database size={20} />;
    case 'stripe':
    default:
      return <CreditCard size={20} />;
  }
}

const ACCENT_THEMES = {
  cyan: {
    icon: 'text-cyan-400 border-cyan-400/30 bg-cyan-500/10',
    border: 'hover:border-cyan-400/35',
    topBar: 'from-cyan-400/75 to-cyan-400/10',
  },
  emerald: {
    icon: 'text-emerald-400 border-emerald-400/30 bg-emerald-500/10',
    border: 'hover:border-emerald-400/35',
    topBar: 'from-emerald-400/75 to-emerald-400/10',
  },
  fuchsia: {
    icon: 'text-fuchsia-400 border-fuchsia-400/30 bg-fuchsia-500/10',
    border: 'hover:border-fuchsia-400/35',
    topBar: 'from-fuchsia-400/75 to-fuchsia-400/10',
  },
  amber: {
    icon: 'text-amber-400 border-amber-400/30 bg-amber-500/10',
    border: 'hover:border-amber-400/35',
    topBar: 'from-amber-400/75 to-amber-400/10',
  },
} as const;

export default function StackGrid() {
  const copy = UNDER_THE_HOOD_PAGE;

  return (
    <section className="bg-[#0d1017] py-16 md:py-24 border-b border-white/8">
      <div className="max-w-6xl mx-auto px-6">
        <p className="text-xs font-mono font-semibold uppercase tracking-widest text-emerald-400 mb-10">
          {copy.STACK_LABEL}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {copy.STACK.map((item) => {
            const theme = ACCENT_THEMES[item.accent];

            return (
              <div
                key={item.id}
                className={`relative rounded-2xl bg-[#07080a] border border-white/10 ${theme.border} overflow-hidden p-7 flex flex-col transition-colors duration-300`}
              >
                <div className={`absolute top-0 inset-x-0 h-0.5 bg-linear-to-r ${theme.topBar}`} />

                <div className="flex items-center justify-between gap-3 mb-5">
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${theme.icon}`}
                    >
                      {renderStackIcon(item.id)}
                    </span>
                    <h2 className="text-xl font-semibold text-white tracking-tight">
                      {item.name}
                    </h2>
                  </div>

                  <span className="text-[11px] font-mono uppercase tracking-widest text-zinc-500">
                    {item.role}
                  </span>
                </div>

                <p className="text-sm text-zinc-300 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}