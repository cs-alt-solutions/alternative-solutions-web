/* src/components/dashboard/support-desk/TriageSidebar.tsx */
'use client';

import React from 'react';
import { Search, Store, LayoutGrid, MessageSquare, Layers } from 'lucide-react';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';
import { SUPPORT_DESK_V2_COPY } from '@/config/dashboard/supportDesk';
import {
  getCategoryConfig,
  getSLA,
  parseSupportThread,
  ticketNeedsAdminAction,
} from './triageHelpers';

interface TriageSidebarProps {
  tickets: any[];
  workspaces: Array<{ id: string; name: string; count: number }>;
  selectedClientFilter: string;
  onSelectClientFilter: (clientId: string) => void;
  boardView: 'ALL' | 'COMMS' | 'ASSETS';
  onChangeBoardView: (view: 'ALL' | 'COMMS' | 'ASSETS') => void;
  search: string;
  onSearchChange: (val: string) => void;
  selectedTicketId: string | null;
  onSelectTicket: (ticket: any) => void;
}

export default function TriageSidebar({
  tickets,
  workspaces,
  selectedClientFilter,
  onSelectClientFilter,
  boardView,
  onChangeBoardView,
  search,
  onSearchChange,
  selectedTicketId,
  onSelectTicket,
}: TriageSidebarProps) {
  const copy = SUPPORT_DESK_V2_COPY;

  return (
    <div className={`${DASHBOARD_UI.PANEL_FLUSH} flex flex-col lg:h-[calc(100vh-235px)] lg:min-h-130`}>
      {/* SEARCH + FILTERS */}
      <div className="p-3.5 border-b border-zinc-800/70 space-y-2.5 bg-zinc-950/80">
        <div className="relative">
          <Search
            size={13}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={copy.LABELS.SEARCH_PLACEHOLDER}
            className="w-full bg-zinc-900/70 border border-zinc-800 focus:border-cyan-500/50 rounded-lg pl-8 pr-3 py-2 text-xs text-white placeholder:text-zinc-600 outline-none transition-colors"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedClientFilter}
            onChange={(e) => onSelectClientFilter(e.target.value)}
            className="flex-1 min-w-36 bg-zinc-900/80 border border-zinc-800 focus:border-cyan-500/50 rounded-lg px-2.5 py-1.5 text-[11px] font-mono text-zinc-200 outline-none cursor-pointer"
          >
            <option value="ALL">{copy.LABELS.ALL_WORKSPACES}</option>
            {workspaces.map((ws) => (
              <option key={ws.id} value={ws.id}>
                {ws.name} ({ws.count})
              </option>
            ))}
          </select>

          <div className="inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-zinc-900 border border-zinc-800 shrink-0">
            {(
              [
                { id: 'ALL', label: copy.VIEWS.ALL, icon: Layers },
                { id: 'COMMS', label: copy.VIEWS.COMMS, icon: MessageSquare },
                { id: 'ASSETS', label: copy.VIEWS.ASSETS, icon: LayoutGrid },
              ] as const
            ).map((opt) => {
              const Icon = opt.icon;
              const active = boardView === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeBoardView(opt.id)}
                  className={`flex items-center gap-1 px-2 py-1 rounded-md text-[9px] font-mono uppercase tracking-wider transition-colors cursor-pointer ${
                    active
                      ? 'bg-cyan-500/15 text-cyan-400 font-bold'
                      : 'text-zinc-500 hover:text-zinc-200'
                  }`}
                >
                  <Icon size={10} />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* FLAT TICKET LIST */}
      <div className="flex-1 overflow-y-auto custom-scrollbar divide-y divide-zinc-800/60">
        {tickets.length === 0 ? (
          <div className="p-8 text-center text-xs font-mono text-zinc-500 uppercase tracking-widest">
            {copy.LABELS.EMPTY_FILTERED}
          </div>
        ) : (
          tickets.map((ticket) => {
            const isSelected = selectedTicketId === ticket.id;
            const isMediaDrop = String(ticket.topic || '').startsWith('Media Drop:');
            const displayCategory = isMediaDrop
              ? 'Asset Deliveries'
              : ticket.category || 'General';
            const catConfig = getCategoryConfig(displayCategory);
            const needsAction = ticketNeedsAdminAction(ticket);
            const msgs = parseSupportThread(ticket.admin_reply, ticket.created_at);
            const hasUnreadClientReply = msgs.some(
              (m) => m.sender === 'client' && !m.adminRead
            );

            const lastPreview =
              msgs.length > 0
                ? msgs[msgs.length - 1].text
                : ticket.details || '';

            return (
              <button
                key={ticket.id}
                type="button"
                onClick={() => onSelectTicket(ticket)}
                className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer flex flex-col gap-1.5 border-l-2 ${
                  isSelected
                    ? 'bg-zinc-900/90 border-l-cyan-400'
                    : needsAction
                      ? 'bg-zinc-950/40 hover:bg-zinc-900/50 border-l-rose-500/70'
                      : 'bg-transparent hover:bg-zinc-900/40 border-l-transparent'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    {ticket.status === 'OPEN' && (
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          needsAction ? 'bg-rose-500 animate-pulse' : 'bg-cyan-400/70'
                        }`}
                      />
                    )}
                    <Store size={11} className="text-zinc-500 shrink-0" />
                    <span className="text-[11px] font-bold text-zinc-300 truncate">
                      {ticket.business_name}
                    </span>
                  </div>

                  <span className="text-[10px] font-mono text-zinc-500 shrink-0">
                    {getSLA(ticket.created_at, ticket.resolved_at)}
                  </span>
                </div>

                <p
                  className={`text-xs font-bold truncate ${
                    ticket.status === 'CANCELED'
                      ? 'text-zinc-500 line-through'
                      : isSelected
                        ? 'text-white'
                        : 'text-zinc-100'
                  }`}
                >
                  {ticket.topic}
                </p>

                {lastPreview && (
                  <p className="text-[11px] text-zinc-500 truncate">{lastPreview}</p>
                )}

                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider border ${catConfig.bg} ${catConfig.text} ${catConfig.border}`}
                  >
                    <catConfig.icon size={10} />
                    <span>{displayCategory}</span>
                  </span>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {hasUnreadClientReply && (
                      <span className="px-1.5 py-0.5 rounded bg-rose-500/15 border border-rose-500/30 text-[8px] font-black uppercase tracking-widest text-rose-400">
                        {copy.LABELS.NEW_REPLY_BADGE}
                      </span>
                    )}
                    {msgs.length > 0 && (
                      <span className="text-[10px] font-mono text-zinc-600">
                        {msgs.length + (ticket.details?.trim() ? 1 : 0)} msg
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
