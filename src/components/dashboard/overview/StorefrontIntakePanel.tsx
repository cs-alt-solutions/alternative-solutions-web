/* src/components/dashboard/overview/StorefrontIntakePanel.tsx */
'use client';

import React from 'react';
import Link from 'next/link';
import { Store, CheckCircle2, Zap, Mail, User, ChevronRight, Calendar } from 'lucide-react';
import { OVERVIEW_COPY } from '@/config/dashboard/overview';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';

export interface ApplicationItem {
  id: string;
  type?: string;
  title: string;
  subtitle: string;
  link: string;
  created_at: string;
  is_priority?: boolean;
  email?: string;
  plan?: string;
  applicant_name?: string;
}

interface StorefrontIntakePanelProps {
  items: ApplicationItem[];
  copy?: any;
}

export default function StorefrontIntakePanel({ items }: StorefrontIntakePanelProps) {
  const txt = OVERVIEW_COPY.INTAKE;

  const getWaitTime = (createdAt: string) => {
    const diffTime = Math.abs(new Date().getTime() - new Date(createdAt).getTime());
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return txt.APPLIED_TODAY;
    if (diffDays === 1) return txt.WAITING_1_DAY;
    return `${txt.WAITING_PREFIX} ${diffDays} ${txt.WAITING_SUFFIX}`;
  };

  if (items.length === 0) {
    return (
      <div className="bg-zinc-950/60 border border-zinc-800/70 rounded-xl px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <CheckCircle2 className="w-4 h-4 text-emerald-400/80 shrink-0" />
          <span className={`${DASHBOARD_UI.TEXT.SECTION_TITLE} text-zinc-200 shrink-0`}>
            {txt.TITLE}
          </span>
          <span className={`${DASHBOARD_UI.TEXT.BODY_MUTED} truncate hidden sm:inline`}>
            · {txt.EMPTY_TITLE}
          </span>
        </div>
        <span className={`${DASHBOARD_UI.TEXT.META} uppercase tracking-widest shrink-0`}>
          0 {txt.QUEUE_SUFFIX}
        </span>
      </div>
    );
  }

  return (
    <div className={`${DASHBOARD_UI.PANEL} border-cyan-500/30`}>
      <div className={`${DASHBOARD_UI.PANEL_HEADER} pb-3 border-b border-zinc-800/70`}>
        <div className="flex items-center gap-2.5">
          <Store className="w-4 h-4 text-cyan-400" />
          <h2 className={DASHBOARD_UI.TEXT.SECTION_TITLE}>{txt.TITLE}</h2>
        </div>
        <span className="text-xs font-mono font-bold text-cyan-400">
          {items.length} {txt.QUEUE_SUFFIX}
        </span>
      </div>

      <div className={DASHBOARD_UI.LIST}>
        {items.map((item, index) => {
          const isPriority = item.is_priority;
          const isUpNext = index === 0;
          const queuePosition = index + 1;
          const waitMessage = getWaitTime(item.created_at);

          const formattedDateTime = new Date(item.created_at).toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
            hour12: true,
          });

          return (
            <Link
              key={item.id || index}
              href={item.link}
              className="group flex flex-col sm:flex-row sm:items-center justify-between py-3 first:pt-1 last:pb-0 gap-3 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`w-8 h-8 rounded-lg flex items-center justify-center font-black text-xs shrink-0 ${
                    isUpNext
                      ? 'bg-cyan-500 text-zinc-950'
                      : isPriority
                        ? 'bg-amber-500/15 text-amber-400'
                        : 'bg-zinc-900 text-zinc-400'
                  }`}
                >
                  #{queuePosition}
                </span>

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className={`${DASHBOARD_UI.TEXT.BODY} text-white group-hover:text-cyan-400 transition-colors truncate`}>
                      {item.title}
                    </h3>
                    {isUpNext && (
                      <span className="px-1.5 py-0.5 rounded text-[9px] uppercase tracking-widest font-black bg-cyan-500/15 text-cyan-400">
                        {txt.UP_NEXT}
                      </span>
                    )}
                    {isPriority && (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] uppercase tracking-widest font-black bg-amber-500/15 text-amber-400">
                        <Zap className="w-2.5 h-2.5" /> {txt.FAST_TRACK}
                      </span>
                    )}
                  </div>

                  <div className={`flex flex-wrap items-center gap-x-3 gap-y-0.5 ${DASHBOARD_UI.TEXT.BODY_MUTED} mt-0.5`}>
                    {item.applicant_name && (
                      <span className="flex items-center gap-1">
                        <User size={12} className="text-zinc-500" /> {item.applicant_name}
                      </span>
                    )}
                    {(item.email || item.subtitle) && (
                      <span className="flex items-center gap-1 font-mono text-zinc-500 truncate">
                        <Mail size={12} className="text-zinc-600 shrink-0" /> {item.email || item.subtitle}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4 pl-11 sm:pl-0">
                <div className="flex flex-col sm:items-end">
                  <span className="flex items-center gap-1 text-xs font-mono text-zinc-300">
                    <Calendar size={12} className="text-zinc-500" /> {formattedDateTime}
                  </span>
                  <span className={`${DASHBOARD_UI.TEXT.META} uppercase tracking-wider text-zinc-500`}>
                    {waitMessage}
                  </span>
                </div>
                <ChevronRight className="w-4 h-4 text-zinc-500 group-hover:text-cyan-400 group-hover:translate-x-0.5 transition-all shrink-0" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}