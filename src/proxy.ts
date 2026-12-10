/* src/proxy.ts */
import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { isAdminEmail } from '@/utils/portal';

export async function proxy(request: NextRequest) {
  const url = request.nextUrl;

  let supabaseResponse = NextResponse.next({
    request: { headers: request.headers },
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          request.cookies.set({ name, value, ...options });
          supabaseResponse = NextResponse.next({ request: { headers: request.headers } });
          supabaseResponse.cookies.set({ name, value, ...options });
        },
        remove(name: string, options: CookieOptions) {
          request.cookies.set({ name, value: '', ...options });
          supabaseResponse = NextResponse.next({ request: { headers: request.headers } });
          supabaseResponse.cookies.set({ name, value: '', ...options });
        },
      },
    }
  );

  const isDashboardRoute = url.pathname.startsWith('/dashboard');
  const isPortalRoute = url.pathname.startsWith('/portal');

  // Refresh session and enforce auth on protected HQ & Client Portal routes across ALL hosts
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (isDashboardRoute) {
    if (!user) {
      const redirectUrl = url.clone();
      redirectUrl.pathname = '/login';
      return NextResponse.redirect(redirectUrl);
    }
    if (!isAdminEmail(user.email)) {
      const redirectUrl = url.clone();
      redirectUrl.pathname = '/portal';
      return NextResponse.redirect(redirectUrl);
    }
  }

  if (isPortalRoute && !user) {
    const redirectUrl = url.clone();
    redirectUrl.pathname = '/login';
    return NextResponse.redirect(redirectUrl);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};