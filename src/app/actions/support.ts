/* src/app/actions/support.ts */
'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/utils/supabase/server';
import { isAdminEmail } from '@/utils/portal';
import { userHasStorefrontAccess } from '@/utils/portal-server';
import { hasPortalAccess } from '@/config/lifecycle';
import { ROUTES } from '@/config/routes';
import { sendPushToAdmins, sendPushToStorefront } from '@/lib/push';
import { parseSupportThread, type SupportThreadMessage } from '@/lib/support-thread';

async function verifyClientTicketAccess(clientId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email) {
    return { error: 'You must be signed in.' as const };
  }

  const isAdmin = isAdminEmail(user.email);

  const { data: store } = await supabase
    .from('storefronts')
    .select('id, business_name, contact_email, status')
    .eq('id', clientId)
    .single();

  if (!store) {
    return { error: 'Workspace not found.' as const };
  }

  if (!isAdmin) {
    const allowed = await userHasStorefrontAccess(supabase, user.email, store);
    if (!allowed || !hasPortalAccess(store.status)) {
      return { error: 'Unauthorized workspace access.' as const };
    }
  }

  return { supabase, user, isAdmin, store };
}

async function verifyAdminAccess() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email || !isAdminEmail(user.email)) {
    return { error: 'Unauthorized: Admin clearance required.' as const };
  }

  return { supabase, user };
}

export async function createClientSupportTicket(
  clientId: string,
  input: { category: string; topic: string; details: string }
): Promise<{ success: boolean; ticket?: any; error?: string }> {
  const ctx = await verifyClientTicketAccess(clientId);
  if ('error' in ctx) return { success: false, error: ctx.error };

  const category = String(input?.category || 'Just a Question').trim().slice(0, 80);
  const topic = String(input?.topic || 'General').trim().slice(0, 140);
  const details = String(input?.details || '').trim().slice(0, 4000);

  if (!topic || !details) {
    return { success: false, error: 'Please select a topic and enter a message.' };
  }

  const { data: inserted, error } = await ctx.supabase
    .from('support_tickets')
    .insert([
      {
        storefront_id: clientId,
        category,
        topic,
        details,
        status: 'OPEN',
      },
    ])
    .select('*')
    .single();

  if (error || !inserted) {
    return { success: false, error: error?.message || 'Could not create ticket.' };
  }

  const storeName = ctx.store.business_name || 'Client Workspace';
  sendPushToAdmins(
    {
      title: `${storeName} • ${category}`,
      body: `${topic}: ${details}`,
      url: ROUTES.DASHBOARD.SUPPORT_DESK,
      tag: `ticket-${inserted.id}`,
    },
    'support_messages'
  ).catch(() => {});

  revalidatePath(ROUTES.DASHBOARD.SUPPORT_DESK);
  revalidatePath(ROUTES.PORTAL.SUPPORT(clientId));
  revalidatePath(ROUTES.PORTAL.OVERVIEW(clientId));

  return { success: true, ticket: inserted };
}

export async function createAdminSupportTicket(input: {
  storefrontId: string;
  category: string;
  topic: string;
  message: string;
}): Promise<{ success: boolean; ticket?: any; error?: string }> {
  const ctx = await verifyAdminAccess();
  if ('error' in ctx) return { success: false, error: ctx.error };

  const storefrontId = String(input?.storefrontId || '').trim();
  const category = String(input?.category || 'Direct Message').trim().slice(0, 80);
  const topic = String(input?.topic || '').trim().slice(0, 140);
  const message = String(input?.message || '').trim().slice(0, 4000);

  if (!storefrontId) return { success: false, error: 'Please select a client workspace.' };
  if (!topic) return { success: false, error: 'Please enter a subject.' };
  if (!message) return { success: false, error: 'Please enter a message.' };

  const { data: store } = await ctx.supabase
    .from('storefronts')
    .select('id, business_name')
    .eq('id', storefrontId)
    .single();

  if (!store) return { success: false, error: 'Storefront not found.' };

  const openingMsg: SupportThreadMessage = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    sender: 'admin',
    text: message,
    date: new Date().toISOString(),
    read: false,
    adminRead: true,
    isResolutionRequest: false,
  };

  // Keep details empty so UI renders the opening message strictly as an HQ bubble
  const { data: inserted, error } = await ctx.supabase
    .from('support_tickets')
    .insert([
      {
        storefront_id: storefrontId,
        category,
        topic,
        details: '',
        admin_reply: JSON.stringify([openingMsg]),
        status: 'OPEN',
      },
    ])
    .select('*')
    .single();

  if (error || !inserted) {
    return { success: false, error: error?.message || 'Could not send message.' };
  }

  sendPushToStorefront(storefrontId, {
    title: `Message from Courtney: ${topic}`,
    body: message,
    url: ROUTES.PORTAL.SUPPORT(storefrontId),
    tag: `support-${storefrontId}`,
  }).catch(() => {});

  revalidatePath(ROUTES.DASHBOARD.SUPPORT_DESK);
  revalidatePath(ROUTES.PORTAL.SUPPORT(storefrontId));
  revalidatePath(ROUTES.PORTAL.OVERVIEW(storefrontId));

  return {
    success: true,
    ticket: { ...inserted, business_name: store.business_name },
  };
}

