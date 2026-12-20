/* src/components/dashboard/support-desk/TicketThread.tsx */
'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  CheckCircle2,
  CloudUpload,
  ExternalLink,
  Loader2,
  RotateCcw,
  Send,
  Trash2,
  XCircle,
  Zap,
} from 'lucide-react';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';
import { SUPPORT_DESK_V2_COPY } from '@/config/dashboard/supportDesk';
import { ROUTES } from '@/config/routes';
import { getCategoryConfig, getSLA, parseSupportThread } from './triageHelpers';

interface TicketThreadProps {
  ticket: any;
  replyText: string;
  setReplyText: (text: string) => void;
  isReplying: boolean;
  isMutatingStatus: boolean;
  onBackMobile: () => void;
  onSendReply: (id: string, overrideText?: string) => void;
  onRecallMessage: (ticketId: string, messageId: string) => void;
  onComplete: (id: string) => void;
  onReopen: (id: string) => void;
  onCancel: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function TicketThread({
  ticket,
  replyText,
  setReplyText,
  isReplying,
  isMutatingStatus,
  onBackMobile,
  onSendReply,
  onRecallMessage,
  onComplete,
  onReopen,
  onCancel,
  onDelete,
}: TicketThreadProps) {
  const copy = SUPPORT_DESK_V2_COPY;
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const threadMessages = parseSupportThread(ticket.admin_reply, ticket.created_at);
  const isMediaDrop = String(ticket.topic || '').startsWith('Media Drop:');
  const displayCategory = isMediaDrop ? 'Asset Deliveries' : ticket.category || 'General';
  const catConfig = getCategoryConfig(displayCategory);

  const hasInitialDetails = Boolean(ticket.details && ticket.details.trim());
  const dropParts = isMediaDrop ? ticket.details.split('\n\n') : [];
  const dropHeader = dropParts[0] || '';
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  const dropBody = dropParts[1] || ticket.details || '';
  const mediaUrls = isMediaDrop ? dropBody.match(urlRegex) || [] : [];
  const cleanBody = isMediaDrop ? dropBody.replace(urlRegex, '').trim() : ticket.details;

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [ticket.id, threadMessages.length]);

  const timeString =
    ticket.status === 'OPEN'
      ? `Open ${getSLA(ticket.created_at)}`
      : ticket.status === 'RESOLVED'
        ? `Completed • ${getSLA(ticket.created_at, ticket.resolved_at)}`
        : `Canceled • ${getSLA(ticket.created_at, ticket.resolved_at)}`;

