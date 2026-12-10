/* src/components/portal/billing-plans/domain-concierge/DomainStepConfig.tsx */
'use client';

import React from 'react';
import Link from 'next/link';
import { CheckCircle2, ExternalLink, Loader2, MessageSquare, Unlink } from 'lucide-react';
import type { DiagnosticState } from './types';

interface DomainStepConfigProps {
  domain: string;
  diagnostic: DiagnosticState;
  isRemoving: boolean;
  supportDomainUrl: string;
  onRemove: () => void;
}

export default function DomainStepConfig({
  domain,
  diagnostic,
  isRemoving,
  supportDomainUrl,
  onRemove,
}: DomainStepConfigProps) {
  return (
    <div className="animate-in fade-in zoom-in-95 space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="p-2 bg-cyan-500/10 rounded-lg text-cyan-400 border border-cyan-500/20 shrink-0">
            <CheckCircle2 size={18} />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-white uppercase tracking-widest">Domain Bound</h3>
            <a
              href={`https://${domain}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-cyan-400 hover:text-cyan-300 font-mono mt-0.5 inline-flex items-center gap-1 truncate"
            >
              {domain} <ExternalLink size={11} />
            </a>
          </div>
        </div>
        <button
          type="button"
          onClick={onRemove}
          disabled={isRemoving}
          className="p-2 text-zinc-500 hover:text-rose-400 bg-zinc-900/50 hover:bg-rose-500/10 rounded-lg border border-zinc-800 transition-all cursor-pointer shrink-0 disabled:opacity-50"
          title="Disconnect Domain"
        >
          {isRemoving ? <Loader2 size={16} className="animate-spin" /> : <Unlink size={16} />}
        </button>
      </div>

      <div className="bg-black/40 border border-white/5 p-5 rounded-2xl space-y-3">
        <h4 className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest">
          Final Step: Point DNS (Zero-Stress Option)
        </h4>
        <p className="text-xs text-zinc-300 leading-relaxed">
          Every storefront gets dedicated routing records. The easiest way to finish: add{' '}
          <strong className="text-white">courtney@alternativesolutions.io</strong> as an{' '}
          <strong className="text-white">Authorized User / Shared Access</strong> inside your
          registrar (you keep 100% ownership), or message Courtney below for your exact DNS records.
        </p>

        <Link
          href={supportDomainUrl}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/25 text-cyan-400 text-[10px] font-black uppercase tracking-widest transition-all"
        >
          <MessageSquare size={13} /> Finish DNS With Courtney
        </Link>

        {diagnostic === 'unknown' && (
          <p className="text-[10px] text-fuchsia-400 font-bold uppercase tracking-widest pt-2 border-t border-white/5">
            Not sure where your registrar login is? I&rsquo;ll reach out shortly to help track it
            down.
          </p>
        )}
      </div>
    </div>
  );
}