export async function replyToSupportTicketAsClient(
  clientId: string,
  ticketId: string,
  messageText: string
): Promise<{ success: boolean; adminReply?: string; error?: string }> {
  const ctx = await verifyClientTicketAccess(clientId);
  if ('error' in ctx) return { success: false, error: ctx.error };

  const cleanText = String(messageText || '').trim().slice(0, 4000);
  if (!cleanText) {
    return { success: false, error: 'Please enter a reply.' };
  }

  const { data: ticket, error: fetchErr } = await ctx.supabase
    .from('support_tickets')
    .select('id, storefront_id, topic, status, admin_reply, created_at')
    .eq('id', ticketId)
    .eq('storefront_id', clientId)
    .single();

  if (fetchErr || !ticket) {
    return { success: false, error: 'Support thread not found.' };
  }

  if (ticket.status !== 'OPEN') {
    return { success: false, error: 'This thread is already closed.' };
  }

  const existing = parseSupportThread(ticket.admin_reply, ticket.created_at).map((m) =>
    m.sender === 'admin' ? { ...m, read: true } : m
  );

  const nextMsg: SupportThreadMessage = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    sender: 'client',
    text: cleanText,
    date: new Date().toISOString(),
    read: true,
    adminRead: false,
    isResolutionRequest: false,
  };

  const payloadString = JSON.stringify([...existing, nextMsg]);

  const { error: updateErr } = await ctx.supabase
    .from('support_tickets')
    .update({ admin_reply: payloadString })
    .eq('id', ticketId)
    .eq('storefront_id', clientId);

  if (updateErr) {
    return { success: false, error: updateErr.message };
  }

  const storeName = ctx.store.business_name || 'Client Workspace';
  sendPushToAdmins(
    {
      title: `Reply from ${storeName}`,
      body: `${ticket.topic}: ${cleanText}`,
      url: ROUTES.DASHBOARD.SUPPORT_DESK,
      tag: `ticket-${ticketId}`,
    },
    'support_messages'
  ).catch(() => {});

  revalidatePath(ROUTES.DASHBOARD.SUPPORT_DESK);
  revalidatePath(ROUTES.PORTAL.SUPPORT(clientId));

  return { success: true, adminReply: payloadString };
}

export async function resolveSupportTicketAsClient(
  clientId: string,
  ticketId: string
): Promise<{ success: boolean; resolvedAt?: string; error?: string }> {
  const ctx = await verifyClientTicketAccess(clientId);
  if ('error' in ctx) return { success: false, error: ctx.error };

  const resolvedAt = new Date().toISOString();
  const { error } = await ctx.supabase
    .from('support_tickets')
    .update({ status: 'RESOLVED', resolved_at: resolvedAt })
    .eq('id', ticketId)
    .eq('storefront_id', clientId);

  if (error) return { success: false, error: error.message };

  revalidatePath(ROUTES.DASHBOARD.SUPPORT_DESK);
  revalidatePath(ROUTES.PORTAL.SUPPORT(clientId));
  revalidatePath(ROUTES.PORTAL.OVERVIEW(clientId));

  return { success: true, resolvedAt };
}

