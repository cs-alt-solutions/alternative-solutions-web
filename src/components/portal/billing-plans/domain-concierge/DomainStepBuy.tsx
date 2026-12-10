/* src/components/portal/billing-plans/domain-concierge/DomainStepBuy.tsx */
'use client';

import React from 'react';
import { ExternalLink, X } from 'lucide-react';
import type { DiagnosticState } from './types';

interface DomainStepBuyProps {
  diagnostic: DiagnosticState;
  onContinue: () => void;
  onReset: () => void;
}

export default function DomainStepBuy({ diagnostic, onContinue, onReset }: DomainStepBuyProps) {
  return (
    <div className="animate-in fade-in slide-in-from-right-4 space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-black uppercase tracking-wide text-white mb-1">
            Own Your Name Forever
          </h3>
          <p className="text-xs text-zinc-400 leading-relaxed">
            {diagnostic === 'social'
              ? "Since you're currently operating off social media, the first step is registering your own official web address. "
              : 'Always buy and own your domain under your own account—never let an agency hold your brand hostage. '}
            I recommend <strong className="text-white">Namecheap</strong>,{' '}
            <strong className="text-white">Porkbun</strong>, or{' '}
            <strong className="text-white">Cloudflare</strong>.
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

      <div className="bg-black/40 border border-white/5 p-4 rounded-2xl space-y-3">
        {[
          'Create your own free registrar account.',
          'Search for and purchase your domain (pricing varies by name and extension).',
          'Return here to lock it in—then grant Courtney temporary Authorized User access or paste your DNS records.',
        ].map((stepText, idx) => (
          <div key={idx} className="flex gap-3 items-start">
            <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center text-[10px] font-black shrink-0 border border-cyan-500/30">
              {idx + 1}
            </span>
            <p className="text-xs text-zinc-300 leading-relaxed">{stepText}</p>
          </div>
        ))}
      </div>

      <a
        href="https://www.namecheap.com/myaccount/signup/"
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center gap-2 w-full bg-zinc-900 hover:bg-zinc-800 text-white border border-zinc-700 hover:border-cyan-500 font-bold text-[10px] uppercase tracking-widest px-6 py-3.5 rounded-xl transition-all"
      >
        Create Namecheap Account <ExternalLink size={14} />
      </a>

      <button
        type="button"
        onClick={onContinue}
        className="w-full flex items-center justify-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-zinc-950 font-black text-[10px] uppercase tracking-widest px-6 py-3.5 rounded-xl transition-all cursor-pointer shadow-lg"
      >
        I have my domain — bind it now &rarr;
      </button>
    </div>
  );
}