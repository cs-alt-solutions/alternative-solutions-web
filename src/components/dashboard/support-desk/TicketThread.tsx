/* src/components/dashboard/support-desk/TicketThread.tsx */
import React from 'react';
import { ChevronDown, ChevronUp, Trash2, CheckCircle2, Send, Zap, CloudUpload } from 'lucide-react';
import { SUPPORT_DESK_COPY } from '@/config/dashboard';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';
import { parseSupportThread, getSLA, ticketNeedsAdminAction } from './triageHelpers';

interface TicketThreadProps {
  ticket: any;
  isExpanded: boolean;
  onToggleExpand: (ticket: any) => void;
  replyText: string;
  setReplyText: (text: string) => void;
  isReplying: boolean;
  handleSendReply: (id: string, overrideText?: string) => void;
  handleProposeResolution: (id: string, e: React.MouseEvent) => void;
  handleRecallMessage: (ticketId: string, messageId: string) => void;
  handleCancelTicket: (id: string, e: React.MouseEvent) => void;
  handleForceClose: (id: string, e: React.MouseEvent) => void;
}

const QUICK_REPLIES = [
  'Got it, looking into this now.',
  'Received! Added to the queue.',
  'Awesome, thanks for sending this over.',
];

export default function TicketThread({
  ticket,
  isExpanded,
  onToggleExpand,
  replyText,
  setReplyText,
  isReplying,
  handleSendReply,
  handleProposeResolution,
  handleRecallMessage,
  handleCancelTicket,
  handleForceClose,
}: TicketThreadProps) {
  const copy = SUPPORT_DESK_COPY;
  const needsAction = ticketNeedsAdminAction(ticket);
  const threadMessages = parseSupportThread(ticket.admin_reply, ticket.created_at);
  const hasUnreadClientReply = threadMessages.some(
    (m) => m.sender === 'client' && !m.adminRead
  );

  const timeString =
    ticket.status === 'OPEN'
      ? `Open: ${getSLA(ticket.created_at)}`
      : ticket.status === 'RESOLVED'
        ? `Resolved: ${getSLA(ticket.created_at, ticket.resolved_at)}`
        : `Canceled: ${getSLA(ticket.created_at, ticket.resolved_at)}`;

  const isMediaDrop = ticket.topic.startsWith('Media Drop:');
  const dropParts = isMediaDrop ? ticket.details.split('\n\n') : [];
  const dropHeader = dropParts[0] || '';

  const urlRegex = /(https?:\/\/[^\s]+)/g;
  const dropBody = dropParts[1] || ticket.details;
  const mediaUrls = dropBody.match(urlRegex) || [];
  const cleanBody = dropBody.replace(urlRegex, '').trim();

  return (
    <div
      className={`bg-zinc-950 border rounded-xl overflow-hidden transition-all duration-300 ${
        isExpanded
          ? 'border-zinc-600 shadow-xl'
          : needsAction
            ? 'border-rose-500/25 hover:border-rose-500/45'
            : 'border-zinc-800/80 hover:border-zinc-700'
      }`}
    >
      <div
        onClick={() => onToggleExpand(ticket)}
        className="p-4 flex items-center justify-between cursor-pointer group"
      >
        <div className="flex items-center gap-2.5 pr-4 min-w-0">
          {ticket.status === 'OPEN' && (
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                needsAction ? 'bg-rose-500 animate-pulse' : 'bg-cyan-400'
              }`}
            />
          )}
          <span
            className={`text-sm font-bold truncate ${
              ticket.status === 'CANCELED' ? 'text-zinc-500 line-through' : 'text-white'
            }`}
          >
            {ticket.topic}
          </span>
          {hasUnreadClientReply && (
            <span className="shrink-0 px-1.5 py-0.5 rounded bg-rose-500/15 border border-rose-500/30 text-[9px] font-black uppercase tracking-widest text-rose-400">
              New Reply
            </span>
          )}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="text-[10px] font-mono text-zinc-500 hidden sm:block">{timeString}</span>
          {ticket.status === 'OPEN' && !isExpanded && (
            <div className="opacity-0 group-hover:opacity-100 flex items-center gap-2 transition-all">
              <button
                type="button"
                onClick={(e) => handleCancelTicket(ticket.id, e)}
                className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest text-rose-500 bg-rose-500/10 border border-rose-500/20 px-2 py-1 rounded transition-all hover:bg-rose-500/20 cursor-pointer"
              >
                <Trash2 size={12} /> {copy.ACTIONS.CANCEL}
              </button>

              {isMediaDrop ? (
                <button
                  type="button"
                  onClick={(e) => handleForceClose(ticket.id, e)}
                  className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2 py-1 rounded transition-all hover:bg-indigo-500/20 cursor-pointer"
                >
                  <CheckCircle2 size={12} /> Log &amp; Archive
                </button>
              ) : (
                <button
                  type="button"
                  onClick={(e) => handleProposeResolution(ticket.id, e)}
                  className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest text-emerald-500 bg-emerald-500/10 border border-emerald-500/20 px-2 py-1 rounded transition-all hover:bg-emerald-500/20 cursor-pointer"
                >
                  <CheckCircle2 size={12} /> Propose Close
                </button>
              )}
            </div>
          )}
          {isExpanded ? (
            <ChevronUp size={16} className="text-zinc-500" />
          ) : (
            <ChevronDown size={16} className="text-zinc-500" />
          )}
        </div>
      </div>

      {isExpanded && (
        <div className="p-5 border-t border-zinc-800/70 bg-zinc-900/40">
          <div className="flex flex-col gap-4 mb-6">
            {/* INITIAL CLIENT MESSAGE */}
            <div className="flex justify-start">
              <div className="bg-black border border-zinc-800 rounded-2xl rounded-tl-sm p-4 max-w-[85%] shadow-sm w-full">
                {isMediaDrop ? (
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-2 text-indigo-400 bg-indigo-500/10 px-3 py-1.5 rounded-lg border border-indigo-500/20 w-max shadow-inner">
                      <CloudUpload size={14} />
                      <span className="text-[10px] font-black uppercase tracking-widest">
                        {dropHeader}
                      </span>
                    </div>
                    {cleanBody && (
                      <div className="bg-zinc-900/50 border border-white/5 p-3 rounded-xl border-l-2 border-l-indigo-500/50 shadow-inner">
                        <p className="text-xs text-zinc-300 whitespace-pre-wrap leading-relaxed font-medium">
                          {cleanBody}
                        </p>
                      </div>
                    )}
                    {mediaUrls.length > 0 && (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2">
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

                <span className="text-[9px] text-zinc-500 font-mono mt-3 block uppercase tracking-wider">
                  Client • {new Date(ticket.created_at).toLocaleDateString()} at{' '}
                  {new Date(ticket.created_at).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            </div>

            {/* TWO-WAY THREAD REPLIES */}
            {threadMessages.map((msg, index) => {
              const isClientMsg = msg.sender === 'client';

              if (isClientMsg) {
                return (
                  <div key={msg.id || index} className="flex justify-start">
                    <div className="bg-zinc-950 border border-zinc-700/80 rounded-2xl rounded-tl-sm p-4 max-w-[85%] shadow-sm">
                      <p className="text-sm text-zinc-100 whitespace-pre-wrap leading-relaxed">
                        {msg.text}
                      </p>
                      <span className="text-[9px] text-zinc-500 font-mono mt-2 block uppercase tracking-wider">
                        Client Reply • {new Date(msg.date).toLocaleDateString()} at{' '}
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
                  <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-2xl rounded-tr-sm p-4 max-w-[85%] shadow-[0_0_15px_rgba(6,182,212,0.05)]">
                    <p className="text-sm text-cyan-50 whitespace-pre-wrap leading-relaxed">
                      {msg.text}
                    </p>
                    <div className="flex items-center justify-end mt-2">
                      <span className="text-[9px] text-cyan-500/60 font-mono uppercase tracking-widest flex items-center gap-2">
                        {msg.read ? (
                          <>Read • {new Date(msg.date).toLocaleDateString()}</>
                        ) : (
                          <>
                            Delivered • {new Date(msg.date).toLocaleDateString()}
                            <button
                              type="button"
                              onClick={() => handleRecallMessage(ticket.id, msg.id)}
                              className="text-rose-400 hover:text-rose-300 ml-1 border-l border-cyan-500/30 pl-2 cursor-pointer transition-colors"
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
          </div>

          {ticket.status === 'OPEN' && (
            <div className="flex flex-col gap-3 border-t border-zinc-800/70 pt-4">
              <div className="flex items-center gap-2 overflow-x-auto custom-scrollbar pb-1">
                <span className="text-[9px] font-black text-zinc-500 uppercase tracking-widest shrink-0 flex items-center gap-1.5 mr-1">
                  <Zap size={10} className="text-amber-500" /> Fast Reply:
                </span>
                {QUICK_REPLIES.map((qr) => (
                  <button
                    type="button"
                    key={qr}
                    onClick={() => handleSendReply(ticket.id, qr)}
                    className="shrink-0 px-3 py-1.5 bg-black/40 hover:bg-cyan-500/10 text-zinc-400 hover:text-cyan-400 border border-zinc-800 hover:border-cyan-500/30 rounded-lg text-[10px] font-bold transition-all cursor-pointer"
                  >
                    {qr}
                  </button>
                ))}
              </div>

              <textarea
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && replyText.trim()) {
                    handleSendReply(ticket.id);
                  }
                }}
                placeholder="Draft a response... (Ctrl+Enter to send)"
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-cyan-500/50 resize-none min-h-20"
              />

              <div className="flex flex-wrap items-center justify-between gap-2 mt-1">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={(e) => handleCancelTicket(ticket.id, e)}
                    className="flex items-center gap-2 bg-zinc-900 hover:bg-rose-500/10 border border-zinc-800 hover:border-rose-500/30 text-zinc-400 hover:text-rose-400 px-3.5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-colors cursor-pointer"
                  >
                    <Trash2 size={13} /> {copy.ACTIONS.CANCEL}
                  </button>

                  {isMediaDrop ? (
                    <button
                      type="button"
                      onClick={(e) => handleForceClose(ticket.id, e)}
                      className="flex items-center gap-2 bg-zinc-900 hover:bg-indigo-500/10 border border-zinc-800 hover:border-indigo-500/30 text-zinc-400 hover:text-indigo-400 px-3.5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-colors cursor-pointer"
                    >
                      <CheckCircle2 size={13} /> Log &amp; Archive
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => handleProposeResolution(ticket.id, e)}
                      className="flex items-center gap-2 bg-zinc-900 hover:bg-emerald-500/10 border border-zinc-800 hover:border-emerald-500/30 text-zinc-400 hover:text-emerald-400 px-3.5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-colors cursor-pointer"
                    >
                      <CheckCircle2 size={13} /> Propose Close
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleSendReply(ticket.id)}
                  disabled={isReplying || !replyText.trim()}
                  className={DASHBOARD_UI.CONTROL.BTN_PRIMARY}
                >
                  <Send size={13} />
                  {isReplying ? copy.ACTIONS.SENDING : copy.ACTIONS.SEND}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
