/* src/components/portal/support/types.ts */

export interface SupportTicket {
  id: string;
  storefront_id: string;
  category: string;
  topic: string;
  details: string;
  status: string;
  admin_reply?: string | null;
  cancel_reason?: string | null;
  created_at: string;
  resolved_at?: string | null;
}