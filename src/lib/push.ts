/* src/lib/push.ts */
import { createRequire } from 'node:module';
import { createClient as createAdminClient } from '@supabase/supabase-js';
import type { AdminNotificationEvent } from '@/config/dashboard/settings';

const require = createRequire(import.meta.url);
const webpush = require('web-push');

export interface PushNotificationPayload {
  title: string;
  body: string;
  url: string;
  tag?: string;
}

interface StoredPushSubscription {
  id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
}

let vapidConfigured = false;

function ensureVapidConfigured(): boolean {
  if (vapidConfigured) return true;

  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim();
  const privateKey = process.env.VAPID_PRIVATE_KEY?.trim();
  const subject = (process.env.VAPID_SUBJECT || 'mailto:hello@alternativesolutions.io').trim();

  if (!publicKey || !privateKey) {
    console.warn('Web Push skipped: NEXT_PUBLIC_VAPID_PUBLIC_KEY or VAPID_PRIVATE_KEY missing.');
    return false;
  }

  webpush.setVapidDetails(subject, publicKey, privateKey);
  vapidConfigured = true;
  return true;
}

function getAdminSupabase() {
  return createAdminClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL as string,
    process.env.SUPABASE_SERVICE_ROLE_KEY as string
  );
}

async function dispatchToRows(
  rows: StoredPushSubscription[],
  payload: PushNotificationPayload
): Promise<{ sent: number; failed: number }> {
  if (!ensureVapidConfigured() || rows.length === 0) {
    return { sent: 0, failed: 0 };
  }

  const supabaseAdmin = getAdminSupabase();
  const safePayload = JSON.stringify({
    title: String(payload.title || 'Alternative Solutions').slice(0, 120),
    body: String(payload.body || '').slice(0, 240),
    url: payload.url?.startsWith('/') ? payload.url : '/portal',
    tag: payload.tag || 'alt-solutions-alert',
  });

  const staleIds: string[] = [];
  let sent = 0;
  let failed = 0;

  await Promise.allSettled(
    rows.map(async (sub) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: { p256dh: sub.p256dh, auth: sub.auth },
          },
          safePayload
        );
        sent += 1;
      } catch (err: any) {
        failed += 1;
        const statusCode = err?.statusCode;
        if (statusCode === 404 || statusCode === 410) {
          staleIds.push(sub.id);
        } else {
          console.error('Web Push delivery error:', statusCode, err?.body || err?.message);
        }
      }
    })
  );

  if (staleIds.length > 0) {
    await supabaseAdmin.from('push_subscriptions').delete().in('id', staleIds);
  }

  return { sent, failed };
}

export async function sendPushToAdmins(
  payload: PushNotificationPayload,
  eventKey?: AdminNotificationEvent
) {
  try {
    if (!ensureVapidConfigured()) return { sent: 0, failed: 0 };
    const supabaseAdmin = getAdminSupabase();

    if (eventKey) {
      const { data: prefs } = await supabaseAdmin
        .from('admin_notification_settings')
        .select(eventKey)
        .eq('id', 'global')
        .maybeSingle();

      if (prefs && (prefs as Record<string, boolean>)[eventKey] === false) {
        return { sent: 0, failed: 0 };
      }
    }

    const { data } = await supabaseAdmin
      .from('push_subscriptions')
      .select('id, endpoint, p256dh, auth')
      .eq('role', 'ADMIN');

    return dispatchToRows((data || []) as StoredPushSubscription[], payload);
  } catch (err) {
    console.error('sendPushToAdmins failed (non-blocking):', err);
    return { sent: 0, failed: 0 };
  }
}

export async function sendPushToSubscriptionId(
  subscriptionId: string,
  payload: PushNotificationPayload
) {
  try {
    if (!ensureVapidConfigured() || !subscriptionId) return { sent: 0, failed: 0 };
    const supabaseAdmin = getAdminSupabase();
    const { data } = await supabaseAdmin
      .from('push_subscriptions')
      .select('id, endpoint, p256dh, auth')
      .eq('id', subscriptionId)
      .maybeSingle();

    if (!data) return { sent: 0, failed: 0 };
    return dispatchToRows([data as StoredPushSubscription], payload);
  } catch (err) {
    console.error('sendPushToSubscriptionId failed (non-blocking):', err);
    return { sent: 0, failed: 0 };
  }
}

export async function sendPushToStorefront(
  storefrontId: string,
  payload: PushNotificationPayload
) {
  try {
    if (!ensureVapidConfigured() || !storefrontId) return { sent: 0, failed: 0 };
    const supabaseAdmin = getAdminSupabase();

    const [{ data: store }, { data: members }] = await Promise.all([
      supabaseAdmin
        .from('storefronts')
        .select('contact_email')
        .eq('id', storefrontId)
        .maybeSingle(),
      supabaseAdmin
        .from('workspace_members')
        .select('member_email')
        .eq('storefront_id', storefrontId),
    ]);

    const recipientEmails = Array.from(
      new Set(
        [store?.contact_email, ...(members || []).map((m) => m.member_email)]
          .filter((e): e is string => Boolean(e && e.trim()))
          .map((e) => e.trim().toLowerCase())
      )
    );

    if (recipientEmails.length === 0) return { sent: 0, failed: 0 };

    const { data: subs } = await supabaseAdmin
      .from('push_subscriptions')
      .select('id, endpoint, p256dh, auth')
      .in('user_email', recipientEmails);

    return dispatchToRows((subs || []) as StoredPushSubscription[], payload);
  } catch (err) {
    console.error('sendPushToStorefront failed (non-blocking):', err);
    return { sent: 0, failed: 0 };
  }
}

export async function sendPushToUser(userId: string, payload: PushNotificationPayload) {
  try {
    if (!ensureVapidConfigured() || !userId) return { sent: 0, failed: 0 };
    const supabaseAdmin = getAdminSupabase();
    const { data } = await supabaseAdmin
      .from('push_subscriptions')
      .select('id, endpoint, p256dh, auth')
      .eq('user_id', userId);

    return dispatchToRows((data || []) as StoredPushSubscription[], payload);
  } catch (err) {
    console.error('sendPushToUser failed (non-blocking):', err);
    return { sent: 0, failed: 0 };
  }
}
