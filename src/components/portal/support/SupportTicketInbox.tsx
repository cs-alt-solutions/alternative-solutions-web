/* src/components/portal/support/SupportTicketInbox.tsx */
'use client';

import React from 'react';
import { History } from 'lucide-react';
import { PORTAL_COPY } from '@/config/clients/portal';
import type { PortalTheme } from '../core/theme';
import type { SupportTicket } from './types';
import SupportTicketCard from './SupportTicketCard';

interface SupportTicketInboxProps {
  tickets: SupportTicket[];
  activeTab: 'OPEN' | 'CLOSED';
  expandedTicketId: string | null;
  replyingTicketId: string | null;
  currentTheme: PortalTheme;
  onTabChange: (tab: 'OPEN' | 'CLOSED') => void;
  onToggleExpand: (id: string | null) => void;
  onReply: (ticketId: string, text: string) => Promise<boolean>;
  onResolve: (ticketId: string) => void;
}

export default function SupportTicketInbox({
  tickets,
  activeTab,
  expandedTicketId,
  replyingTicketId,
  currentTheme,
  onTabChange,
  onToggleExpand,
  onReply,
  onResolve,
}: SupportTicketInboxProps) {
  const openCount = tickets.filter((t) => t.status === 'OPEN').length;
  const closedCount = tickets.filter((t) => t.status !== 'OPEN').length;
  const filteredTickets = tickets.filter((t) =>
    activeTab === 'OPEN' ? t.status === 'OPEN' : t.status !== 'OPEN'
  );

  return (
    <div className="flex-1 flex flex-col min-w-0 w-full">
      <div className="bg-zinc-950/80 border border-white/5 rounded-3xl p-5 md:p-8 shadow-xl backdrop-blur-sm flex-1">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-white/5 shrink-0">
          <div className="flex items-center gap-3">
            <History className="w-5 h-5 text-zinc-500" />
            <h3 className="text-sm font-bold text-white uppercase tracking-widest">
              {PORTAL_COPY.support.historyTitle}
            </h3>
          </div>

          <div className="flex bg-black/40 p-1 rounded-lg border border-white/5">
            <button
              type="button"
              onClick={() => onTabChange('OPEN')}
              className={`px-4 py-2 text-[9px] font-black uppercase tracking-widest rounded transition-all cursor-pointer ${
                activeTab === 'OPEN'
                  ? 'bg-zinc-800 text-white shadow-md'
                  : 'text-zinc-500 hover:text-white'
              }`}
            >
              Active ({openCount})
            </button>
            <button
              type="button"
              onClick={() => onTabChange('CLOSED')}
              className={`px-4 py-2 text-[9px] font-black uppercase tracking-widest rounded transition-all cursor-pointer ${
                activeTab === 'CLOSED'
                  ? 'bg-zinc-800 text-white shadow-md'
                  : 'text-zinc-500 hover:text-white'
              }`}
            >
              Past ({closedCount})
            </button>
          </div>
        </div>

        {filteredTickets.length === 0 ? (
          <div className="text-center py-16 border border-dashed border-white/5 rounded-2xl bg-black/20">
            <p className="text-xs font-mono text-zinc-500 uppercase tracking-widest">
              {activeTab === 'OPEN' ? PORTAL_COPY.support.historyEmpty : 'No past tickets found.'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredTickets.map((ticket) => (
              <SupportTicketCard
                key={ticket.id}
                ticket={ticket}
                isExpanded={expandedTicketId === ticket.id}
                isReplying={replyingTicketId === ticket.id}
                currentTheme={currentTheme}
                onToggle={() => onToggleExpand(expandedTicketId === ticket.id ? null : ticket.id)}
                onReply={onReply}
                onResolve={onResolve}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
