/* src/app/actions/portal.ts */
'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/utils/supabase/server';
import { hasPortalAccess } from '@/config/lifecycle';
import { ROUTES } from '@/config/routes';
import { isAdminEmail } from '@/utils/portal';

// Columns clients are strictly forbidden from mutating through the portal editor
const PROTECTED_STOREFRONT_COLUMNS = new Set([
  'id',
  'created_at',
  'updated_at',
  'slug',
  'status',
  'is_published',
  'plan_tier',
  'billing_method',
  'paid_through_date',
  'cash_pass_term',
  'cash_pass_status',
  'cash_payment_due_date',
  'cash_pass_offer_sent_at',
  'stripe_customer_id',
  'stripe_subscription_id',
  'current_period_end',
  'custom_domain',
  'domain_verified',
  'is_template',
  'contact_email',
  'engine_mode',
  'theme_style',
  'hero_layout',
  'content_layout',
  'about_layout',
  'brand_color',
  'secondary_brand_color',
  'last_login',
  'audit_notes',
]);

export async function saveClientStorefrontContent(
  clientId: string,
  payload: Record<string, unknown>
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email) {
    return { success: false, error: 'You must be signed in to save changes.' };
  }

  const isAdmin = isAdminEmail(user.email);

  const { data: store, error: fetchError } = await supabase
    .from('storefronts')
    .select('id, contact_email, status')
    .eq('id', clientId)
    .single();

  if (fetchError || !store) {
    return { success: false, error: 'Storefront not found.' };
  }

  if (!isAdmin) {
    const ownsStore =
      store.contact_email?.trim().toLowerCase() === user.email.trim().toLowerCase();

    if (!ownsStore) {
      return { success: false, error: 'Unauthorized workspace access.' };
    }

    if (!hasPortalAccess(store.status) || store.status === 'ONBOARDING') {
      return { success: false, error: 'Storefront editing is currently locked.' };
    }
  }

  const sanitizedUpdates: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(payload)) {
    if (!PROTECTED_STOREFRONT_COLUMNS.has(key) && value !== undefined) {
      sanitizedUpdates[key] = value;
    }
  }

  if (Object.keys(sanitizedUpdates).length === 0) {
    return { success: true };
  }

  const { error: updateError } = await supabase
    .from('storefronts')
    .update(sanitizedUpdates)
    .eq('id', clientId);

  if (updateError) {
    console.error('saveClientStorefrontContent error:', updateError);
    return { success: false, error: updateError.message };
  }

  revalidatePath(ROUTES.PORTAL.STOREFRONT(clientId));
  revalidatePath(ROUTES.PORTAL.OVERVIEW(clientId));

  return { success: true };
}