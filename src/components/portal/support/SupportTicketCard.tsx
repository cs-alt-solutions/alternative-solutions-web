/* src/components/portal/support/SupportTicketCard.tsx */
'use client';

import React, { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronUp, Loader2, Send } from 'lucide-react';
import { parseSupportThread } from '@/lib/support-thread';
import type { PortalTheme } from '../core/theme';
import type { SupportTicket } from './types';

interface SupportTicketCardProps {
  ticket: SupportTicket;
  isExpanded: boolean;
  isReplying: boolean;
  currentTheme: PortalTheme;
  onToggle: () => void;
  onReply: (ticketId: string, text: string) => Promise<boolean>;
  onResolve: (ticketId: string) => void;
}

export default function SupportTicketCard({
  ticket,
  isExpanded,
  isReplying,
  currentTheme,
  onToggle,
  onReply,
  onResolve,
}: SupportTicketCardProps) {
  const [draft, setDraft] = useState('');

  const hasInitialDetails = Boolean(ticket.details && ticket.details.trim());
  const threadMessages =
    ticket.admin_reply && ticket.status !== 'CANCELED'
      ? parseSupportThread(ticket.admin_reply, ticket.created_at)
      : [];

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = draft.trim();
    if (!clean || isReplying) return;
    const ok = await onReply(ticket.id, clean);
    if (ok) setDraft('');
  };

  return (
    <div
      className={`bg-black/40 border transition-all duration-300 rounded-2xl overflow-hidden ${
        isExpanded ? 'border-white/20 shadow-xl' : 'border-white/5 hover:border-white/10'
      }`}
    >
      <div
        onClick={onToggle}
        className="p-4 sm:p-5 flex justify-between items-center cursor-pointer group"
      >
        <div className="pr-4 min-w-0">
          <span className={`text-[9px] font-black uppercase tracking-widest ${currentTheme.text}`}>
            {ticket.category}
          </span>
          <h4 className="text-sm font-bold text-white mt-1 group-hover:text-cyan-400 transition-colors truncate">
            {ticket.topic}
          </h4>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span
            className={`hidden sm:inline-block text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded border ${
              ticket.status === 'OPEN'
                ? 'bg-amber-500/10 text-amber-500 border-amber-500/20'
                : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
            }`}
          >
            {ticket.status === 'OPEN' ? 'Open' : 'Completed'}
          </span>
          {isExpanded ? (
            <ChevronUp size={16} className="text-zinc-500" />
          ) : (
            <ChevronDown
              size={16}
              className="text-zinc-500 group-hover:text-white transition-colors"
            />
          )}
        </div>
      </div>

      {isExpanded && (
        <div className="p-4 sm:p-5 border-t border-white/5 bg-zinc-950/50 flex flex-col gap-3.5 animate-in fade-in duration-300">
          {/* INITIAL CLIENT MESSAGE (SKIPPED IF COURTNEY INITIATED THE THREAD) */}
          {hasInitialDetails && (
            <div className="flex justify-end">
              <div className="bg-zinc-800 border border-zinc-700 rounded-2xl rounded-tr-sm p-3.5 sm:p-4 max-w-[92%] md:max-w-[80%] shadow-md">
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
          )}

          {ticket.status === 'CANCELED' && ticket.cancel_reason && (
            <div className="flex justify-start">
              <div className="bg-rose-500/10 border border-rose-500/20 rounded-2xl rounded-tl-sm p-4 max-w-[92%] md:max-w-[80%]">
                <p className="text-[13px] text-rose-200 whitespace-pre-wrap leading-relaxed italic">
                  &ldquo;{ticket.cancel_reason}&rdquo;
                </p>
                <span className="text-[9px] text-rose-500/60 font-mono mt-2 block uppercase tracking-widest">
                  System Note
                </span>
              </div>
            </div>
          )}

          {/* TWO-WAY THREAD MESSAGES */}
          {threadMessages.map((msg, index) => {
            if (msg.sender === 'client') {
              return (
                <div key={msg.id || index} className="flex justify-end">
                  <div className="bg-zinc-800 border border-zinc-700 rounded-2xl rounded-tr-sm p-3.5 sm:p-4 max-w-[92%] md:max-w-[80%] shadow-md">
                    <p className="text-[13px] text-zinc-100 whitespace-pre-wrap leading-relaxed">
                      {msg.text}
                    </p>
                    <span className="text-[9px] text-zinc-500 font-mono mt-2 block text-right uppercase tracking-widest">
                      You • {new Date(msg.date).toLocaleDateString()} at{' '}
                      {new Date(msg.date).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                </div>
              );
            }

            return (
              <div key={msg.id || index} className="flex flex-col gap-2">
                <div className="flex justify-start">
                  <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-2xl rounded-tl-sm p-3.5 sm:p-4 max-w-[92%] md:max-w-[80%]">
                    <p className="text-[13px] text-cyan-50 whitespace-pre-wrap leading-relaxed">
                      {msg.text}
                    </p>
                    <span className="text-[9px] text-cyan-500/60 font-mono mt-2 block uppercase tracking-widest">
                      Alternative Solutions • {new Date(msg.date).toLocaleDateString()} at{' '}
                      {new Date(msg.date).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                </div>

                {msg.isResolutionRequest && ticket.status === 'OPEN' && (
                  <div className="flex justify-start mt-1 mb-1">
                    <div className="bg-emerald-500/10 border border-emerald-500/30 p-4 rounded-2xl max-w-[92%] md:max-w-[80%] flex flex-col sm:flex-row items-center justify-between gap-4 w-full shadow-inner">
                      <span className="text-xs text-emerald-200/80 font-medium tracking-wide">
                        Are we good to close this out?
                      </span>
                      <button
                        type="button"
                        onClick={() => onResolve(ticket.id)}
                        className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-emerald-950 px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-colors w-full sm:w-auto justify-center cursor-pointer"
                      >
                        <CheckCircle2 size={14} /> Yes, Mark Complete
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {/* CLIENT FOLLOW-UP REPLY COMPOSER */}
          {ticket.status === 'OPEN' && (
            <form
              onSubmit={handleSendReply}
              className="mt-2 pt-3.5 border-t border-white/5 flex flex-col sm:flex-row gap-2.5"
            >
              <textarea
                rows={2}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && draft.trim()) {
                    handleSendReply(e);
                  }
                }}
                placeholder="Write a reply in this conversation..."
                className="flex-1 bg-black/50 border border-white/10 focus:border-cyan-500/50 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder:text-zinc-600 focus:outline-none resize-none transition-colors"
              />
              <button
                type="submit"
                disabled={isReplying || !draft.trim()}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 sm:self-end rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 text-[10px] font-black uppercase tracking-widest transition-colors disabled:opacity-40 cursor-pointer shrink-0"
              >
                {isReplying ? (
                  <Loader2 size={13} className="animate-spin" />
                ) : (
                  <Send size={13} />
                )}
                <span>{isReplying ? 'Sending...' : 'Reply'}</span>
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
