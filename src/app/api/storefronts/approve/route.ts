/* src/app/api/storefronts/approve/route.ts */
import { NextResponse } from 'next/server';
import { createClient as createAdminClient } from '@supabase/supabase-js';
import { createClient } from '@/utils/supabase/server';
import { isAdminEmail } from '@/utils/portal';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const storefrontIdentifier = searchParams.get('id')?.trim();

  if (!storefrontIdentifier) {
    return NextResponse.json({ error: 'Missing storefront identifier' }, { status: 400 });
  }

  const baseUrl =
    process.env.NODE_ENV === 'development'
      ? 'http://localhost:3000'
      : 'https://alternativesolutions.io';

  try {
    // 1. Require authenticated session (Admin or verified storefront owner)
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user?.email) {
      return NextResponse.redirect(`${baseUrl}/login?error=auth_required`);
    }

    const isAdmin = isAdminEmail(user.email);

    const supabaseAdmin = createAdminClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    const isUUID =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(storefrontIdentifier);
    const queryColumn = isUUID ? 'id' : 'slug';

    const { data: store, error: fetchError } = await supabaseAdmin
      .from('storefronts')
      .select('id, slug, status, contact_email, audit_notes')
      .eq(queryColumn, storefrontIdentifier)
      .single();

    if (fetchError || !store) {
      return NextResponse.json({ error: 'Storefront not found.' }, { status: 404 });
    }

    const ownsStore =
      store.contact_email?.trim().toLowerCase() === user.email.trim().toLowerCase();

    if (!isAdmin && !ownsStore) {
      return NextResponse.json({ error: 'Unauthorized.' }, { status: 403 });
    }

    // Only allow approving storefronts currently in IN_REVIEW (unless Admin overrides)
    if (!isAdmin && store.status !== 'IN_REVIEW') {
      return NextResponse.redirect(`${baseUrl}/portal/${store.id}`);
    }

    const now = new Date().toISOString();
    const approvalLog = {
      id: crypto.randomUUID(),
      timestamp: now,
      author: isAdmin ? 'ADMIN' : 'CLIENT',
      type: 'APPROVED',
      fromStatus: store.status || 'IN_REVIEW',
      toStatus: 'CONTENT_ASSEMBLY',
      message: 'Architecture verified. Moved to Content Assembly.',
    };

    await supabaseAdmin
      .from('storefronts')
      .update({
        status: 'CONTENT_ASSEMBLY',
        updated_at: now,
        audit_notes: [...(store.audit_notes || []), approvalLog],
      })
      .eq('id', store.id);

    return NextResponse.redirect(`${baseUrl}/portal/${store.id}`);
  } catch (error) {
    console.error('Approval Automation Failed:', error);
    return NextResponse.redirect(`${baseUrl}/login?error=approval_failed`);
  }
}