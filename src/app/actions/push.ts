/* src/app/actions/push.ts */
'use server';

import { createClient } from '@/utils/supabase/server';
import { isAdminEmail } from '@/utils/portal';
import { sendPushToStorefront, sendPushToUser } from '@/lib/push';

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
        ? 'HQ push alerts are live. New client messages will ping this device instantly.'
        : 'Portal alerts are live! Replies from Courtney will ping your device right here.',
      url: isAdmin ? '/dashboard/support-desk' : '/portal',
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