  return (
    <div
      className={`${DASHBOARD_UI.PANEL_FLUSH} flex flex-col lg:h-[calc(100vh-235px)] lg:min-h-130`}
    >
      {/* THREAD HEADER + DIRECT TICKET CONTROLS */}
      <div className="px-5 py-4 border-b border-zinc-800/70 bg-zinc-950/90 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onBackMobile}
              className="lg:hidden inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-zinc-900 border border-zinc-800 text-[10px] font-mono uppercase text-zinc-300 cursor-pointer"
            >
              <ArrowLeft size={12} /> {copy.ACTIONS.BACK_TO_LIST}
            </button>

            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider border ${catConfig.bg} ${catConfig.text} ${catConfig.border}`}
            >
              <catConfig.icon size={10} /> {displayCategory}
            </span>

            <span className="text-[10px] font-mono text-zinc-500">{timeString}</span>
          </div>

          {/* ACTION CONTROLS */}
          <div className="flex flex-wrap items-center gap-1.5">
            {ticket.storefront_id && (
              <Link
                href={ROUTES.DASHBOARD.STOREFRONT(ticket.storefront_id)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-[10px] font-bold uppercase tracking-wider text-zinc-300 hover:text-cyan-400 transition-colors"
                title="Open this client's storefront editor"
              >
                <span>{copy.ACTIONS.OPEN_STOREFRONT}</span>
                <ExternalLink size={11} />
              </Link>
            )}

            {ticket.status === 'OPEN' ? (
              <>
                <button
                  type="button"
                  disabled={isMutatingStatus}
                  onClick={() => onComplete(ticket.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500 hover:text-zinc-950 border border-emerald-500/35 text-emerald-400 text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer disabled:opacity-50"
                >
                  {isMutatingStatus ? (
                    <Loader2 size={12} className="animate-spin" />
                  ) : (
                    <CheckCircle2 size={12} />
                  )}
                  <span>{copy.ACTIONS.MARK_COMPLETE}</span>
                </button>

                <button
                  type="button"
                  disabled={isMutatingStatus}
                  onClick={() => onCancel(ticket.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-amber-500/10 border border-zinc-800 hover:border-amber-500/30 text-zinc-400 hover:text-amber-300 text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50"
                  title="Cancel ticket with a reason"
                >
                  <XCircle size={12} />
                  <span className="hidden sm:inline">{copy.ACTIONS.CANCEL}</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                disabled={isMutatingStatus}
                onClick={() => onReopen(ticket.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500 hover:text-zinc-950 border border-cyan-500/35 text-cyan-400 text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer disabled:opacity-50"
              >
                {isMutatingStatus ? (
                  <Loader2 size={12} className="animate-spin" />
                ) : (
                  <RotateCcw size={12} />
                )}
                <span>{copy.ACTIONS.REOPEN}</span>
              </button>
            )}

            <button
              type="button"
              disabled={isMutatingStatus}
              onClick={() => onDelete(ticket.id)}
              className="p-1.5 rounded-lg bg-zinc-900 hover:bg-rose-500/15 border border-zinc-800 hover:border-rose-500/40 text-zinc-500 hover:text-rose-400 transition-colors cursor-pointer disabled:opacity-50"
              title={copy.ACTIONS.DELETE}
            >
              <Trash2 size={13} />
            </button>
          </div>
        </div>

        <div className="min-w-0">
          <p className="text-[11px] font-mono text-cyan-400/90 uppercase tracking-wider">
            {ticket.business_name}
          </p>
          <h2
            className={`text-base font-black tracking-tight mt-0.5 ${
              ticket.status === 'CANCELED' ? 'text-zinc-500 line-through' : 'text-white'
            }`}
          >
            {ticket.topic}
          </h2>
        </div>
      </div>

      {/* SCROLLABLE CONVERSATION HISTORY */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto custom-scrollbar p-5 space-y-4 bg-black/25 min-h-70"
      >
        {/* INITIAL CLIENT MESSAGE (SKIPPED FOR HQ-INITIATED THREADS) */}
        {hasInitialDetails && (
          <div className="flex justify-start">
            <div className="bg-zinc-950 border border-zinc-800 rounded-2xl rounded-tl-sm p-4 max-w-[90%] sm:max-w-[82%] shadow-sm">
              {isMediaDrop ? (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-2 text-indigo-400 bg-indigo-500/10 px-3 py-1.5 rounded-lg border border-indigo-500/20 w-max">
                    <CloudUpload size={14} />
                    <span className="text-[10px] font-black uppercase tracking-widest">
                      {dropHeader}
                    </span>
                  </div>
                  {cleanBody && (
                    <p className="text-xs text-zinc-300 whitespace-pre-wrap leading-relaxed">
                      {cleanBody}
                    </p>
                  )}
                  {mediaUrls.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {mediaUrls.map((url: string, idx: number) => (
                        <a
                          key={idx}
                          href={url}
                          target="_blank"
                          rel="noreferrer"
                          className="relative aspect-square rounded-lg overflow-hidden border border-white/10 hover:border-indigo-500/50 block group bg-zinc-900"
                        >
                          <img
                            src={url}
                            alt={`Asset ${idx}`}
                            className="object-cover w-full h-full group-hover:scale-105 transition-transform"
                          />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-sm text-zinc-200 whitespace-pre-wrap leading-relaxed">
                  {ticket.details}
                </p>
              )}

              <span className="text-[9px] text-zinc-500 font-mono mt-2.5 block uppercase tracking-wider">
                {ticket.business_name} • {new Date(ticket.created_at).toLocaleDateString()} at{' '}
                {new Date(ticket.created_at).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
          </div>
        )}

        {/* TWO-WAY THREAD MESSAGES */}
        {threadMessages.map((msg, index) => {
          if (msg.sender === 'client') {
            return (
              <div key={msg.id || index} className="flex justify-start">
                <div className="bg-zinc-950 border border-zinc-700/80 rounded-2xl rounded-tl-sm p-4 max-w-[90%] sm:max-w-[82%] shadow-sm">
                  <p className="text-sm text-zinc-100 whitespace-pre-wrap leading-relaxed">
                    {msg.text}
                  </p>
                  <span className="text-[9px] text-zinc-500 font-mono mt-2 block uppercase tracking-wider">
                    {ticket.business_name} • {new Date(msg.date).toLocaleDateString()} at{' '}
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
            <div key={msg.id || index} className="flex justify-end">
              <div className="bg-cyan-500/10 border border-cyan-500/25 rounded-2xl rounded-tr-sm p-4 max-w-[90%] sm:max-w-[82%]">
                <p className="text-sm text-cyan-50 whitespace-pre-wrap leading-relaxed">
                  {msg.text}
                </p>
                <div className="flex items-center justify-end mt-2">
                  <span className="text-[9px] text-cyan-400/70 font-mono uppercase tracking-widest flex items-center gap-2">
                    {msg.read ? (
                      <>
                        Read • {new Date(msg.date).toLocaleDateString()}
                      </>
                    ) : (
                      <>
                        Delivered • {new Date(msg.date).toLocaleDateString()}
                        <button
                          type="button"
                          onClick={() => onRecallMessage(ticket.id, msg.id)}
                          className="text-rose-400 hover:text-rose-300 border-l border-cyan-500/30 pl-2 cursor-pointer transition-colors"
                        >
                          Unsend
                        </button>
                      </>
                    )}
                  </span>
                </div>
              </div>
            </div>
          );
        })}

        {ticket.status === 'CANCELED' && ticket.cancel_reason && (
          <div className="flex justify-center pt-2">
            <span className="px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/25 text-[10px] font-mono text-rose-300">
              Canceled: {ticket.cancel_reason}
            </span>
          </div>
        )}
      </div>

      {/* DOCKED REPLY COMPOSER (OPEN THREADS ONLY) */}
      {ticket.status === 'OPEN' && (
        <div className="p-4 border-t border-zinc-800/70 bg-zinc-950/90 space-y-2.5">
          <div className="flex items-center gap-1.5 overflow-x-auto custom-scrollbar pb-1">
            <span className="text-[9px] font-black text-zinc-500 uppercase tracking-widest shrink-0 flex items-center gap-1 mr-1">
              <Zap size={10} className="text-amber-500" /> {copy.LABELS.FAST_REPLY}
            </span>
            {copy.QUICK_REPLIES.map((qr) => (
              <button
                type="button"
                key={qr}
                disabled={isReplying}
                onClick={() => onSendReply(ticket.id, qr)}
                className="shrink-0 px-2.5 py-1 bg-zinc-900/80 hover:bg-cyan-500/10 text-zinc-400 hover:text-cyan-300 border border-zinc-800 hover:border-cyan-500/30 rounded-lg text-[10px] font-semibold transition-all cursor-pointer disabled:opacity-50"
              >
                {qr}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <textarea
              rows={2}
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              onKeyDown={(e) => {
                if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && replyText.trim()) {
                  onSendReply(ticket.id);
                }
              }}
              placeholder={copy.LABELS.DRAFT_PLACEHOLDER}
              className="flex-1 bg-zinc-900/80 border border-zinc-800 focus:border-cyan-500/50 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 outline-none resize-none transition-colors"
            />

            <button
              type="button"
              onClick={() => onSendReply(ticket.id)}
              disabled={isReplying || !replyText.trim()}
              className={`${DASHBOARD_UI.CONTROL.BTN_PRIMARY} sm:self-end shrink-0`}
            >
              {isReplying ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}
              <span>{isReplying ? copy.ACTIONS.SENDING : copy.ACTIONS.SEND}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
