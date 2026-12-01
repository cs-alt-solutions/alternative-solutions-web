/* src/components/dashboard/overview/ActiveClientRequests.tsx */
'use client';

import React from 'react';
import Link from 'next/link';
import { MessageSquare, ArrowRight, CheckCircle2 } from 'lucide-react';
import { OVERVIEW_COPY } from '@/config/dashboard/overview';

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
    <div className="bg-zinc-950/60 border border-zinc-800/70 rounded-2xl p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <MessageSquare size={14} className="text-amber-400" />
          <h2 className="text-[11px] font-black text-white uppercase tracking-widest">{copy.TITLE}</h2>
        </div>
        <span className="text-[10px] font-mono font-bold text-amber-400">
          {requests.length} {copy.PENDING_SUFFIX}
        </span>
      </div>

      {requests.length === 0 ? (
        <div className="flex items-center gap-2 py-3 text-zinc-500">
          <CheckCircle2 size={15} className="text-emerald-500/70 shrink-0" />
          <p className="text-xs">{copy.INBOX_ZERO}</p>
        </div>
      ) : (
        <div className="grid grid-cols-3 divide-x divide-zinc-800/70 py-2 mb-4">
          <div className="pr-3 text-center">
            <p className="text-xl font-black text-white">{recentSupport}</p>
            <p className="text-[9px] font-mono text-cyan-400 uppercase tracking-wider mt-0.5">Recent</p>
          </div>
          <div className="px-3 text-center">
            <p className={`text-xl font-black ${agingSupport > 0 ? 'text-rose-400' : 'text-zinc-500'}`}>
              {agingSupport}
            </p>
            <p className="text-[9px] font-mono text-zinc-400 uppercase tracking-wider mt-0.5">Aging 48h+</p>
          </div>
          <div className="pl-3 text-center">
            <p className={`text-xl font-black ${pendingMedia > 0 ? 'text-amber-400' : 'text-zinc-500'}`}>
              {pendingMedia}
            </p>
            <p className="text-[9px] font-mono text-zinc-400 uppercase tracking-wider mt-0.5">Vault Drops</p>
          </div>
        </div>
      )}

      <Link
        href="/dashboard/support-desk"
        className="flex items-center justify-center gap-2 w-full bg-zinc-900/80 hover:bg-zinc-800 text-zinc-200 hover:text-white border border-zinc-800 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all group"
      >
        {copy.BTN_OPEN_DESK} <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
      </Link>
    </div>
  );
}