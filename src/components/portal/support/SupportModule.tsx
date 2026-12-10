/* src/components/portal/support/SupportModule.tsx */
'use client';

import React, { useState, useEffect } from 'react';
import { MessageSquare } from 'lucide-react';
import { PORTAL_COPY } from '@/config/clients/portal';
import { supabase } from '@/utils/supabase';
import { isAdminEmail, parseAdminReplies } from '@/utils/portal';
import { getPortalTheme } from '../core/theme';
import PortalPageHeader from '../core/PortalPageHeader';
import type { SupportTicket } from './types';
import SupportComposeForm from './SupportComposeForm';
import SupportTicketInbox from './SupportTicketInbox';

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

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const topicParam = params.get('topic');
    if (topicParam && PORTAL_COPY.support.topics.includes(topicParam)) {
      setSubject(topicParam);
    }

    const fetchTickets = async () => {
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
            const replies = parseAdminReplies(ticket.admin_reply, ticket.created_at);
            if (replies.some((r) => !r.read)) {
              const marked = JSON.stringify(replies.map((r) => ({ ...r, read: true })));
              supabase.from('support_tickets').update({ admin_reply: marked }).eq('id', ticket.id).then();
              return { ...ticket, admin_reply: marked };
            }
          }
          return ticket;
        });

        setTickets(processed);
        const firstOpen = processed.find((t) => t.status === 'OPEN');
        if (firstOpen) setExpandedTicketId(firstOpen.id);
      }
    };

    fetchTickets();
  }, [clientId]);

  const handleSendTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject || !message.trim()) return;

    setIsSending(true);
    try {
      const { data: inserted, error } = await supabase
        .from('support_tickets')
        .insert([
          {
            storefront_id: clientId,
            category: priority,
            topic: subject,
            details: message.trim(),
            status: 'OPEN',
          },
        ])
        .select()
        .single();

      if (error || !inserted) throw error || new Error('Insert failed');

      setTickets((prev) => [inserted as SupportTicket, ...prev]);
      setIsSent(true);
      setSubject('');
      setMessage('');
      setActiveTab('OPEN');
      setExpandedTicketId(inserted.id);

      setTimeout(() => setIsSent(false), 5000);
    } catch (error) {
      console.error('Failed to send ticket:', error);
      alert('Transmission failed. Please check your connection and try again.');
    } finally {
      setIsSending(false);
    }
  };

  const handleClientResolve = async (ticketId: string) => {
    const resolvedAt = new Date().toISOString();
    setTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, status: 'RESOLVED', resolved_at: resolvedAt } : t))
    );
    await supabase
      .from('support_tickets')
      .update({ status: 'RESOLVED', resolved_at: resolvedAt })
      .eq('id', ticketId);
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

      <div className="flex flex-col lg:flex-row gap-8 items-start">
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
          currentTheme={currentTheme}
          onTabChange={handleTabChange}
          onToggleExpand={setExpandedTicketId}
          onResolve={handleClientResolve}
        />
      </div>
    </div>
  );
}