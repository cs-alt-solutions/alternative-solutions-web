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
} from 'lucide-react';
import { parseSupportThread, ticketNeedsAdminAction } from '@/lib/support-thread';

export { parseSupportThread, ticketNeedsAdminAction };
export const parseAdminReplies = parseSupportThread;

export const getSLA = (createdAt: string, resolvedAt?: string) => {
  const start = new Date(createdAt).getTime();
  const end = resolvedAt ? new Date(resolvedAt).getTime() : new Date().getTime();
  const diffHours = Math.floor(Math.abs(end - start) / (1000 * 60 * 60));
  if (diffHours < 1) return 'Less than 1 hr';
  if (diffHours < 24) return `${diffHours} Hr${diffHours === 1 ? '' : 's'}`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} Day${diffDays === 1 ? '' : 's'}`;
};

export const getCategoryConfig = (category: string) => {
  switch (category) {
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
