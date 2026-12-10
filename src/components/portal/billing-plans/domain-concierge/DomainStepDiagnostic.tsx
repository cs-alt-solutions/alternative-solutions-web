/* src/components/portal/billing-plans/domain-concierge/DomainStepDiagnostic.tsx */
'use client';

import React from 'react';
import { X } from 'lucide-react';
import type { DiagnosticState } from './types';

interface DomainStepDiagnosticProps {
  onSelect: (state: DiagnosticState) => void;
  onReset: () => void;
}

const DIAGNOSTIC_OPTIONS: Array<{
  id: Exclude<DiagnosticState, null>;
  title: string;
  desc: string;
}> = [
  {
    id: 'builder',
    title: 'It loads my old website',
    desc: 'e.g., Wix, Squarespace, Weebly, GoDaddy, or WordPress.',
  },
  {
    id: 'parked',
    title: 'It shows a blank "Parked" page',
    desc: 'Sitting at Namecheap, Porkbun, Cloudflare, or GoDaddy.',
  },
  {
    id: 'social',
    title: 'I just use social media right now',
    desc: "I don't have a dedicated .com address yet.",
  },
  {
    id: 'unknown',
    title: 'I honestly have no idea',
    desc: "Someone else set it up and I'm not sure where it lives.",
  },
];

export default function DomainStepDiagnostic({ onSelect, onReset }: DomainStepDiagnosticProps) {
  return (
    <div className="animate-in fade-in slide-in-from-right-4 space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-black uppercase tracking-wide text-white mb-1">
            Where Does It Live?
          </h3>
          <p className="text-xs text-zinc-400 leading-relaxed">
            What happens right now when you type your domain into a browser?
          </p>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="p-2 text-zinc-500 hover:text-white transition-colors cursor-pointer shrink-0"
          title="Start Over"
        >
          <X size={16} />
        </button>
      </div>

      <div className="flex flex-col gap-2.5">
        {DIAGNOSTIC_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => onSelect(opt.id)}
            className="p-4 bg-zinc-900 border border-zinc-800 hover:border-cyan-500 hover:bg-zinc-800 rounded-xl text-left transition-all group cursor-pointer"
          >
            <h4 className="text-sm font-bold text-white group-hover:text-cyan-400 transition-colors">
              {opt.title}
            </h4>
            <p className="text-xs text-zinc-500 mt-0.5">{opt.desc}</p>
          </button>
        ))}
      </div>
    </div>
  );
}