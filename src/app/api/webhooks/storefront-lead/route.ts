/* src/app/api/webhooks/storefront-lead/route.ts */
import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { sendPushToAdmins } from '@/lib/push';

interface StorefrontLeadRecord {
  id?: string;
  storefront_slug?: string | null;
  client_name?: string | null;
  client_email?: string | null;
  client_phone?: string | null;
  project_details?: string | null;
  status?: string | null;
}

interface SupabaseWebhookPayload {
  type: 'INSERT' | 'UPDATE' | 'DELETE';
  table: string;
  record: StorefrontLeadRecord;
  schema: string;
}

function verifyWebhookSecret(req: Request): boolean {
  const expected = process.env.SUPABASE_WEBHOOK_SECRET?.trim();
  if (!expected) {
    console.error('CRITICAL: SUPABASE_WEBHOOK_SECRET is not configured.');
    return false;
  }

  const provided = req.headers.get('x-webhook-secret')?.trim() || '';
  if (!provided || provided.length !== expected.length) return false;

  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(provided));
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  if (!verifyWebhookSecret(req)) {
    return NextResponse.json({ error: 'Unauthorized webhook signature.' }, { status: 401 });
  }

  try {
    const payload: SupabaseWebhookPayload = await req.json();
    if (payload.type !== 'INSERT' || !payload.record) {
      return NextResponse.json({ skipped: true }, { status: 200 });
    }

    const { record } = payload;
    const slug = record.storefront_slug?.trim() || '';

    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    let store: { id: string; business_name: string } | null = null;
    if (slug) {
      const { data } = await supabaseAdmin
        .from('storefronts')
        .select('id, business_name')
        .eq('slug', slug)
        .maybeSingle();
      store = data;
    }

    const businessLabel = store?.business_name || slug || 'Storefront';
    const leadName = record.client_name?.trim() || record.client_email?.trim() || 'New Visitor';
    const cleanDetails = String(record.project_details || '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 150);

    await sendPushToAdmins(
      {
        title: `New Lead: ${businessLabel}`,
        body: cleanDetails ? `${leadName} — ${cleanDetails}` : `Inquiry submitted by ${leadName}.`,
        url: store?.id ? `/dashboard/storefronts/${store.id}` : '/dashboard/storefronts',
        tag: `lead-${record.id || slug || 'new'}`,
      },
      'new_leads'
    );

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err) {
    console.error('Storefront lead webhook error:', err);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}
