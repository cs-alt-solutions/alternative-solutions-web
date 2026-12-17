/* src/utils/portal-server.ts */
import { redirect } from 'next/navigation';
import { createClient } from '@/utils/supabase/server';
import { hasPortalAccess } from '@/config/lifecycle';
import { ROUTES } from '@/config/routes';
import { isAdminEmail } from '@/utils/portal';

export async function guardOnboardingSubroute(clientId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email) {
    redirect(ROUTES.PUBLIC.LOGIN);
  }

  if (isAdminEmail(user.email)) {
    return;
  }

  const { data: store } = await supabase
    .from('storefronts')
    .select('status, contact_email, is_template')
    .eq('id', clientId)
    .single();

  if (!store) {
    redirect(ROUTES.PORTAL.ROOT);
  }

  const ownsStore =
    store.contact_email?.trim().toLowerCase() === user.email.trim().toLowerCase();

  if (!ownsStore || store.is_template || !hasPortalAccess(store.status)) {
    redirect(ROUTES.PORTAL.ROOT);
  }

  if (store.status === 'ONBOARDING') {
    redirect(ROUTES.PORTAL.OVERVIEW(clientId));
  }
}