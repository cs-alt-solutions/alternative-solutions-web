/* src/components/portal/support/SupportModule.tsx */
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Bell, MessageSquare } from 'lucide-react';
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
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [priority, setPriority] = useState(PORTAL_COPY.support.categories[0].label);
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
    if (topicParam && PORTAL_COPY.support.topics.includes(topicParam)) {
      setSubject(topicParam);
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
  }, [clientId, fetchTickets]);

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

      setTimeout(() => setIsSent(false), 5000);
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
    <div className="max-w-7xl mx-auto animate-in fade-in duration-500 pb-12 flex flex-col">
      <PortalPageHeader
        icon={MessageSquare}
        title={PORTAL_COPY.support.title}
        subtitle={PORTAL_COPY.support.subtitle}
        accent="cyan"
      />

      {/* COMPACT CLIENT PUSH ALERTS OPT-IN STRIP */}
      <div className="mb-6 bg-zinc-950/70 border border-white/5 rounded-2xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-zinc-300">
          <Bell size={14} className="text-cyan-400 shrink-0" />
          <span className="text-xs text-zinc-400">
            Want instant alerts when Courtney replies to your messages?
          </span>
        </div>
        <PushAlertToggle compact />
      </div>

      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start">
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
        />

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
      </div>
    </div>
  );
}
