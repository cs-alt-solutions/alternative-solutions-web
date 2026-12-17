/* src/components/portal/dashboard/WorkspaceStatusCard.tsx */
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Activity, ExternalLink, Copy, Check } from 'lucide-react';
import { PORTAL_COPY } from '@/config/clients/portal';
import { ROUTES } from '@/config/routes';

interface WorkspaceStatusCardProps {
  clientId: string;
  statusLabel: string;
  statusDotClass: string;
  hasSlug: boolean;
  slug?: string | null;
  customDomain?: string | null;
  isDomainReady?: boolean;
  publicUrl: string;
  displayHost: string;
  hasCustomDomain: boolean;
  planLabel: string;
  billingSummary: string;
}

export default function WorkspaceStatusCard({
  clientId,
  statusLabel,
  statusDotClass,
  hasSlug,
  slug,
  customDomain,
  isDomainReady = false,
  publicUrl,
  displayHost,
  hasCustomDomain,
  planLabel,
  billingSummary,
}: WorkspaceStatusCardProps) {
  const [copied, setCopied] = useState(false);
  const copy = PORTAL_COPY.dashboard;

  const handleCopyUrl = async () => {
    if (!publicUrl) return;
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy storefront URL:', err);
    }
  };

  const showCustomDomain = isDomainReady && Boolean(customDomain);

  return (
    <div className="bg-zinc-950/80 border border-white/5 rounded-3xl p-6 flex flex-col shadow-xl backdrop-blur-sm">
      <div className="flex items-center gap-3 mb-5 pb-4 border-b border-white/5">
        <Activity size={16} className="text-cyan-400" />
        <h2 className="text-sm font-bold text-white uppercase tracking-widest">
          {copy.workspaceStatusTitle}
        </h2>
      </div>

      <div className="flex flex-col gap-3">
        {/* PROJECT STATUS */}
        <div className="bg-black/40 border border-white/5 rounded-xl p-4 flex items-center justify-between gap-3">
          <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest shrink-0">
            Project Status
          </p>
          <div className="flex items-center gap-2 min-w-0">
            <span className={`w-2 h-2 rounded-full ${statusDotClass} animate-pulse shrink-0`} />
            <span className="text-xs font-black text-white uppercase tracking-widest truncate">
              {statusLabel}
            </span>
          </div>
        </div>

        {/* WEB ADDRESS + QUICK COPY */}
        <div className="bg-black/40 border border-white/5 rounded-xl p-4 flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest shrink-0">
              Web Address
            </p>

            {hasSlug && (
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handleCopyUrl}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-md border text-[9px] font-black uppercase tracking-widest transition-all cursor-pointer ${
                    copied
                      ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-400'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-cyan-500/40 hover:text-cyan-300'
                  }`}
                  title="Copy full storefront link"
                >
                  {copied ? <Check size={10} /> : <Copy size={10} />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>

                <a
                  href={publicUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center p-1 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-400 hover:border-cyan-500/40 hover:text-cyan-300 transition-colors"
                  title="Open live storefront"
                >
                  <ExternalLink size={11} />
                </a>
              </div>
            )}
          </div>

          {hasSlug ? (
            showCustomDomain ? (
              <a
                href={publicUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-mono font-bold text-cyan-400 hover:text-cyan-300 break-all transition-colors"
              >
                {customDomain}
              </a>
            ) : (
              <div className="rounded-lg bg-zinc-950/90 border border-zinc-800/80 px-3 py-2 flex flex-col gap-0.5">
                <span className="text-[10px] font-mono text-zinc-500 select-none">
                  storefronts.alternativesolutions.io
                </span>
                <a
                  href={publicUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-mono font-bold text-cyan-400 hover:text-cyan-300 break-all transition-colors"
                >
                  /{slug || displayHost.split('/').pop()}
                </a>
              </div>
            )
          ) : (
            <span className="text-xs font-bold text-zinc-400">Pending Setup</span>
          )}

          {!hasCustomDomain && (
            <p className="text-[10px] text-zinc-500">{copy.subdomainNote}</p>
          )}
        </div>

        {/* ACTIVE PLAN */}
        <Link
          href={ROUTES.PORTAL.BILLING(clientId)}
          className="bg-black/40 border border-white/5 hover:border-emerald-500/30 rounded-xl p-4 flex items-center justify-between gap-3 transition-colors group"
        >
          <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest shrink-0">
            Active Plan
          </p>
          <div className="flex flex-col items-end min-w-0">
            <span className="text-xs font-black text-white uppercase tracking-widest group-hover:text-emerald-400 transition-colors">
              {planLabel}
            </span>
            <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-wider truncate">
              {billingSummary}
            </span>
          </div>
        </Link>
      </div>
    </div>
  );
}
