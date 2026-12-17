/* src/app/api/auth/callback/route.ts */
import { NextResponse } from 'next/server';
import type { EmailOtpType } from '@supabase/supabase-js';
import { createClient } from '@/utils/supabase/server';
import { isAdminEmail } from '@/utils/portal';

const ALLOWED_OTP_TYPES = new Set<EmailOtpType>([
  'magiclink',
  'invite',
  'email',
  'recovery',
  'signup',
  'email_change',
]);

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);

  const code = requestUrl.searchParams.get('code');
  const token_hash = requestUrl.searchParams.get('token_hash');
  const rawType = requestUrl.searchParams.get('type') as EmailOtpType | null;

  const supabase = await createClient();
  let userToRoute = null;

  if (code) {
    const { error, data } = await supabase.auth.exchangeCodeForSession(code);
    if (!error && data?.user) {
      userToRoute = data.user;
    } else {
      console.error('PKCE Exchange Error:', error?.message);
    }
  } else if (token_hash && rawType && ALLOWED_OTP_TYPES.has(rawType)) {
    const { error, data } = await supabase.auth.verifyOtp({
      type: rawType,
      token_hash,
    });
    if (!error && data?.user) {
      userToRoute = data.user;
    } else {
      console.error('OTP Verification Error:', error?.message);
    }
  }

  if (userToRoute) {
    // Admin email always has master dashboard clearance
    if (isAdminEmail(userToRoute.email)) {
      return NextResponse.redirect(new URL('/dashboard', requestUrl.origin));
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role, workspace_id, status')
      .eq('id', userToRoute.id)
      .maybeSingle();

    if (profile) {
      if (profile.status === 'INVITED' || profile.status === 'PENDING') {
        await supabase
          .from('profiles')
          .update({ status: 'ACTIVE' })
          .eq('id', userToRoute.id);
      }

      if (profile.role === 'ADMIN' || profile.role === 'STAFF') {
        return NextResponse.redirect(new URL('/dashboard', requestUrl.origin));
      }
    }

    return NextResponse.redirect(new URL('/portal', requestUrl.origin));
  }

  return NextResponse.redirect(
    new URL('/login?error=Invalid_or_expired_link', requestUrl.origin)
  );
}