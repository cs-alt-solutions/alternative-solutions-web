/* src/app/api/invites/route.tsx */
import { NextResponse } from 'next/server';
import { createClient as createAdminClient } from '@supabase/supabase-js';
import { createClient } from '@/utils/supabase/server';
import { isAdminEmail } from '@/utils/portal';
import { Resend } from 'resend';
import PortalInviteEmail from '@/components/emails/PortalInviteEmail';
import { EMAIL_COPY, GLOSSARY } from '@/utils/glossary';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_ROLES = new Set(['CLIENT_OWNER', 'BETA', 'OBSERVER', 'STAFF', 'ADMIN']);

function resolveTrustedOrigin(request: Request): string {
  const fallback = (
    process.env.NODE_ENV === 'development'
      ? 'http://localhost:3000'
      : process.env.NEXT_PUBLIC_SITE_URL ||
        process.env.NEXT_PUBLIC_BASE_URL ||
        'https://www.alternativesolutions.io'
  ).replace(/\/$/, '');

  const allowed = new Set<string>(
    [
      'https://www.alternativesolutions.io',
      'https://alternativesolutions.io',
      fallback,
      process.env.NEXT_PUBLIC_SITE_URL,
      process.env.NEXT_PUBLIC_BASE_URL,
      process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
      ...(process.env.NODE_ENV === 'development'
        ? ['http://localhost:3000', 'http://127.0.0.1:3000']
        : []),
    ]
      .filter((v): v is string => Boolean(v))
      .map((v) => v.replace(/\/$/, ''))
  );

  const rawOrigin = request.headers.get('origin')?.trim().replace(/\/$/, '');
  return rawOrigin && allowed.has(rawOrigin) ? rawOrigin : fallback;
}

export async function POST(request: Request) {
  try {
    // 1. STRICT ADMIN GATE
    const supabase = await createClient();
    const {
      data: { user: caller },
    } = await supabase.auth.getUser();

    if (!caller?.email || !isAdminEmail(caller.email)) {
      return NextResponse.json(
        { error: 'Unauthorized: Admin clearance required.' },
        { status: 403 }
      );
    }

    const supabaseAdmin = createAdminClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    const body = await request.json();
    const cleanEmail = String(body?.email || '').trim().toLowerCase();
    const cleanFullName = String(body?.fullName || '').trim().slice(0, 120);
    const requestedRole = String(body?.role || 'OBSERVER').trim().toUpperCase();
    const workspace = body?.workspace ? String(body.workspace).trim() : 'NONE';

    if (!cleanEmail || !EMAIL_REGEX.test(cleanEmail)) {
      return NextResponse.json(
        { error: GLOSSARY?.ERRORS?.MISSING_EMAIL || 'A valid email is required' },
        { status: 400 }
      );
    }

    if (!ALLOWED_ROLES.has(requestedRole)) {
      return NextResponse.json({ error: 'Invalid role specified.' }, { status: 400 });
    }

    const origin = resolveTrustedOrigin(request);

    let workspaceName = GLOSSARY?.DEFAULT_WORKSPACE_NAME || 'Workspace';

    if (workspace && workspace !== 'NONE') {
      const { data: storeData } = await supabaseAdmin
        .from('storefronts')
        .select('business_name')
        .eq('id', workspace)
        .maybeSingle();

      if (storeData?.business_name) {
        workspaceName = storeData.business_name;
      } else {
        const { data: clientData } = await supabaseAdmin
          .from('clients')
          .select('name')
          .eq('id', workspace)
          .maybeSingle();
        if (clientData?.name) workspaceName = clientData.name;
      }
    }

    let linkData: Record<string, any> | null = null;
    let linkError: Error | null = null;

    // ATTEMPT 1: Generate a fresh invite link
    const inviteResponse = await supabaseAdmin.auth.admin.generateLink({
      type: 'invite',
      email: cleanEmail,
      options: {
        data: {
          full_name: cleanFullName,
          role: requestedRole,
          workspace_id: workspace === 'NONE' ? null : workspace,
        },
      },
    });

    // ATTEMPT 2: If already registered, pivot to a Magic Link
    if (inviteResponse.error?.message?.includes('already been registered')) {
      const magicLinkResponse = await supabaseAdmin.auth.admin.generateLink({
        type: 'magiclink',
        email: cleanEmail,
      });
      linkData = magicLinkResponse.data;
      linkError = magicLinkResponse.error;
    } else {
      linkData = inviteResponse.data;
      linkError = inviteResponse.error;
    }

    if (linkError) throw linkError;

    // Persist profile details cleanly
    if (linkData?.user?.id) {
      await supabaseAdmin.from('profiles').upsert(
        {
          id: linkData.user.id,
          email: cleanEmail,
          full_name: cleanFullName,
          role: requestedRole,
          workspace_id: workspace === 'NONE' ? null : workspace,
        },
        { onConflict: 'id' }
      );
    }

    let secureLink = `${origin}/login`;
    if (linkData?.properties?.hashed_token) {
      const typeParam = linkData.properties.verification_type || 'invite';
      secureLink = `${origin}/api/auth/callback?token_hash=${encodeURIComponent(
        linkData.properties.hashed_token
      )}&type=${encodeURIComponent(typeParam)}`;
    }

    const resend = new Resend(process.env.RESEND_API_KEY!);
    const { error: emailError } = await resend.emails.send({
      from:
        process.env.EMAIL_FROM_ADDRESS ||
        'Alternative Solutions <system@alternativesolutions.io>',
      to: cleanEmail,
      subject: EMAIL_COPY?.INVITE_SUBJECT || 'Access Granted: Secure Workspace',
      react: (
        <PortalInviteEmail
          clientName={cleanFullName || GLOSSARY?.ROLES?.DEFAULT_OPERATOR || 'Operator'}
          workspaceName={workspaceName}
          magicLink={secureLink}
          role={
            requestedRole === 'CLIENT_OWNER'
              ? GLOSSARY?.ROLES?.CLIENT_OWNER || 'Client Owner'
              : requestedRole
          }
        />
      ),
    });

    if (emailError) throw emailError;

    return NextResponse.json({ success: true, user: linkData?.user }, { status: 200 });
  } catch (error: any) {
    console.error('Invite Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}