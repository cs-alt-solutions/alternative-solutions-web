/* src/components/dashboard/overview/ActiveClientRequests.tsx */
'use client';

import React from 'react';
import Link from 'next/link';
import { MessageSquare, ArrowRight, CheckCircle2 } from 'lucide-react';
import { OVERVIEW_COPY } from '@/config/dashboard/overview';
import { ROUTES } from '@/utils/glossary';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';

export default function ActiveClientRequests({ requests }: { requests: any[] }) {
  const now = new Date().getTime();
  const msIn48Hours = 48 * 60 * 60 * 1000;
  const copy = OVERVIEW_COPY.REQUESTS;

  const mediaTickets = requests.filter((t) => t.category === 'System Alert');
  const supportTickets = requests.filter((t) => t.category !== 'System Alert');

  const recentSupport = supportTickets.filter((t) => now - new Date(t.created_at).getTime() <= msIn48Hours).length;
  const agingSupport = supportTickets.filter((t) => now - new Date(t.created_at).getTime() > msIn48Hours).length;
  const pendingMedia = mediaTickets.length;

  return (
    <div className={DASHBOARD_UI.PANEL}>
      <div className={DASHBOARD_UI.PANEL_HEADER}>
        <div className="flex items-center gap-2">
          <MessageSquare size={15} className="text-amber-400" />
          <h2 className={DASHBOARD_UI.TEXT.SECTION_TITLE}>{copy.TITLE}</h2>
        </div>
        <span className="text-xs font-mono font-bold text-amber-400">
          {requests.length} {copy.PENDING_SUFFIX}
        </span>
      </div>

      {requests.length === 0 ? (
        <div className="flex items-center gap-2 py-3 text-zinc-400">
          <CheckCircle2 size={16} className="text-emerald-500/70 shrink-0" />
          <p className={DASHBOARD_UI.TEXT.BODY_MUTED}>{copy.INBOX_ZERO}</p>
        </div>
      ) : (
        <div className="grid grid-cols-3 divide-x divide-zinc-800/70 py-2 mb-4">
          <div className="pr-3 text-center">
            <p className={DASHBOARD_UI.TEXT.STAT}>{recentSupport}</p>
            <p className="text-[11px] font-mono text-cyan-400 uppercase tracking-wider mt-1">Recent</p>
          </div>
          <div className="px-3 text-center">
            <p className={`${DASHBOARD_UI.TEXT.STAT} ${agingSupport > 0 ? 'text-rose-400' : 'text-zinc-500'}`}>
              {agingSupport}
            </p>
            <p className={`${DASHBOARD_UI.TEXT.META} uppercase tracking-wider mt-1`}>Aging 48h+</p>
          </div>
          <div className="pl-3 text-center">
            <p className={`${DASHBOARD_UI.TEXT.STAT} ${pendingMedia > 0 ? 'text-amber-400' : 'text-zinc-500'}`}>
              {pendingMedia}
            </p>
            <p className={`${DASHBOARD_UI.TEXT.META} uppercase tracking-wider mt-1`}>Vault Drops</p>
          </div>
        </div>
      )}

      <Link href={ROUTES.DASHBOARD.SUPPORT_DESK} className={`${DASHBOARD_UI.CONTROL.BTN_SECONDARY} w-full group`}>
        {copy.BTN_OPEN_DESK} <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
      </Link>
    </div>
  );
}