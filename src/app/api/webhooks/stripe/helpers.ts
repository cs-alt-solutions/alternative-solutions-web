/* src/app/api/webhooks/stripe/helpers.ts */
import { revalidatePath } from 'next/cache';
import { SupabaseClient } from '@supabase/supabase-js';
import Stripe from 'stripe';

export interface WebhookContext {
  stripe: Stripe;
  supabaseAdmin: SupabaseClient;
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function getPeriodEndIso(subscription: Stripe.Subscription): string | null {
  const firstItem = subscription.items?.data?.[0];
  const periodEndTs =
    (subscription as any).current_period_end ||
    (firstItem as any)?.current_period_end ||
    null;

  if (!periodEndTs || Number.isNaN(Number(periodEndTs))) return null;
  return new Date(Number(periodEndTs) * 1000).toISOString();
}

export function getInvoiceSubscriptionId(invoice: Stripe.Invoice): string | null {
  const raw =
    (invoice as any).subscription ||
    (invoice as any).parent?.subscription_details?.subscription ||
    (invoice as any).lines?.data?.[0]?.parent?.subscription_item_details?.subscription ||
    null;

  if (!raw) return null;
  return typeof raw === 'string' ? raw : raw.id || null;
}

export async function findStorefrontByIdentifier(
  supabaseAdmin: SupabaseClient,
  identifier: string
) {
  const column = UUID_REGEX.test(identifier) ? 'id' : 'slug';
  const { data } = await supabaseAdmin
    .from('storefronts')
    .select('*')
    .eq(column, identifier)
    .maybeSingle();

  return data;
}

export function appendAuditEntry(
  existingNotes: unknown,
  type: string,
  message: string,
  dedupeWindowMs = 2 * 60 * 1000
) {
  const logs = Array.isArray(existingNotes) ? [...existingNotes] : [];
  const now = Date.now();

  const hasRecentSameType = logs.some((log: any) => {
    if (log?.type !== type || !log?.timestamp) return false;
    const ts = new Date(log.timestamp).getTime();
    return !Number.isNaN(ts) && now - ts < dedupeWindowMs;
  });

  if (hasRecentSameType) return logs;

  return [
    ...logs,
    {
      id: crypto.randomUUID(),
      timestamp: new Date(now).toISOString(),
      author: 'STRIPE',
      type,
      message,
    },
  ];
}

export function bustDashboardCaches(storefrontId: string) {
  revalidatePath('/dashboard', 'layout');
  revalidatePath('/dashboard/ledger', 'page');
  revalidatePath(`/dashboard/storefronts/${storefrontId}`, 'layout');
}