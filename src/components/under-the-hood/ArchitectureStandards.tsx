/* src/components/under-the-hood/ArchitectureStandards.tsx */
import React from 'react';
import { UNDER_THE_HOOD_PAGE } from '@/config/marketing/underTheHood';
import { Check } from 'lucide-react';

export default function ArchitectureStandards() {
  const copy = UNDER_THE_HOOD_PAGE;

  return (
    <section className="bg-[#07080a] py-16 md:py-24 border-b border-white/8">
      <div className="max-w-6xl mx-auto px-6">
        <p className="text-xs font-mono font-semibold uppercase tracking-widest text-fuchsia-400 mb-10">
          {copy.STANDARDS_LABEL}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
          {copy.STANDARDS.map((std, idx) => (
            <div key={std.title} className="pt-5 border-t border-white/10">
              <div className="flex items-center justify-between gap-3 mb-2.5">
                <div className="flex items-center gap-2.5">
                  <Check size={16} strokeWidth={3} className="text-cyan-400 shrink-0" />
                  <h3 className="text-lg font-semibold text-white tracking-tight">
                    {std.title}
                  </h3>
                </div>
                <span className="text-[11px] font-mono text-zinc-600 shrink-0">
                  0{idx + 1}
                </span>
              </div>
              <p className="text-sm text-zinc-400 leading-relaxed pl-6.5">
                {std.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}