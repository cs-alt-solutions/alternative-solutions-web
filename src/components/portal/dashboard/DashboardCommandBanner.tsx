/* src/components/portal/dashboard/DashboardCommandBanner.tsx */
import React from 'react';
import Link from 'next/link';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { PORTAL_COPY } from '@/config/clients/portal';
import { ROUTES } from '@/config/routes';

interface DashboardCommandBannerProps {
  clientId: string;
  businessName: string;
  logo: string | null;
  statusLabel: string;
  statusBadgeColor: string;
  statusDotClass: string;
  publicUrl: string;
  hasSlug: boolean;
}

export default function DashboardCommandBanner({
  clientId,
  businessName,
  logo,
  statusLabel,
  statusBadgeColor,
  statusDotClass,
  publicUrl,
  hasSlug,
}: DashboardCommandBannerProps) {
  const copy = PORTAL_COPY.dashboard;

  return (
    <div className="relative bg-zinc-950 border border-white/10 rounded-3xl p-6 lg:p-8 overflow-hidden shadow-2xl">
      <div className="absolute -top-28 -right-28 w-80 h-80 bg-cyan-500/15 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute -bottom-28 -left-28 w-80 h-80 bg-fuchsia-500/15 rounded-full blur-[100px] pointer-events-none" />

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex items-start sm:items-center gap-4 min-w-0">
          <div className="w-14 h-14 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center overflow-hidden shadow-inner shrink-0">
            {logo ? (
              <img src={logo} alt={businessName} className="w-full h-full object-contain p-1.5" />
            ) : (
              <span className="text-2xl font-black text-zinc-700 uppercase">
                {businessName.charAt(0)}
              </span>
            )}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
                {copy.eyebrow}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full border ${statusBadgeColor}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${statusDotClass}`} />
                {statusLabel}
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight truncate">
              {businessName}
            </h1>
            <p className="text-xs md:text-sm text-zinc-400 mt-1">{copy.welcomeSubtitle}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {hasSlug && (
            <a
              href={publicUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/25 text-[11px] font-black uppercase tracking-widest transition-all"
            >
              {copy.visitLiveSite} <ExternalLink size={13} />
            </a>
          )}
          <Link
            href={ROUTES.PORTAL.STOREFRONT(clientId)}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 text-[11px] font-black uppercase tracking-widest transition-all"
          >
            {copy.editStorefront} <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    </div>
  );
}
