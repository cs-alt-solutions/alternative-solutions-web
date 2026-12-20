/* src/components/dashboard/support-desk/triageHelpers.ts */
import {
  Paintbrush,
  Settings,
  AlertTriangle,
  Lightbulb,
  Sparkles,
  MessageSquare,
  Image as ImageIcon,
  ClipboardCheck,
  Store,
  Send,
  CreditCard,
} from 'lucide-react';
import { parseSupportThread, ticketNeedsAdminAction } from '@/lib/support-thread';

export { parseSupportThread, ticketNeedsAdminAction };
export const parseAdminReplies = parseSupportThread;

export const getLastActivityTimestamp = (ticket: {
  created_at: string;
  admin_reply?: string | null;
}): number => {
  const messages = parseSupportThread(ticket.admin_reply, ticket.created_at);
  if (messages.length > 0) {
    const lastDate = new Date(messages[messages.length - 1].date).getTime();
    if (!Number.isNaN(lastDate)) return lastDate;
  }
  return new Date(ticket.created_at).getTime() || 0;
};

export const getSLA = (createdAt: string, resolvedAt?: string | null) => {
  const start = new Date(createdAt).getTime();
  const end = resolvedAt ? new Date(resolvedAt).getTime() : Date.now();
  const diffMins = Math.floor(Math.abs(end - start) / (1000 * 60));
  if (diffMins < 60) return diffMins <= 1 ? 'Just now' : `${diffMins}m`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d`;
};

export const getCategoryConfig = (category: string) => {
  switch (category) {
    case 'Direct Message':
      return {
        bg: 'bg-cyan-500/10',
        text: 'text-cyan-300',
        border: 'border-cyan-500/30',
        icon: Send,
      };
    case 'Billing & Account':
      return {
        bg: 'bg-emerald-500/10',
        text: 'text-emerald-300',
        border: 'border-emerald-500/30',
        icon: CreditCard,
      };
    case 'Storefront Update':
      return {
        bg: 'bg-cyan-500/10',
        text: 'text-cyan-300',
        border: 'border-cyan-500/30',
        icon: Store,
      };
    case 'Staging Review':
      return {
        bg: 'bg-violet-500/10',
        text: 'text-violet-400',
        border: 'border-violet-500/30',
        icon: ClipboardCheck,
      };
    case 'Content Update':
      return {
        bg: 'bg-cyan-500/10',
        text: 'text-cyan-400',
        border: 'border-cyan-500/20',
        icon: Paintbrush,
      };
    case 'System Request':
      return {
        bg: 'bg-fuchsia-500/10',
        text: 'text-fuchsia-400',
        border: 'border-fuchsia-500/20',
        icon: Settings,
      };
    case 'Something Broke':
      return {
        bg: 'bg-rose-500/10',
        text: 'text-rose-400',
        border: 'border-rose-500/20',
        icon: AlertTriangle,
      };
    case 'Big New Idea':
      return {
        bg: 'bg-amber-500/10',
        text: 'text-amber-400',
        border: 'border-amber-500/20',
        icon: Lightbulb,
      };
    case 'Business Update':
      return {
        bg: 'bg-emerald-500/10',
        text: 'text-emerald-400',
        border: 'border-emerald-500/20',
        icon: Sparkles,
      };
    case 'Asset Deliveries':
      return {
        bg: 'bg-indigo-500/10',
        text: 'text-indigo-400',
        border: 'border-indigo-500/20',
        icon: ImageIcon,
      };
    default:
      return {
        bg: 'bg-zinc-500/10',
        text: 'text-zinc-400',
        border: 'border-zinc-500/20',
        icon: MessageSquare,
      };
  }
};
