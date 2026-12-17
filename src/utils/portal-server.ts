/* src/utils/portal-server.ts */
import { redirect } from 'next/navigation';
import type { SupabaseClient } from '@supabase/supabase-js';
import { createClient } from '@/utils/supabase/server';
import { hasPortalAccess } from '@/config/lifecycle';
import { ROUTES } from '@/config/routes';
import { isAdminEmail } from '@/utils/portal';

/**
 * Single Source of Truth for server-side storefront authorization:
 * returns true if the user is Admin, matches storefronts.contact_email,
 * or is linked in workspace_members.
 */
export async function userHasStorefrontAccess(
  supabase: SupabaseClient,
  userEmail: string,
  store: { id: string; contact_email?: string | null }
): Promise<boolean> {
  const normalized = userEmail.trim().toLowerCase();
  if (!normalized) return false;
  if (isAdminEmail(normalized)) return true;

  if (store.contact_email?.trim().toLowerCase() === normalized) {
    return true;
  }

  const { data: membership } = await supabase
    .from('workspace_members')
    .select('id')
    .eq('storefront_id', store.id)
    .ilike('member_email', normalized)
    .maybeSingle();

  return Boolean(membership);
}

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
    .select('id, status, contact_email, is_template')
    .eq('id', clientId)
    .single();

  if (!store) {
    redirect(ROUTES.PORTAL.ROOT);
  }

  const hasAccess = await userHasStorefrontAccess(supabase, user.email, store);

  if (!hasAccess || store.is_template || !hasPortalAccess(store.status)) {
    redirect(ROUTES.PORTAL.ROOT);
  }

  if (store.status === 'ONBOARDING') {
    redirect(ROUTES.PORTAL.OVERVIEW(clientId));
  }
}
