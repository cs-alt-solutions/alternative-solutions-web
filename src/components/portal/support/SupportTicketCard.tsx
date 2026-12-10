/* src/components/portal/support/SupportTicketCard.tsx */
'use client';

import React from 'react';
import { CheckCircle2, ChevronDown, ChevronUp } from 'lucide-react';
import { parseAdminReplies } from '@/utils/portal';
import type { PortalTheme } from '../core/theme';
import type { SupportTicket } from './types';

interface SupportTicketCardProps {
  ticket: SupportTicket;
  isExpanded: boolean;
  currentTheme: PortalTheme;
  onToggle: () => void;
  onResolve: (ticketId: string) => void;
}

export default function SupportTicketCard({
  ticket,
  isExpanded,
  currentTheme,
  onToggle,
  onResolve,
}: SupportTicketCardProps) {
  const replies =
    ticket.admin_reply && ticket.status !== 'CANCELED'
      ? parseAdminReplies(ticket.admin_reply, ticket.created_at)
      : [];

  return (
    <div
      className={`bg-black/40 border transition-all duration-300 rounded-2xl overflow-hidden ${
        isExpanded ? 'border-white/20 shadow-xl' : 'border-white/5 hover:border-white/10'
      }`}
    >
      <div onClick={onToggle} className="p-5 flex justify-between items-center cursor-pointer group">
        <div className="pr-4 min-w-0">
          <span className={`text-[9px] font-black uppercase tracking-widest ${currentTheme.text}`}>
            {ticket.category}
          </span>
          <h4 className="text-sm font-bold text-white mt-1 group-hover:text-cyan-400 transition-colors truncate">
            {ticket.topic}
          </h4>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <span
            className={`hidden sm:inline-block text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded border ${
              ticket.status === 'OPEN'
                ? 'bg-amber-500/10 text-amber-500 border-amber-500/20'
                : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
            }`}
          >
            {ticket.status === 'OPEN' ? 'In Review' : 'Resolved'}
          </span>
          {isExpanded ? (
            <ChevronUp size={16} className="text-zinc-500" />
          ) : (
            <ChevronDown size={16} className="text-zinc-500 group-hover:text-white transition-colors" />
          )}
        </div>
      </div>

      {isExpanded && (
        <div className="p-5 border-t border-white/5 bg-zinc-950/50 flex flex-col gap-4 animate-in fade-in duration-300">
          <div className="flex justify-end">
            <div className="bg-zinc-800 border border-zinc-700 rounded-2xl rounded-tr-sm p-4 max-w-[90%] md:max-w-[80%] shadow-md">
              <p className="text-[13px] text-zinc-200 whitespace-pre-wrap leading-relaxed">
                {ticket.details}
              </p>
              <span className="text-[9px] text-zinc-500 font-mono mt-2 block text-right uppercase tracking-widest">
                You • {new Date(ticket.created_at).toLocaleDateString()} at{' '}
                {new Date(ticket.created_at).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
          </div>

          {ticket.status === 'CANCELED' && ticket.cancel_reason && (
            <div className="flex justify-start">
              <div className="bg-rose-500/10 border border-rose-500/20 rounded-2xl rounded-tl-sm p-4 max-w-[90%] md:max-w-[80%]">
                <p className="text-[13px] text-rose-200 whitespace-pre-wrap leading-relaxed italic">
                  &ldquo;{ticket.cancel_reason}&rdquo;
                </p>
                <span className="text-[9px] text-rose-500/60 font-mono mt-2 block uppercase tracking-widest">
                  System Auto-Reply
                </span>
              </div>
            </div>
          )}

          {replies.map((reply, index) => (
            <div key={reply.id || index} className="flex flex-col gap-2 mt-1">
              <div className="flex justify-start">
                <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-2xl rounded-tl-sm p-4 max-w-[90%] md:max-w-[80%]">
                  <p className="text-[13px] text-cyan-50 whitespace-pre-wrap leading-relaxed">
                    {reply.text}
                  </p>
                  <span className="text-[9px] text-cyan-500/60 font-mono mt-2 block uppercase tracking-widest">
                    Alternative Solutions • {new Date(reply.date).toLocaleDateString()} at{' '}
                    {new Date(reply.date).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              </div>

              {reply.isResolutionRequest && ticket.status === 'OPEN' && (
                <div className="flex justify-start mt-1 mb-2">
                  <div className="bg-emerald-500/10 border border-emerald-500/30 p-4 rounded-2xl max-w-[90%] md:max-w-[80%] flex flex-col sm:flex-row items-center justify-between gap-4 w-full shadow-inner">
                    <span className="text-xs text-emerald-200/80 font-medium tracking-wide">
                      Are we good to close this out?
                    </span>
                    <button
                      type="button"
                      onClick={() => onResolve(ticket.id)}
                      className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-emerald-950 px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-colors w-full sm:w-auto justify-center cursor-pointer"
                    >
                      <CheckCircle2 size={14} /> Yes, Resolve Ticket
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}