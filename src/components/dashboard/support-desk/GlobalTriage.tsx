/* src/components/dashboard/support-desk/GlobalTriage.tsx */
'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { supabase } from '@/utils/supabase';
import {
  CheckCircle2,
  Inbox,
  CheckSquare,
  RefreshCw,
  XCircle,
  Plus,
  MessageSquare,
} from 'lucide-react';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';
import { SUPPORT_DESK_V2_COPY } from '@/config/dashboard/supportDesk';
import {
  getLastActivityTimestamp,
  parseSupportThread,
  ticketNeedsAdminAction,
} from './triageHelpers';
import TriageSidebar from './TriageSidebar';
import TicketThread from './TicketThread';
import NewAdminMessageModal from './NewAdminMessageModal';
import {
  replyToSupportTicketAsAdmin,
  recallAdminReply,
  updateTicketStatusAsAdmin,
  reopenSupportTicketAsAdmin,
  deleteSupportTicketAsAdmin,
  markSupportThreadRead,
} from '@/app/actions/support';

interface StorefrontOption {
  id: string;
  business_name: string;
  status?: string | null;
}

export default function GlobalTriage({
  storefronts = [],
}: {
  storefronts?: StorefrontOption[];
}) {
  const [tickets, setTickets] = useState<any[]>([]);
  const [storeList, setStoreList] = useState<StorefrontOption[]>(storefronts);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [activeTab, setActiveTab] = useState<'OPEN' | 'RESOLVED' | 'CANCELED'>('OPEN');
  const [selectedClientFilter, setSelectedClientFilter] = useState<string>('ALL');
  const [boardView, setBoardView] = useState<'ALL' | 'COMMS' | 'ASSETS'>('ALL');
  const [search, setSearch] = useState('');

  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState<Record<string, string>>({});
  const [isReplying, setIsReplying] = useState<string | null>(null);
  const [mutatingTicketId, setMutatingTicketId] = useState<string | null>(null);
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);

  const copy = SUPPORT_DESK_V2_COPY;

  const fetchTickets = useCallback(async () => {
    setIsRefreshing(true);

    const [{ data: ticketsData }, { data: storesData }] = await Promise.all([
      supabase.from('support_tickets').select('*').order('created_at', { ascending: false }),
      storefronts.length > 0
        ? Promise.resolve({ data: storefronts })
        : supabase
            .from('storefronts')
            .select('id, business_name, status')
            .eq('is_template', false)
            .not('status', 'in', '("PENDING","CANCELED")')
            .order('business_name', { ascending: true }),
    ]);

    const resolvedStores = (storesData || []) as StorefrontOption[];
    if (resolvedStores.length > 0) setStoreList(resolvedStores);

    const storefrontMap: Record<string, string> = {};
    for (const s of resolvedStores) storefrontMap[s.id] = s.business_name;

    if (ticketsData && ticketsData.length > 0) {
      const missingIds = [
        ...new Set(
          ticketsData
            .map((t) => t.storefront_id)
            .filter((id) => id && !storefrontMap[id])
        ),
      ];
      if (missingIds.length > 0) {
        const { data: extraStores } = await supabase
          .from('storefronts')
          .select('id, business_name')
          .in('id', missingIds);
        for (const s of extraStores || []) storefrontMap[s.id] = s.business_name;
      }

      const enriched = ticketsData.map((t) => ({
        ...t,
        business_name: storefrontMap[t.storefront_id] || 'Unknown Client',
      }));
      setTickets(enriched);
    } else {
      setTickets([]);
    }

    setIsLoading(false);
    setIsRefreshing(false);
  }, [storefronts]);

  useEffect(() => {
    fetchTickets();
    const channel = supabase
      .channel('hq-support-triage-v2')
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

  const counts = useMemo(() => {
    const openTickets = tickets.filter((t) => t.status === 'OPEN');
    const needsAction = openTickets.filter((t) => ticketNeedsAdminAction(t)).length;
    const resolved = tickets.filter((t) => t.status === 'RESOLVED').length;
    const canceled = tickets.filter((t) => t.status === 'CANCELED').length;
    return { open: openTickets.length, needsAction, resolved, canceled };
  }, [tickets]);

  const statusTickets = useMemo(
    () => tickets.filter((t) => t.status === activeTab),
    [tickets, activeTab]
  );

  const workspacesInTab = useMemo(() => {
    const map = new Map<string, { id: string; name: string; count: number }>();
    for (const t of statusTickets) {
      if (!t.storefront_id) continue;
      const existing = map.get(t.storefront_id);
      if (existing) existing.count += 1;
      else map.set(t.storefront_id, { id: t.storefront_id, name: t.business_name, count: 1 });
    }
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [statusTickets]);

  const visibleTickets = useMemo(() => {
    const term = search.trim().toLowerCase();

    return statusTickets
      .filter((t) => {
        if (selectedClientFilter !== 'ALL' && t.storefront_id !== selectedClientFilter) {
          return false;
        }
        const isAsset = String(t.topic || '').startsWith('Media Drop:');
        if (boardView === 'COMMS' && isAsset) return false;
        if (boardView === 'ASSETS' && !isAsset) return false;

        if (!term) return true;
        return (
          String(t.business_name || '').toLowerCase().includes(term) ||
          String(t.topic || '').toLowerCase().includes(term) ||
          String(t.category || '').toLowerCase().includes(term) ||
          String(t.details || '').toLowerCase().includes(term)
        );
      })
      .sort((a, b) => {
        const aUrgent = ticketNeedsAdminAction(a) ? 1 : 0;
        const bUrgent = ticketNeedsAdminAction(b) ? 1 : 0;
        if (bUrgent !== aUrgent) return bUrgent - aUrgent;
        return getLastActivityTimestamp(b) - getLastActivityTimestamp(a);
      });
  }, [statusTickets, selectedClientFilter, boardView, search]);

  const activeTicket = useMemo(() => {
    if (!selectedTicketId) return null;
    return visibleTickets.find((t) => t.id === selectedTicketId) || null;
  }, [visibleTickets, selectedTicketId]);

  const handleSelectTicket = async (ticket: any) => {
    setSelectedTicketId(ticket.id);

    if (ticket.admin_reply) {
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
    const res = await replyToSupportTicketAsAdmin(ticketId, adminMessage);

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

  const handleRecallMessage = async (ticketId: string, messageId: string) => {
    if (!window.confirm(copy.LABELS.UNSEND_CONFIRM)) return;
    const res = await recallAdminReply(ticketId, messageId);
    if (res.success) {
      setTickets((prev) =>
        prev.map((t) => (t.id === ticketId ? { ...t, admin_reply: res.adminReply ?? null } : t))
      );
    }
  };

  const handleComplete = async (ticketId: string) => {
    setMutatingTicketId(ticketId);
    const res = await updateTicketStatusAsAdmin(ticketId, 'RESOLVED');
    setMutatingTicketId(null);
    if (!res.success) {
      alert(res.error || 'Could not complete ticket.');
      return;
    }
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId ? { ...t, status: 'RESOLVED', resolved_at: res.resolvedAt } : t
      )
    );
    setSelectedTicketId(null);
  };

  const handleReopen = async (ticketId: string) => {
    setMutatingTicketId(ticketId);
    const res = await reopenSupportTicketAsAdmin(ticketId);
    setMutatingTicketId(null);
    if (!res.success) {
      alert(res.error || 'Could not reopen ticket.');
      return;
    }
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? { ...t, status: 'OPEN', resolved_at: null, cancel_reason: null }
          : t
      )
    );
    setActiveTab('OPEN');
    setSelectedTicketId(ticketId);
  };

  const handleCancel = async (ticketId: string) => {
    const reason = window.prompt(copy.LABELS.CANCEL_PROMPT);
    if (reason === null) return;
    const finalReason = reason.trim() || 'Admin Override';

    setMutatingTicketId(ticketId);
    const res = await updateTicketStatusAsAdmin(ticketId, 'CANCELED', finalReason);
    setMutatingTicketId(null);
    if (!res.success) {
      alert(res.error || 'Could not cancel ticket.');
      return;
    }
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? { ...t, status: 'CANCELED', resolved_at: res.resolvedAt, cancel_reason: finalReason }
          : t
      )
    );
    setSelectedTicketId(null);
  };

  const handleDelete = async (ticketId: string) => {
    if (!window.confirm(copy.LABELS.DELETE_CONFIRM)) return;
    setMutatingTicketId(ticketId);
    const res = await deleteSupportTicketAsAdmin(ticketId);
    setMutatingTicketId(null);
    if (!res.success) {
      alert(res.error || 'Could not delete ticket.');
      return;
    }
    setTickets((prev) => prev.filter((t) => t.id !== ticketId));
    setSelectedTicketId(null);
  };

  const handleTabSwitch = (nextTab: 'OPEN' | 'RESOLVED' | 'CANCELED') => {
    setActiveTab(nextTab);
    setSelectedClientFilter('ALL');
    setSelectedTicketId(null);
  };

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
    <div className="space-y-4">
      {/* TOP TOOLBAR: STATUS TABS + NEW MESSAGE + SYNC */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-zinc-950 border border-zinc-800/80">
          <button
            type="button"
            onClick={() => handleTabSwitch('OPEN')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[10px] font-mono uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'OPEN'
                ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 font-bold'
                : 'text-zinc-400 hover:text-white border border-transparent'
            }`}
          >
            <Inbox size={12} />
            <span>
              {copy.TABS.OPEN} ({counts.open})
            </span>
            {counts.needsAction > 0 && (
              <span className="ml-0.5 px-1.5 py-0.2 rounded-full bg-rose-500/20 border border-rose-500/35 text-rose-400 text-[9px] font-black">
                {counts.needsAction}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => handleTabSwitch('RESOLVED')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[10px] font-mono uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'RESOLVED'
                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-bold'
                : 'text-zinc-400 hover:text-white border border-transparent'
            }`}
          >
            <CheckSquare size={12} />
            <span>
              {copy.TABS.RESOLVED} ({counts.resolved})
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleTabSwitch('CANCELED')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[10px] font-mono uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'CANCELED'
                ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30 font-bold'
                : 'text-zinc-400 hover:text-white border border-transparent'
            }`}
          >
            <XCircle size={12} />
            <span>
              {copy.TABS.CANCELED} ({counts.canceled})
            </span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsNewModalOpen(true)}
            className={DASHBOARD_UI.CONTROL.BTN_PRIMARY}
          >
            <Plus size={13} />
            <span>{copy.ACTIONS.NEW_MESSAGE}</span>
          </button>

          <button
            type="button"
            onClick={fetchTickets}
            disabled={isRefreshing}
            className={DASHBOARD_UI.CONTROL.BTN_SECONDARY}
          >
            <RefreshCw size={12} className={isRefreshing ? 'animate-spin' : ''} />
            <span>{copy.ACTIONS.SYNC}</span>
          </button>
        </div>
      </div>

      {/* SPLIT INBOX OR EMPTY STATE */}
      {statusTickets.length === 0 ? (
        <div className="border border-dashed border-zinc-800 rounded-2xl p-16 flex flex-col items-center justify-center text-center bg-zinc-950/40">
          <CheckCircle2 size={32} className="text-zinc-700 mb-3" />
          <p className="text-zinc-500 font-mono text-xs uppercase tracking-widest">
            {activeTab === 'OPEN'
              ? copy.LABELS.EMPTY_OPEN
              : activeTab === 'RESOLVED'
                ? copy.LABELS.EMPTY_RESOLVED
                : copy.LABELS.EMPTY_CANCELED}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* LEFT RAIL: TICKET LIST (HIDDEN ON MOBILE WHEN A THREAD IS OPEN) */}
          <div className={`lg:col-span-5 ${activeTicket ? 'hidden lg:block' : 'block'}`}>
            <TriageSidebar
              tickets={visibleTickets}
              workspaces={workspacesInTab}
              selectedClientFilter={selectedClientFilter}
              onSelectClientFilter={setSelectedClientFilter}
              boardView={boardView}
              onChangeBoardView={setBoardView}
              search={search}
              onSearchChange={setSearch}
              selectedTicketId={activeTicket?.id || null}
              onSelectTicket={handleSelectTicket}
            />
          </div>

          {/* RIGHT PANE: FOCUSED CONVERSATION THREAD */}
          <div className={`lg:col-span-7 ${activeTicket ? 'block' : 'hidden lg:block'}`}>
            {activeTicket ? (
              <TicketThread
                ticket={activeTicket}
                replyText={replyText[activeTicket.id] || ''}
                setReplyText={(val) =>
                  setReplyText((prev) => ({ ...prev, [activeTicket.id]: val }))
                }
                isReplying={isReplying === activeTicket.id}
                isMutatingStatus={mutatingTicketId === activeTicket.id}
                onBackMobile={() => setSelectedTicketId(null)}
                onSendReply={handleSendReply}
                onRecallMessage={handleRecallMessage}
                onComplete={handleComplete}
                onReopen={handleReopen}
                onCancel={handleCancel}
                onDelete={handleDelete}
              />
            ) : (
              <div
                className={`${DASHBOARD_UI.PANEL} lg:h-[calc(100vh-235px)] lg:min-h-130 flex flex-col items-center justify-center text-center gap-3`}
              >
                <MessageSquare size={28} className="text-zinc-700" />
                <p className="text-xs font-mono text-zinc-500 uppercase tracking-widest max-w-xs">
                  {copy.LABELS.SELECT_PROMPT}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      <NewAdminMessageModal
        isOpen={isNewModalOpen}
        storefronts={storeList}
        defaultStorefrontId={selectedClientFilter !== 'ALL' ? selectedClientFilter : null}
        onClose={() => setIsNewModalOpen(false)}
        onCreated={(newTicket) => {
          setTickets((prev) => [newTicket, ...prev.filter((t) => t.id !== newTicket.id)]);
          setActiveTab('OPEN');
          setSelectedClientFilter('ALL');
          setBoardView('ALL');
          setSelectedTicketId(newTicket.id);
        }}
      />
    </div>
  );
}
