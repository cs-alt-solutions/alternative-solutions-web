/* src/app/actions/push.ts */
'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/utils/supabase/server';
import { isAdminEmail } from '@/utils/portal';
import {
  sendPushToStorefront,
  sendPushToSubscriptionId,
  sendPushToUser,
} from '@/lib/push';
import type {
  AdminNotificationEvent,
  AdminNotificationSettings,
} from '@/config/dashboard/settings';

const ALLOWED_TRIGGER_KEYS = new Set<AdminNotificationEvent>([
  'support_messages',
  'new_leads',
  'new_applications',
  'billing_events',
]);

async function requireAdminClient() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.id || !user?.email || !isAdminEmail(user.email)) {
    throw new Error('Unauthorized: Admin clearance required.');
  }

  return { supabase, user };
}

export async function savePushSubscription(input: {
  endpoint: string;
  keys: { p256dh: string; auth: string };
  userAgent?: string;
}): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user?.id || !user?.email) {
      return { success: false, error: 'You must be signed in to enable notifications.' };
    }

    const endpoint = String(input?.endpoint || '').trim();
    const p256dh = String(input?.keys?.p256dh || '').trim();
    const auth = String(input?.keys?.auth || '').trim();
    const userAgent = String(input?.userAgent || '').slice(0, 240);

    if (!endpoint.startsWith('https://') || !p256dh || !auth) {
      return { success: false, error: 'Invalid push subscription payload.' };
    }

    const role = isAdminEmail(user.email) ? 'ADMIN' : 'CLIENT';

    const { error } = await supabase.from('push_subscriptions').upsert(
      {
        user_id: user.id,
        user_email: user.email.trim().toLowerCase(),
        role,
        endpoint,
        p256dh,
        auth,
        user_agent: userAgent,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'endpoint' }
    );

    if (error) {
      console.error('savePushSubscription error:', error);
      return { success: false, error: error.message };
    }

    if (role === 'ADMIN') {
      revalidatePath('/dashboard/settings');
    }

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to save push subscription.' };
  }
}

export async function removePushSubscription(
  endpoint: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user?.id) {
      return { success: false, error: 'Active session required.' };
    }

    const cleanEndpoint = String(endpoint || '').trim();
    if (!cleanEndpoint) return { success: true };

    const { error } = await supabase
      .from('push_subscriptions')
      .delete()
      .eq('user_id', user.id)
      .eq('endpoint', cleanEndpoint);

    if (error) return { success: false, error: error.message };

    if (isAdminEmail(user.email)) {
      revalidatePath('/dashboard/settings');
    }

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to remove push subscription.' };
  }
}

export async function sendTestPushToSelf(): Promise<{
  success: boolean;
  sent?: number;
  error?: string;
}> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user?.id || !user?.email) {
      return { success: false, error: 'Active session required.' };
    }

    const isAdmin = isAdminEmail(user.email);
    const result = await sendPushToUser(user.id, {
      title: 'Lock-Screen Alerts Active',
      body: isAdmin
        ? 'HQ push alerts are live. New client activity will ping this device instantly.'
        : 'Portal alerts are live! Replies from Courtney will ping your device right here.',
      url: isAdmin ? '/dashboard/settings' : '/portal',
      tag: 'alt-solutions-test',
    });

    if (result.sent === 0) {
      return {
        success: false,
        error: 'No active push subscription found on this device. Try toggling alerts off and on.',
      };
    }

    return { success: true, sent: result.sent };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Test ping failed.' };
  }
}

export async function listAdminPushSubscriptions(): Promise<{
  success: boolean;
  devices?: Array<{
    id: string;
    user_email: string;
    endpoint: string;
    user_agent: string | null;
    updated_at: string;
  }>;
  error?: string;
}> {
  try {
    const { supabase } = await requireAdminClient();
    const { data, error } = await supabase
      .from('push_subscriptions')
      .select('id, user_email, endpoint, user_agent, updated_at')
      .eq('role', 'ADMIN')
      .order('updated_at', { ascending: false });

    if (error) return { success: false, error: error.message };
    return { success: true, devices: data || [] };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to load devices.' };
  }
}

export async function sendTestPushToDevice(
  subscriptionId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    await requireAdminClient();
    const cleanId = String(subscriptionId || '').trim();
    if (!cleanId) return { success: false, error: 'Missing device ID.' };

    const result = await sendPushToSubscriptionId(cleanId, {
      title: 'Device Ping Verified',
      body: 'This specific device is receiving HQ lock-screen alerts cleanly.',
      url: '/dashboard/settings',
      tag: `device-test-${cleanId.slice(0, 8)}`,
    });

    if (result.sent === 0) {
      return {
        success: false,
        error: 'Device did not accept the push (it may have expired and been pruned).',
      };
    }

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to ping device.' };
  }
}

export async function deleteAdminPushSubscription(
  subscriptionId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const { supabase } = await requireAdminClient();
    const cleanId = String(subscriptionId || '').trim();
    if (!cleanId) return { success: false, error: 'Missing device ID.' };

    const { error } = await supabase
      .from('push_subscriptions')
      .delete()
      .eq('id', cleanId)
      .eq('role', 'ADMIN');

    if (error) return { success: false, error: error.message };

    revalidatePath('/dashboard/settings');
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to remove device.' };
  }
}

export async function updateAdminNotificationSettings(
  patch: Partial<Pick<AdminNotificationSettings, AdminNotificationEvent>>
): Promise<{ success: boolean; settings?: AdminNotificationSettings; error?: string }> {
  try {
    const { supabase } = await requireAdminClient();

    const sanitized: Record<string, boolean | string> = {
      id: 'global',
      updated_at: new Date().toISOString(),
    };

    for (const [key, value] of Object.entries(patch || {})) {
      if (ALLOWED_TRIGGER_KEYS.has(key as AdminNotificationEvent) && typeof value === 'boolean') {
        sanitized[key] = value;
      }
    }

    const { data, error } = await supabase
      .from('admin_notification_settings')
      .upsert(sanitized, { onConflict: 'id' })
      .select('support_messages, new_leads, new_applications, billing_events, updated_at')
      .single();

    if (error) return { success: false, error: error.message };

    revalidatePath('/dashboard/settings');
    return { success: true, settings: data as AdminNotificationSettings };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to save notification settings.' };
  }
}

export async function notifyStorefrontReply(
  storefrontId: string,
  topic: string,
  messagePreview: string
): Promise<void> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user?.email || !isAdminEmail(user.email)) {
      return;
    }

    const cleanTopic = String(topic || 'Support Desk').slice(0, 80);
    const cleanBody = String(messagePreview || '').trim().slice(0, 180);

    await sendPushToStorefront(storefrontId, {
      title: `Reply: ${cleanTopic}`,
      body: cleanBody || 'New reply from Alternative Solutions.',
      url: `/portal/${storefrontId}/support`,
      tag: `support-${storefrontId}`,
    });
  } catch (err) {
    console.error('notifyStorefrontReply failed (non-blocking):', err);
  }
}
