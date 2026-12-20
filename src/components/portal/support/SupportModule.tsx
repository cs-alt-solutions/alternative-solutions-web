/* src/components/portal/support/SupportModule.tsx */
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { AlertTriangle, Bell, Clock, MessageSquare, Plus } from 'lucide-react';
import { PORTAL_COPY } from '@/config/clients/portal';
import { supabase } from '@/utils/supabase';
import { isAdminEmail } from '@/utils/portal';
import { parseSupportThread } from '@/lib/support-thread';
import { getPortalTheme } from '../core/theme';
import PortalPageHeader from '../core/PortalPageHeader';
import PushAlertToggle from '@/components/core/PushAlertToggle';
import type { SupportTicket } from './types';
import SupportComposeForm from './SupportComposeForm';
import SupportTicketInbox from './SupportTicketInbox';
import {
  createClientSupportTicket,
  replyToSupportTicketAsClient,
  resolveSupportTicketAsClient,
  markSupportThreadRead,
} from '@/app/actions/support';

export default function SupportModule({ clientId }: { clientId: string }) {
  const currentTheme = getPortalTheme(clientId);
  const copy = PORTAL_COPY.support;

  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [priority, setPriority] = useState(copy.categories[0].label);
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [activeTab, setActiveTab] = useState<'OPEN' | 'CLOSED'>('OPEN');
  const [expandedTicketId, setExpandedTicketId] = useState<string | null>(null);
  const [replyingTicketId, setReplyingTicketId] = useState<string | null>(null);

  const fetchTickets = useCallback(async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const isAdmin = isAdminEmail(user?.email);

    const { data } = await supabase
      .from('support_tickets')
      .select('*')
      .eq('storefront_id', clientId)
      .order('created_at', { ascending: false });

    if (data) {
      const processed: SupportTicket[] = data.map((ticket: SupportTicket) => {
        if (!isAdmin && ticket.admin_reply && ticket.status === 'OPEN') {
          const replies = parseSupportThread(ticket.admin_reply, ticket.created_at);
          if (replies.some((r) => r.sender === 'admin' && !r.read)) {
            markSupportThreadRead(ticket.id, 'client', clientId).catch(() => {});
            const marked = JSON.stringify(
              replies.map((r) => (r.sender === 'admin' ? { ...r, read: true } : r))
            );
            return { ...ticket, admin_reply: marked };
          }
        }
        return ticket;
      });

      setTickets(processed);
      setExpandedTicketId((prev) => prev || processed.find((t) => t.status === 'OPEN')?.id || null);
    }
  }, [clientId]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const topicParam = params.get('topic');
    if (topicParam && copy.topics.includes(topicParam)) {
      setSubject(topicParam);
      setIsComposeOpen(true);
    }

    fetchTickets();

    const channel = supabase
      .channel(`portal-support-${clientId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'support_tickets',
          filter: `storefront_id=eq.${clientId}`,
        },
        () => {
          fetchTickets();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [clientId, fetchTickets, copy.topics]);

  const handleSendTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject || !message.trim()) return;

    setIsSending(true);
    try {
      const res = await createClientSupportTicket(clientId, {
        category: priority,
        topic: subject,
        details: message.trim(),
      });

      if (!res.success || !res.ticket) {
        throw new Error(res.error || 'Insert failed');
      }

      setTickets((prev) => {
        if (prev.some((t) => t.id === res.ticket.id)) return prev;
        return [res.ticket as SupportTicket, ...prev];
      });
      setIsSent(true);
      setSubject('');
      setMessage('');
      setActiveTab('OPEN');
      setExpandedTicketId(res.ticket.id);

      setTimeout(() => {
        setIsSent(false);
        setIsComposeOpen(false);
      }, 900);
    } catch (error: any) {
      console.error('Failed to send ticket:', error);
      alert(error?.message || 'Transmission failed. Please check your connection and try again.');
    } finally {
      setIsSending(false);
    }
  };

  const handleClientReply = async (ticketId: string, text: string): Promise<boolean> => {
    setReplyingTicketId(ticketId);
    const res = await replyToSupportTicketAsClient(clientId, ticketId, text);
    setReplyingTicketId(null);

    if (!res.success || !res.adminReply) {
      alert(res.error || 'Could not send reply. Please try again.');
      return false;
    }

    setTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, admin_reply: res.adminReply } : t))
    );
    return true;
  };

  const handleClientResolve = async (ticketId: string) => {
    const res = await resolveSupportTicketAsClient(clientId, ticketId);
    if (!res.success) {
      alert(res.error || 'Could not resolve ticket.');
      return;
    }

    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId ? { ...t, status: 'RESOLVED', resolved_at: res.resolvedAt } : t
      )
    );
    setExpandedTicketId(null);
  };

  const handleTabChange = (tab: 'OPEN' | 'CLOSED') => {
    setActiveTab(tab);
    setExpandedTicketId(
      tab === 'OPEN' ? tickets.find((t) => t.status === 'OPEN')?.id || null : null
    );
  };

  return (
    <div className="max-w-5xl mx-auto animate-in fade-in duration-500 pb-12 flex flex-col gap-5">
      <PortalPageHeader
        icon={MessageSquare}
        title={copy.title}
        subtitle={copy.subtitle}
        accent="cyan"
      />

      {/* ACTION + ALERTS BAR */}
      <div className="bg-zinc-950/70 border border-white/5 rounded-2xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setIsComposeOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 text-[11px] font-black uppercase tracking-widest transition-all cursor-pointer"
          >
            <Plus size={14} /> New Message
          </button>

          <div className="hidden md:flex items-center gap-2 text-zinc-400">
            <Bell size={13} className="text-cyan-400 shrink-0" />
            <span className="text-xs">Turn on alerts for instant replies</span>
          </div>
        </div>

        <PushAlertToggle compact />
      </div>

      {/* FULL-WIDTH CONVERSATION INBOX */}
      <SupportTicketInbox
        tickets={tickets}
        activeTab={activeTab}
        expandedTicketId={expandedTicketId}
        replyingTicketId={replyingTicketId}
        currentTheme={currentTheme}
        onTabChange={handleTabChange}
        onToggleExpand={setExpandedTicketId}
        onReply={handleClientReply}
        onResolve={handleClientResolve}
      />

      {/* COMPACT EXPECTATIONS FOOTER */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-zinc-950/70 border border-white/5 rounded-2xl p-5">
          <div className="flex items-center gap-2.5 mb-2">
            <div
              className={`p-1.5 ${currentTheme.bg} border ${currentTheme.border} rounded-md ${currentTheme.text}`}
            >
              <Clock size={13} />
            </div>
            <h3 className="text-xs font-bold text-white uppercase tracking-widest">
              {copy.expectTitle}
            </h3>
          </div>
          <p className="text-[11px] text-zinc-400 leading-relaxed">{copy.expectBody}</p>
        </div>

        <div className="bg-rose-950/10 border border-rose-500/15 rounded-2xl p-5">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="p-1.5 bg-rose-500/10 border border-rose-500/20 rounded-md text-rose-400">
              <AlertTriangle size={13} />
            </div>
            <h3 className="text-xs font-bold text-white uppercase tracking-widest">
              {copy.emergencyTitle}
            </h3>
          </div>
          <p className="text-[11px] text-zinc-400 leading-relaxed">{copy.emergencyBody}</p>
        </div>
      </div>

      {/* NEW MESSAGE MODAL */}
      {isComposeOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto custom-scrollbar">
            <SupportComposeForm
              currentTheme={currentTheme}
              priority={priority}
              subject={subject}
              message={message}
              isSending={isSending}
              isSent={isSent}
              onPriorityChange={setPriority}
              onSubjectChange={setSubject}
              onMessageChange={setMessage}
              onSubmit={handleSendTicket}
              onClose={() => setIsComposeOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
