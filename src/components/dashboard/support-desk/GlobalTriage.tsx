/* src/components/dashboard/support-desk/GlobalTriage.tsx */
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/utils/supabase';
import {
  CheckCircle2,
  Inbox,
  CheckSquare,
  RefreshCw,
  XCircle,
  LayoutGrid,
  MessageSquare,
} from 'lucide-react';
import { SUPPORT_DESK_COPY } from '@/config/dashboard';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';
import {
  getCategoryConfig,
  parseSupportThread,
  ticketNeedsAdminAction,
} from './triageHelpers';
import TriageSidebar from './TriageSidebar';
import TicketThread from './TicketThread';
import {
  replyToSupportTicketAsAdmin,
  recallAdminReply,
  updateTicketStatusAsAdmin,
  markSupportThreadRead,
} from '@/app/actions/support';

export default function GlobalTriage() {
  const [tickets, setTickets] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'OPEN' | 'RESOLVED' | 'CANCELED'>('OPEN');

  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [boardView, setBoardView] = useState<'COMMS' | 'ASSETS'>('COMMS');
  const [replyText, setReplyText] = useState<Record<string, string>>({});
  const [isReplying, setIsReplying] = useState<string | null>(null);
  const [expandedTicketId, setExpandedTicketId] = useState<string | null>(null);

  const copy = SUPPORT_DESK_COPY;

  const fetchTickets = useCallback(async () => {
    setIsRefreshing(true);
    const { data: ticketsData } = await supabase
      .from('support_tickets')
      .select('*')
      .order('created_at', { ascending: false });

    if (ticketsData && ticketsData.length > 0) {
      const storefrontIds = [...new Set(ticketsData.map((t) => t.storefront_id))];
      const { data: storefrontsData } = await supabase
        .from('storefronts')
        .select('id, business_name')
        .in('id', storefrontIds);

      const storefrontMap = storefrontsData?.reduce((acc: Record<string, string>, curr: any) => {
        acc[curr.id] = curr.business_name;
        return acc;
      }, {});

      const enrichedTickets = ticketsData.map((t) => ({
        ...t,
        business_name: storefrontMap?.[t.storefront_id] || 'Unknown Client',
      }));
      setTickets(enrichedTickets);

      setSelectedClientId((prev) => prev || enrichedTickets[0]?.storefront_id || null);
    } else {
      setTickets([]);
      setSelectedClientId(null);
    }
    setIsLoading(false);
    setIsRefreshing(false);
  }, []);

  useEffect(() => {
    fetchTickets();
    const channel = supabase
      .channel('hq-support-triage')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'support_tickets' },
        () => {
          fetchTickets();
        }
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchTickets]);

  const handleToggleExpand = async (ticket: any) => {
    const nextId = expandedTicketId === ticket.id ? null : ticket.id;
    setExpandedTicketId(nextId);

    if (nextId && ticket.admin_reply) {
      const msgs = parseSupportThread(ticket.admin_reply, ticket.created_at);
      if (msgs.some((m) => m.sender === 'client' && !m.adminRead)) {
        const res = await markSupportThreadRead(ticket.id, 'admin');
        if (res.success && res.adminReply) {
          setTickets((prev) =>
            prev.map((t) => (t.id === ticket.id ? { ...t, admin_reply: res.adminReply } : t))
          );
        }
      }
    }
  };

  const handleSendReply = async (ticketId: string, overrideText?: string) => {
    const adminMessage = (overrideText || replyText[ticketId] || '').trim();
    if (!adminMessage) return;

    setIsReplying(ticketId);
    const res = await replyToSupportTicketAsAdmin(ticketId, adminMessage, {
      isResolutionRequest: false,
    });

    if (res.success && res.adminReply) {
      setTickets((prev) =>
        prev.map((t) => (t.id === ticketId ? { ...t, admin_reply: res.adminReply } : t))
      );
      if (!overrideText) {
        setReplyText((prev) => ({ ...prev, [ticketId]: '' }));
      }
    } else if (res.error) {
      alert(res.error);
    }

    setIsReplying(null);
  };

  const handleProposeResolution = async (ticketId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const resolutionText =
      'I believe we have this fully resolved! If everything looks good on your end, go ahead and close out this ticket below. If you still need help, just drop another reply and we will keep working on it.';

    const res = await replyToSupportTicketAsAdmin(ticketId, resolutionText, {
      isResolutionRequest: true,
    });

    if (res.success && res.adminReply) {
      setTickets((prev) =>
        prev.map((t) => (t.id === ticketId ? { ...t, admin_reply: res.adminReply } : t))
      );
    }
  };

  const handleRecallMessage = async (ticketId: string, messageId: string) => {
    if (!window.confirm('Recall this message before the client reads it?')) return;
    const res = await recallAdminReply(ticketId, messageId);
    if (res.success) {
      setTickets((prev) =>
        prev.map((t) => (t.id === ticketId ? { ...t, admin_reply: res.adminReply ?? null } : t))
      );
    }
  };

  const handleCancelTicket = async (ticketId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const reason = window.prompt("Enter cancellation reason (e.g., 'Just testing'):");
    if (reason === null) return;

    const finalReason = reason.trim() || 'Admin Override';
    const res = await updateTicketStatusAsAdmin(ticketId, 'CANCELED', finalReason);
    if (res.success) {
      setTickets((prev) =>
        prev.map((t) =>
          t.id === ticketId
            ? { ...t, status: 'CANCELED', resolved_at: res.resolvedAt, cancel_reason: finalReason }
            : t
        )
      );
      if (expandedTicketId === ticketId) setExpandedTicketId(null);
    }
  };

  const handleForceClose = async (ticketId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const res = await updateTicketStatusAsAdmin(ticketId, 'RESOLVED');
    if (res.success) {
      setTickets((prev) =>
        prev.map((t) =>
          t.id === ticketId ? { ...t, status: 'RESOLVED', resolved_at: res.resolvedAt } : t
        )
      );
      if (expandedTicketId === ticketId) setExpandedTicketId(null);
    }
  };

  const filteredTickets = tickets.filter((t) => t.status === activeTab);
  const clientsWithTickets = [...new Set(filteredTickets.map((t) => t.storefront_id))];

  const sortedClients = clientsWithTickets.sort((a, b) => {
    const aTickets = tickets.filter((t) => t.storefront_id === a);
    const bTickets = tickets.filter((t) => t.storefront_id === b);
    const aNeedsAction = aTickets.filter((t) => ticketNeedsAdminAction(t)).length;
    const bNeedsAction = bTickets.filter((t) => ticketNeedsAdminAction(t)).length;

    if (bNeedsAction !== aNeedsAction) return bNeedsAction - aNeedsAction;
    const aPending = aTickets.filter((t) => t.status === 'OPEN' && !ticketNeedsAdminAction(t)).length;
    const bPending = bTickets.filter((t) => t.status === 'OPEN' && !ticketNeedsAdminAction(t)).length;
    return bPending - aPending;
  });

  const effectiveClientId =
    selectedClientId && clientsWithTickets.includes(selectedClientId)
      ? selectedClientId
      : sortedClients[0] || null;

  const activeClientTickets = filteredTickets.filter((t) => t.storefront_id === effectiveClientId);
  const commsTickets = activeClientTickets.filter((t) => !t.topic.startsWith('Media Drop:'));
  const assetTickets = activeClientTickets
    .filter((t) => t.topic.startsWith('Media Drop:'))
    .map((t) => ({ ...t, category: 'Asset Deliveries' }));

  const displayTickets = boardView === 'COMMS' ? commsTickets : assetTickets;

  const groupedTickets = displayTickets.reduce((acc: Record<string, any[]>, ticket) => {
    const cat = ticket.category || 'General';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(ticket);
    return acc;
  }, {});

  if (isLoading) {
    return (
      <div className="border border-dashed border-zinc-800 rounded-2xl p-12 text-center">
        <p className="text-cyan-400 font-mono text-xs uppercase tracking-widest animate-pulse">
          Syncing Support Desk...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-in fade-in duration-300">
      {/* STATUS TABS + SYNC BAR (NO DUPLICATE PAGE HEADER) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-zinc-950 border border-zinc-800/80">
          <button
            type="button"
            onClick={() => {
              setActiveTab('OPEN');
              setSelectedClientId(null);
              setExpandedTicketId(null);
            }}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[10px] font-mono uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'OPEN'
                ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30 font-bold'
                : 'text-zinc-400 hover:text-white border border-transparent'
            }`}
          >
            <Inbox size={12} /> {copy.TABS.OPEN} ({tickets.filter((t) => t.status === 'OPEN').length})
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('RESOLVED');
              setSelectedClientId(null);
              setExpandedTicketId(null);
            }}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[10px] font-mono uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'RESOLVED'
                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-bold'
                : 'text-zinc-400 hover:text-white border border-transparent'
            }`}
          >
            <CheckSquare size={12} /> {copy.TABS.RESOLVED}
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('CANCELED');
              setSelectedClientId(null);
              setExpandedTicketId(null);
            }}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[10px] font-mono uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'CANCELED'
                ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30 font-bold'
                : 'text-zinc-400 hover:text-white border border-transparent'
            }`}
          >
            <XCircle size={12} /> {copy.TABS.CANCELED}
          </button>
        </div>

        <button
          type="button"
          onClick={fetchTickets}
          disabled={isRefreshing}
          className={DASHBOARD_UI.CONTROL.BTN_SECONDARY}
        >
          <RefreshCw size={12} className={isRefreshing ? 'animate-spin' : ''} /> {copy.ACTIONS.SYNC}
        </button>
      </div>

      {filteredTickets.length === 0 ? (
        <div className="border border-dashed border-zinc-800 rounded-2xl p-16 flex flex-col items-center justify-center text-center bg-zinc-950/40">
          <CheckCircle2 size={32} className="text-zinc-700 mb-4" />
          <p className="text-zinc-500 font-mono text-xs uppercase tracking-widest">
            {activeTab === 'OPEN'
              ? copy.EMPTY_STATES.OPEN
              : activeTab === 'RESOLVED'
                ? copy.EMPTY_STATES.RESOLVED
                : copy.EMPTY_STATES.CANCELED}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <TriageSidebar
            sortedClients={sortedClients}
            tickets={tickets}
            selectedClientId={effectiveClientId}
            setSelectedClientId={setSelectedClientId}
            setExpandedTicketId={setExpandedTicketId}
          />

          <div className="lg:col-span-8 flex flex-col gap-5">
            {!effectiveClientId ? (
              <div className="p-12 text-center text-zinc-600 border border-dashed border-zinc-800 rounded-2xl">
                Select a workspace to view their board.
              </div>
            ) : (
              <>
                <div className="flex gap-2 border-b border-zinc-800/70 pb-3">
                  <button
                    type="button"
                    onClick={() => setBoardView('COMMS')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer ${
                      boardView === 'COMMS'
                        ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                        : 'text-zinc-500 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <MessageSquare size={14} /> Requests ({commsTickets.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setBoardView('ASSETS')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer ${
                      boardView === 'ASSETS'
                        ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                        : 'text-zinc-500 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <LayoutGrid size={14} /> Asset Vault Drops ({assetTickets.length})
                  </button>
                </div>

                {displayTickets.length === 0 ? (
                  <div className="p-8 text-center text-zinc-600 border border-dashed border-zinc-800 rounded-2xl text-[10px] font-mono uppercase tracking-widest">
                    No active items in this view.
                  </div>
                ) : (
                  Object.entries(groupedTickets).map(([category, categoryTickets]) => {
                    const config = getCategoryConfig(category);
                    return (
                      <div key={category} className="flex flex-col gap-3">
                        <div className="flex items-center gap-3 border-b border-zinc-800/60 pb-2">
                          <span
                            className={`inline-flex items-center justify-center px-2.5 py-1 rounded text-[9px] font-black uppercase border ${config.bg} ${config.text} ${config.border}`}
                          >
                            <config.icon size={12} className="mr-1.5" /> {category} (
                            {categoryTickets.length})
                          </span>
                        </div>

                        {categoryTickets.map((ticket: any) => (
                          <TicketThread
                            key={ticket.id}
                            ticket={ticket}
                            isExpanded={expandedTicketId === ticket.id}
                            onToggleExpand={handleToggleExpand}
                            replyText={replyText[ticket.id] || ''}
                            setReplyText={(val) =>
                              setReplyText((prev) => ({ ...prev, [ticket.id]: val }))
                            }
                            isReplying={isReplying === ticket.id}
                            handleSendReply={handleSendReply}
                            handleProposeResolution={handleProposeResolution}
                            handleRecallMessage={handleRecallMessage}
                            handleCancelTicket={handleCancelTicket}
                            handleForceClose={handleForceClose}
                          />
                        ))}
                      </div>
                    );
                  })
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
