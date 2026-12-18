/* src/lib/support-thread.ts */

export interface SupportThreadMessage {
  id: string;
  sender: 'admin' | 'client';
  text: string;
  date: string;
  read: boolean;
  adminRead: boolean;
  isResolutionRequest: boolean;
}

export function parseSupportThread(
  raw: string | null | undefined,
  fallbackDate: string
): SupportThreadMessage[] {
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.map((msg: any, idx: number) => {
        const sender: 'admin' | 'client' = msg?.sender === 'client' ? 'client' : 'admin';
        return {
          id: String(msg?.id || `msg-${idx}-${fallbackDate}`),
          sender,
          text: String(msg?.text || ''),
          date: String(msg?.date || fallbackDate),
          // Client-authored messages are always "read" by the client so sidebar dots only reflect admin replies
          read: sender === 'client' ? true : Boolean(msg?.read),
          // Admin-authored messages are always "read" by admin
          adminRead: sender === 'admin' ? true : Boolean(msg?.adminRead),
          isResolutionRequest: sender === 'admin' ? Boolean(msg?.isResolutionRequest) : false,
        };
      });
    }
    return [
      {
        id: 'legacy-1',
        sender: 'admin',
        text: String(raw),
        date: fallbackDate,
        read: true,
        adminRead: true,
        isResolutionRequest: false,
      },
    ];
  } catch {
    return [
      {
        id: 'legacy-2',
        sender: 'admin',
        text: String(raw),
        date: fallbackDate,
        read: true,
        adminRead: true,
        isResolutionRequest: false,
      },
    ];
  }
}

/**
 * True when an OPEN ticket is waiting on HQ (no replies yet OR the client sent the latest message).
 */
export function ticketNeedsAdminAction(ticket: {
  status: string;
  admin_reply?: string | null;
  created_at: string;
}): boolean {
  if (ticket.status !== 'OPEN') return false;
  const messages = parseSupportThread(ticket.admin_reply, ticket.created_at);
  if (messages.length === 0) return true;
  return messages[messages.length - 1].sender === 'client';
}
