/* src/app/portal/[clientId]/layout.tsx */
import { redirect } from 'next/navigation';
import { createClient } from '@/utils/supabase/server';
import PortalSidebar from '@/components/portal/core/PortalSidebar';
import PortalHeader from '@/components/portal/core/PortalHeader';
import { hasPortalAccess } from '@/config/lifecycle';
import { ROUTES } from '@/config/routes';
import { isAdminEmail } from '@/utils/portal';

export default async function PortalLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ clientId: string }> | { clientId: string };
}) {
  const { clientId } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email) {
    redirect(ROUTES.PUBLIC.LOGIN);
  }

  const isAdmin = isAdminEmail(user.email);

  const { data: store } = await supabase
    .from('storefronts')
    .select('id, status, contact_email, is_template')
    .eq('id', clientId)
    .single();

  if (!store) {
    redirect(ROUTES.PORTAL.ROOT);
  }

  if (!isAdmin) {
    const ownsStore =
      store.contact_email?.trim().toLowerCase() === user.email.trim().toLowerCase();

    if (!ownsStore || store.is_template || !hasPortalAccess(store.status)) {
      redirect(ROUTES.PORTAL.ROOT);
    }

    // Track last_login reliably for both single-store and multi-store clients
    await supabase
      .from('storefronts')
      .update({ last_login: new Date().toISOString() })
      .eq('id', clientId);
  }

  const isOnboardingLock = store.status === 'ONBOARDING' && !isAdmin;

  return (
    <div className="flex h-screen w-full bg-[#0B0F19] overflow-hidden relative">
      {/* GLOBAL WATERMARK */}
      <div className="fixed inset-0 pointer-events-none flex items-center justify-center z-0 opacity-[0.07]">
        <img
          src="/logo.png"
          alt="Alternative Solutions Watermark"
          className="w-150 h-150 md:w-250 md:h-250 object-contain grayscale max-w-none"
        />
      </div>

      {/* Hide navigation sidebar while a non-admin client is completing Brain Dump */}
      {!isOnboardingLock && <PortalSidebar clientId={clientId} />}

      <div className="flex-1 flex flex-col h-full overflow-hidden relative w-full z-10">
        <div className={isOnboardingLock ? 'transition-all' : 'lg:pl-0 pl-14 transition-all'}>
          <PortalHeader clientId={clientId} />
        </div>

        <main className="flex-1 overflow-y-auto p-4 lg:p-8 relative z-10">
          {children}
        </main>
      </div>
    </div>
  );
}