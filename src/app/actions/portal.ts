/* src/app/actions/portal.ts */
'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/utils/supabase/server';
import { hasPortalAccess } from '@/config/lifecycle';
import { ROUTES } from '@/config/routes';
import { isAdminEmail } from '@/utils/portal';
import { userHasStorefrontAccess } from '@/utils/portal-server';
import { sendPushToAdmins } from '@/lib/push';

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
    .select('id, contact_email, status, capabilities, gallery_items')
    .eq('id', clientId)
    .single();

  if (fetchError || !store) {
    return { success: false, error: 'Storefront not found.' };
  }

  if (!isAdmin) {
    const hasAccess = await userHasStorefrontAccess(supabase, user.email, store);
    if (!hasAccess) {
      return { success: false, error: 'Unauthorized workspace access.' };
    }

    if (!hasPortalAccess(store.status) || store.status === 'ONBOARDING') {
      return { success: false, error: 'Storefront editing is currently locked.' };
    }

    if (Array.isArray(payload.capabilities)) {
      const existingCaps = Array.isArray(store.capabilities) ? store.capabilities : [];
      if (payload.capabilities.length < existingCaps.length) {
        return {
          success: false,
          error:
            'Deleting existing departments, services, or add-ons is restricted. Please message Support Desk if a section needs to be removed.',
        };
      }
      if (payload.capabilities.length > existingCaps.length) {
        return {
          success: false,
          error:
            'Adding new departments, services, or add-ons requires approval. Please use the Request New button instead.',
        };
      }
    }

    if (Array.isArray(payload.gallery_items)) {
      const existingGallery = Array.isArray(store.gallery_items) ? store.gallery_items : [];
      if (payload.gallery_items.length < existingGallery.length) {
        return {
          success: false,
          error:
            'Removing live menu or catalog cards is restricted. Please refresh the page or message Support Desk for removals.',
        };
      }
      if (payload.gallery_items.length > existingGallery.length) {
        return {
          success: false,
          error:
            'Adding new menu or catalog cards requires approval. Please use the Request Item button instead.',
        };
      }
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

export async function requestStorefrontAddition(
  clientId: string,
  input: {
    itemType: string;
    title: string;
    parentCategory?: string;
    price?: string;
    description?: string;
    notes?: string;
  }
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email) {
    return { success: false, error: 'You must be signed in to submit a request.' };
  }

  const isAdmin = isAdminEmail(user.email);

  const { data: store, error: fetchError } = await supabase
    .from('storefronts')
    .select('id, contact_email, status, business_name')
    .eq('id', clientId)
    .single();

  if (fetchError || !store) {
    return { success: false, error: 'Storefront not found.' };
  }

  if (!isAdmin) {
    const hasAccess = await userHasStorefrontAccess(supabase, user.email, store);
    if (!hasAccess) {
      return { success: false, error: 'Unauthorized workspace access.' };
    }

    if (!hasPortalAccess(store.status) || store.status === 'ONBOARDING') {
      return { success: false, error: 'Workspace requests are currently locked.' };
    }
  }

  const cleanType = String(input?.itemType || 'Section').trim().slice(0, 60);
  const cleanTitle = String(input?.title || '').trim().slice(0, 120);
  const cleanParent = String(input?.parentCategory || '').trim().slice(0, 120);
  const cleanPrice = String(input?.price || '').trim().slice(0, 60);
  const cleanDesc = String(input?.description || '').trim().slice(0, 1500);
  const cleanNotes = String(input?.notes || '').trim().slice(0, 1000);

  if (!cleanTitle) {
    return { success: false, error: 'Please enter a name for the new item.' };
  }

  const detailLines = [
    `Request Type: Add New ${cleanType}`,
    ...(cleanParent ? [`Target Section: ${cleanParent}`] : []),
    `Proposed Name: ${cleanTitle}`,
    ...(cleanPrice ? [`Price / Availability: ${cleanPrice}`] : []),
    ...(cleanDesc ? [`\nDescription:\n${cleanDesc}`] : []),
    ...(cleanNotes ? [`\nExtra Notes / Photo Location:\n${cleanNotes}`] : []),
  ];

  const { error: insertError } = await supabase.from('support_tickets').insert([
    {
      storefront_id: clientId,
      category: 'Storefront Update',
      topic: `Addition Request (${cleanType}): ${cleanTitle}`,
      details: detailLines.join('\n'),
      status: 'OPEN',
    },
  ]);

  if (insertError) {
    console.error('requestStorefrontAddition error:', insertError);
    return { success: false, error: insertError.message };
  }

  sendPushToAdmins(
    {
      title: `${store.business_name || 'Client'} • New ${cleanType} Request`,
      body: cleanParent ? `${cleanTitle} (in ${cleanParent})` : cleanTitle,
      url: ROUTES.DASHBOARD.SUPPORT_DESK,
      tag: `addition-${clientId}`,
    },
    'support_messages'
  ).catch(() => {});

  revalidatePath(ROUTES.DASHBOARD.HOME);
  revalidatePath(ROUTES.DASHBOARD.SUPPORT_DESK);
  revalidatePath(ROUTES.PORTAL.SUPPORT(clientId));
  revalidatePath(ROUTES.PORTAL.OVERVIEW(clientId));

  return { success: true };
}
