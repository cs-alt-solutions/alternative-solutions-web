/* src/app/actions/billing/offline/helpers.ts */
import { revalidatePath } from 'next/cache';
import { createClient as createAdminClient } from '@supabase/supabase-js';
import { Resend } from 'resend';

export const DEFAULT_HANDOFF_DAYS = 7;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeSubject(value: string): string {
  return value.replace(/[\r\n]/g, '').trim().slice(0, 140);
}

export function getAppOrigin(): string {
  if (process.env.NODE_ENV === 'development') {
    return 'http://localhost:3000';
  }
  return (
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXT_PUBLIC_BASE_URL ||
    'https://alternativesolutions.io'
  ).replace(/\/$/, '');
}

export function getSupabaseAdmin() {
  return createAdminClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL as string,
    process.env.SUPABASE_SERVICE_ROLE_KEY as string
  );
}

export function addDaysIsoDate(baseDate: Date, days: number): string {
  const next = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + days);
  const y = next.getFullYear();
  const m = String(next.getMonth() + 1).padStart(2, '0');
  const d = String(next.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatReadableDate(isoDate: string): string {
  const parts = isoDate.split('T')[0].split('-').map(Number);
  const d = parts.length === 3 ? new Date(parts[0], parts[1] - 1, parts[2]) : new Date(isoDate);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function resolveClientDisplayName(store: Record<string, any>): string {
  return store?.contact_name || store?.applicant_name || store?.business_name || 'there';
}

export function revalidateStorefrontSurfaces(storefrontId: string) {
  revalidatePath(`/dashboard/storefronts/${storefrontId}`);
  revalidatePath('/dashboard/storefronts');
  revalidatePath('/dashboard/ledger');
  revalidatePath('/dashboard');
  revalidatePath(`/portal/${storefrontId}`);
  revalidatePath(`/portal/${storefrontId}/billing`);
}

export async function sendAdminCashPassAlert(params: {
  storefrontId: string;
  businessName: string;
  contactEmail?: string | null;
  termMonths: number;
  planTier: string;
  totalAmount: number;
  nextStatus: string;
  dueDateIso: string;
}) {
  if (!process.env.RESEND_API_KEY) return;
  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const adminTarget =
      process.env.NODE_ENV === 'development' && process.env.LOCAL_TEST_EMAIL
        ? process.env.LOCAL_TEST_EMAIL
        : process.env.ADMIN_EMAIL || 'courtney@alternativesolutions.io';

    const safeBusinessName = escapeHtml(String(params.businessName || 'Client'));
    const safeEmail = escapeHtml(String(params.contactEmail || 'no email'));
    const safePlanTier = escapeHtml(String(params.planTier || 'Standard'));
    const safeNextStatus = escapeHtml(String(params.nextStatus || 'PENDING_BUILD'));
    const safeDueDate = escapeHtml(formatReadableDate(params.dueDateIso));

    await resend.emails.send({
      from: 'Courtney | Alternative Solutions <hello@alternativesolutions.io>',
      to: [adminTarget],
      subject: sanitizeSubject(
        `💵 Cash Pass Accepted: ${params.businessName} (${params.termMonths} mo • $${params.totalAmount})`
      ),
      html: `
        <div style="font-family: sans-serif; background-color: #09090b; color: #ffffff; padding: 28px; border-radius: 12px; border: 1px solid #10b981;">
          <h2 style="color: #34d399; margin-top: 0;">Cash Pass Accepted!</h2>
          <p style="color: #d4d4d8;"><strong>${safeBusinessName}</strong> (${safeEmail}) just accepted the <strong>${params.termMonths}-Month ${safePlanTier} Cash Pass ($${params.totalAmount})</strong>.</p>
          <p style="color: #a1a1aa;">• Portal unlocked &amp; moved to <strong>${safeNextStatus}</strong><br/>• 7-Day Cash Handoff Window open through <strong>${safeDueDate}</strong></p>
          <a href="${getAppOrigin()}/dashboard/storefronts/${encodeURIComponent(params.storefrontId)}" style="display: inline-block; margin-top: 16px; background-color: #10b981; color: #000000; font-weight: bold; padding: 12px 22px; border-radius: 8px; text-decoration: none;">Open Storefront in HQ</a>
        </div>
      `,
    });
  } catch (err) {
    console.error('Admin Cash Pass alert failed (non-blocking):', err);
  }
}