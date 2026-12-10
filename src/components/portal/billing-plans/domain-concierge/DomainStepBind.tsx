/* src/components/portal/billing-plans/domain-concierge/DomainStepBind.tsx */
'use client';

import React from 'react';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ExternalLink,
  Globe,
  Loader2,
  Unlink,
  X,
} from 'lucide-react';
import { OLD_BUILDER_GUIDES } from './builderGuides';
import type { DiagnosticState } from './types';

interface DomainStepBindProps {
  diagnostic: DiagnosticState;
  oldBuilder: string;
  customDomain: string;
  isConnecting: boolean;
  error: string | null;
  onOldBuilderChange: (value: string) => void;
  onDomainChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onReset: () => void;
}

export default function DomainStepBind({
  diagnostic,
  oldBuilder,
  customDomain,
  isConnecting,
  error,
  onOldBuilderChange,
  onDomainChange,
  onSubmit,
  onReset,
}: DomainStepBindProps) {
  const activeGuide = OLD_BUILDER_GUIDES.find((g) => g.id === oldBuilder);

  return (
    <div className="animate-in fade-in slide-in-from-right-4 space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-black uppercase tracking-wide text-white mb-1">
            Bind Your Domain
          </h3>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Type the exact web address you want to attach to your storefront.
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

      {diagnostic === 'builder' && (
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-4 space-y-4">
          <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block">
            Which platform is it glued to?
          </label>
          <select
            value={oldBuilder}
            onChange={(e) => onOldBuilderChange(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 focus:border-cyan-500/50 rounded-xl px-4 py-3 text-sm text-white outline-none transition-colors cursor-pointer"
          >
            <option value="" disabled>
              Select your old builder...
            </option>
            {OLD_BUILDER_GUIDES.map((guide) => (
              <option key={guide.id} value={guide.id}>
                {guide.label}
              </option>
            ))}
          </select>

          {activeGuide && (
            <div className="pt-3 border-t border-zinc-800/60 space-y-3 animate-in fade-in slide-in-from-top-2">
              <h4 className="text-[10px] font-black text-white uppercase tracking-widest flex items-center gap-2">
                <Unlink size={12} className="text-cyan-400" /> How to disconnect &amp; prep:
              </h4>

              <div className="flex items-start gap-2.5 p-2.5 bg-zinc-950/80 border border-zinc-800 rounded-xl">
                <AlertCircle size={14} className="text-cyan-400 shrink-0 mt-0.5" />
                <p className="text-[10px] text-zinc-400 leading-relaxed">
                  Platforms update their menus often—if your screen looks different, message
                  Courtney in Support and we&rsquo;ll walk through it together.
                </p>
              </div>

              {activeGuide.loginUrl && activeGuide.loginLabel && (
                <a
                  href={activeGuide.loginUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg text-[10px] font-bold uppercase tracking-widest transition-colors"
                >
                  {activeGuide.loginLabel} <ExternalLink size={12} />
                </a>
              )}

              <ol className="text-xs text-zinc-400 space-y-1.5 list-decimal pl-4">
                {activeGuide.steps.map((stepText, idx) => (
                  <li key={idx} className="leading-relaxed">
                    {stepText}
                  </li>
                ))}
              </ol>

              <div className="bg-amber-500/10 border border-amber-500/30 p-3 rounded-xl flex items-start gap-2">
                <AlertTriangle size={14} className="text-amber-500 shrink-0 mt-0.5" />
                <p className="text-[10px] text-amber-400/90 leading-relaxed italic">
                  Once disconnected, your URL may temporarily show a &ldquo;Parked&rdquo; or
                  &ldquo;Not Found&rdquo; page—that&rsquo;s expected. Lock it in below next.
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {diagnostic === 'unknown' && (
        <div className="bg-fuchsia-500/10 border border-fuchsia-500/30 p-4 rounded-xl flex items-start gap-3">
          <Activity size={16} className="text-fuchsia-400 shrink-0 mt-0.5" />
          <p className="text-xs text-fuchsia-300 leading-relaxed">
            No sweat. Enter it below and I&rsquo;ll run a diagnostic on my end to track down where
            it lives and help you wire it up.
          </p>
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest px-1">
            Target Web Address
          </label>
          <input
            type="text"
            value={customDomain}
            onChange={(e) => onDomainChange(e.target.value.toLowerCase().replace(/^https?:\/\//, ''))}
            placeholder="e.g. mybusiness.com"
            className="w-full bg-zinc-900 border border-zinc-700 focus:border-cyan-500/50 rounded-xl px-4 py-3 text-sm text-white outline-none transition-colors mt-1.5"
          />
        </div>

        {error && (
          <p className="text-[10px] text-rose-400 font-bold uppercase tracking-widest flex items-center gap-1.5">
            <AlertTriangle size={12} /> {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isConnecting || !customDomain.trim()}
          className="flex items-center justify-center gap-2 w-full bg-cyan-500 hover:bg-cyan-400 text-zinc-950 font-black text-[10px] uppercase tracking-widest px-6 py-3.5 rounded-xl transition-all disabled:opacity-50 cursor-pointer shadow-lg"
        >
          {isConnecting ? <Loader2 size={16} className="animate-spin" /> : <Globe size={16} />}
          {isConnecting ? 'Binding...' : 'Lock In Target Domain'}
        </button>
      </form>
    </div>
  );
}