/* src/components/portal/dashboard/WorkspaceStatusCard.tsx */
import React from 'react';
import Link from 'next/link';
import { Activity, ExternalLink } from 'lucide-react';
import { PORTAL_COPY } from '@/config/clients/portal';
import { ROUTES } from '@/config/routes';

interface WorkspaceStatusCardProps {
  clientId: string;
  statusLabel: string;
  statusDotClass: string;
  hasSlug: boolean;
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
  publicUrl,
  displayHost,
  hasCustomDomain,
  planLabel,
  billingSummary,
}: WorkspaceStatusCardProps) {
  const copy = PORTAL_COPY.dashboard;

  return (
    <div className="bg-zinc-950/80 border border-white/5 rounded-3xl p-6 flex flex-col shadow-xl backdrop-blur-sm">
      <div className="flex items-center gap-3 mb-5 pb-4 border-b border-white/5">
        <Activity size={16} className="text-cyan-400" />
        <h2 className="text-sm font-bold text-white uppercase tracking-widest">
          {copy.workspaceStatusTitle}
        </h2>
      </div>

      <div className="flex flex-col gap-3">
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

        <div className="bg-black/40 border border-white/5 rounded-xl p-4 flex flex-col gap-1">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest shrink-0">
              Web Address
            </p>
            {hasSlug ? (
              <a
                href={publicUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-cyan-400 hover:text-cyan-300 truncate flex items-center gap-1 transition-colors"
              >
                <span className="truncate">{displayHost}</span>
                <ExternalLink size={11} className="shrink-0" />
              </a>
            ) : (
              <span className="text-xs font-bold text-zinc-400">Pending Setup</span>
            )}
          </div>
          {!hasCustomDomain && (
            <p className="text-[10px] text-zinc-500 text-right">{copy.subdomainNote}</p>
          )}
        </div>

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