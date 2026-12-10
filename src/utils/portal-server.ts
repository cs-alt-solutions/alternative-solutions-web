/* src/utils/portal-server.ts */
import { redirect } from 'next/navigation';
import { createClient } from '@/utils/supabase/server';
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
    .select('status')
    .eq('id', clientId)
    .single();

  if (!store) {
    redirect(ROUTES.PORTAL.ROOT);
  }

  if (store.status === 'ONBOARDING') {
    redirect(ROUTES.PORTAL.OVERVIEW(clientId));
  }
}