export async function replyToSupportTicketAsAdmin(
  ticketId: string,
  messageText: string
): Promise<{ success: boolean; adminReply?: string; error?: string }> {
  const ctx = await verifyAdminAccess();
  if ('error' in ctx) return { success: false, error: ctx.error };

  const cleanText = String(messageText || '').trim().slice(0, 4000);
  if (!cleanText) {
    return { success: false, error: 'Reply cannot be empty.' };
  }

  const { data: ticket, error: fetchErr } = await ctx.supabase
    .from('support_tickets')
    .select('id, storefront_id, topic, admin_reply, created_at')
    .eq('id', ticketId)
    .single();

  if (fetchErr || !ticket) {
    return { success: false, error: 'Ticket not found.' };
  }

  const existing = parseSupportThread(ticket.admin_reply, ticket.created_at).map((m) =>
    m.sender === 'client' ? { ...m, adminRead: true } : m
  );

  const nextMsg: SupportThreadMessage = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    sender: 'admin',
    text: cleanText,
    date: new Date().toISOString(),
    read: false,
    adminRead: true,
    isResolutionRequest: false,
  };

  const payloadString = JSON.stringify([...existing, nextMsg]);

  const { error: updateErr } = await ctx.supabase
    .from('support_tickets')
    .update({ admin_reply: payloadString })
    .eq('id', ticketId);

  if (updateErr) {
    return { success: false, error: updateErr.message };
  }

  if (ticket.storefront_id) {
    sendPushToStorefront(ticket.storefront_id, {
      title: `Reply: ${ticket.topic || 'Support Desk'}`,
      body: cleanText,
      url: ROUTES.PORTAL.SUPPORT(ticket.storefront_id),
      tag: `support-${ticket.storefront_id}`,
    }).catch(() => {});
  }

  revalidatePath(ROUTES.DASHBOARD.SUPPORT_DESK);
  if (ticket.storefront_id) {
    revalidatePath(ROUTES.PORTAL.SUPPORT(ticket.storefront_id));
  }

  return { success: true, adminReply: payloadString };
}

export async function recallAdminReply(
  ticketId: string,
  messageId: string
): Promise<{ success: boolean; adminReply?: string | null; error?: string }> {
  const ctx = await verifyAdminAccess();
  if ('error' in ctx) return { success: false, error: ctx.error };

  const { data: ticket, error: fetchErr } = await ctx.supabase
    .from('support_tickets')
    .select('id, storefront_id, admin_reply, created_at')
    .eq('id', ticketId)
    .single();

  if (fetchErr || !ticket) {
    return { success: false, error: 'Ticket not found.' };
  }

  const existing = parseSupportThread(ticket.admin_reply, ticket.created_at);
  const filtered = existing.filter((m) => !(m.id === messageId && m.sender === 'admin'));
  const payloadString = filtered.length > 0 ? JSON.stringify(filtered) : null;

  const { error: updateErr } = await ctx.supabase
    .from('support_tickets')
    .update({ admin_reply: payloadString })
    .eq('id', ticketId);

  if (updateErr) return { success: false, error: updateErr.message };

  revalidatePath(ROUTES.DASHBOARD.SUPPORT_DESK);
  return { success: true, adminReply: payloadString };
}

export async function updateTicketStatusAsAdmin(
  ticketId: string,
  status: 'RESOLVED' | 'CANCELED',
  cancelReason?: string
): Promise<{ success: boolean; resolvedAt?: string; error?: string }> {
  const ctx = await verifyAdminAccess();
  if ('error' in ctx) return { success: false, error: ctx.error };

  const { data: ticket } = await ctx.supabase
    .from('support_tickets')
    .select('id, storefront_id, admin_reply, created_at')
    .eq('id', ticketId)
    .single();

  const resolvedAt = new Date().toISOString();
  const updatePayload: Record<string, unknown> = {
    status,
    resolved_at: resolvedAt,
  };

  if (status === 'CANCELED') {
    updatePayload.cancel_reason = String(cancelReason || 'Admin Override').trim().slice(0, 240);
  }

  // Mark any client replies as read when completing/closing
  if (ticket?.admin_reply) {
    const msgs = parseSupportThread(ticket.admin_reply, ticket.created_at);
    if (msgs.some((m) => m.sender === 'client' && !m.adminRead)) {
      updatePayload.admin_reply = JSON.stringify(
        msgs.map((m) => (m.sender === 'client' ? { ...m, adminRead: true } : m))
      );
    }
  }

  const { error } = await ctx.supabase
    .from('support_tickets')
    .update(updatePayload)
    .eq('id', ticketId);

  if (error) return { success: false, error: error.message };

  revalidatePath(ROUTES.DASHBOARD.SUPPORT_DESK);
  if (ticket?.storefront_id) {
    revalidatePath(ROUTES.PORTAL.SUPPORT(ticket.storefront_id));
    revalidatePath(ROUTES.PORTAL.OVERVIEW(ticket.storefront_id));
  }

  return { success: true, resolvedAt };
}

