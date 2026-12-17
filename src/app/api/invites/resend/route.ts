import { NextResponse } from 'next/server';
import { createClient as createAdminClient } from '@supabase/supabase-js';
import { createClient } from '@/utils/supabase/server';
import { isAdminEmail } from '@/utils/portal';
import { Resend } from 'resend';
import PortalInviteEmail from '@/components/emails/PortalInviteEmail';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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

    const { email } = await request.json();
    const cleanEmail = String(email || '').trim().toLowerCase();

    if (!cleanEmail || !EMAIL_REGEX.test(cleanEmail)) {
      return NextResponse.json({ error: 'A valid email is required' }, { status: 400 });
    }

    // 2. Generate the invite link
    const { data, error } = await supabaseAdmin.auth.admin.generateLink({
      type: 'invite',
      email: cleanEmail,
    });

    if (error?.status === 422 || error?.code === 'email_exists') {
      return NextResponse.json(
        { error: 'User is already verified and active. No need to resend.' },
        { status: 400 }
      );
    }

    if (error) {
      console.error('Supabase Link Generation Error:', error);
      throw error;
    }

    // 3. Fire custom React Email via Resend
    const resend = new Resend(process.env.RESEND_API_KEY);
    const { error: resendError } = await resend.emails.send({
      from: 'Courtney <hello@alternativesolutions.io>',
      to: [cleanEmail],
      subject: 'Workspace Access Granted',
      react: PortalInviteEmail({ magicLink: data.properties.action_link }),
    });

    if (resendError) {
      console.error('Resend Dispatch Error:', resendError);
      throw resendError;
    }

    return NextResponse.json(
      { success: true, message: 'Invite dispatched via Resend' },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Resend Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}