export async function reopenSupportTicketAsAdmin(
  ticketId: string
): Promise<{ success: boolean; error?: string }> {
  const ctx = await verifyAdminAccess();
  if ('error' in ctx) return { success: false, error: ctx.error };

  const { data: ticket } = await ctx.supabase
    .from('support_tickets')
    .select('storefront_id')
    .eq('id', ticketId)
    .maybeSingle();

  const { error } = await ctx.supabase
    .from('support_tickets')
    .update({ status: 'OPEN', resolved_at: null, cancel_reason: null })
    .eq('id', ticketId);

  if (error) return { success: false, error: error.message };

  revalidatePath(ROUTES.DASHBOARD.SUPPORT_DESK);
  if (ticket?.storefront_id) {
    revalidatePath(ROUTES.PORTAL.SUPPORT(ticket.storefront_id));
    revalidatePath(ROUTES.PORTAL.OVERVIEW(ticket.storefront_id));
  }

  return { success: true };
}

export async function deleteSupportTicketAsAdmin(
  ticketId: string
): Promise<{ success: boolean; error?: string }> {
  const ctx = await verifyAdminAccess();
  if ('error' in ctx) return { success: false, error: ctx.error };

  const { data: ticket } = await ctx.supabase
    .from('support_tickets')
    .select('storefront_id')
    .eq('id', ticketId)
    .maybeSingle();

  const { error } = await ctx.supabase
    .from('support_tickets')
    .delete()
    .eq('id', ticketId);

  if (error) return { success: false, error: error.message };

  revalidatePath(ROUTES.DASHBOARD.SUPPORT_DESK);
  if (ticket?.storefront_id) {
    revalidatePath(ROUTES.PORTAL.SUPPORT(ticket.storefront_id));
    revalidatePath(ROUTES.PORTAL.OVERVIEW(ticket.storefront_id));
  }

  return { success: true };
}

export async function markSupportThreadRead(
  ticketId: string,
  viewer: 'admin' | 'client',
  clientId?: string
): Promise<{ success: boolean; adminReply?: string }> {
  if (viewer === 'admin') {
    const ctx = await verifyAdminAccess();
    if ('error' in ctx) return { success: false };

    const { data: ticket } = await ctx.supabase
      .from('support_tickets')
      .select('id, admin_reply, created_at')
      .eq('id', ticketId)
      .single();

    if (!ticket?.admin_reply) return { success: true };

    const messages = parseSupportThread(ticket.admin_reply, ticket.created_at);
    if (!messages.some((m) => m.sender === 'client' && !m.adminRead)) {
      return { success: true };
    }

    const updated = JSON.stringify(
      messages.map((m) => (m.sender === 'client' ? { ...m, adminRead: true } : m))
    );
    await ctx.supabase.from('support_tickets').update({ admin_reply: updated }).eq('id', ticketId);
    return { success: true, adminReply: updated };
  }

  if (!clientId) return { success: false };
  const ctx = await verifyClientTicketAccess(clientId);
  if ('error' in ctx || ctx.isAdmin) return { success: false };

  const { data: ticket } = await ctx.supabase
    .from('support_tickets')
    .select('id, admin_reply, created_at')
    .eq('id', ticketId)
    .eq('storefront_id', clientId)
    .single();

  if (!ticket?.admin_reply) return { success: true };

  const messages = parseSupportThread(ticket.admin_reply, ticket.created_at);
  if (!messages.some((m) => m.sender === 'admin' && !m.read)) {
    return { success: true };
  }

  const updated = JSON.stringify(
    messages.map((m) => (m.sender === 'admin' ? { ...m, read: true } : m))
  );
  await ctx.supabase
    .from('support_tickets')
    .update({ admin_reply: updated })
    .eq('id', ticketId)
    .eq('storefront_id', clientId);

  return { success: true, adminReply: updated };
}
