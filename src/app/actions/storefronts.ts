/* src/app/actions/storefronts.ts */
'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/utils/supabase/server';
import { dispatchSystemEmail } from '@/app/actions/emails';
import { isAdminEmail } from '@/utils/portal';
import { hasPortalAccess } from '@/config/lifecycle';

const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_IMAGE_EXTS = new Set(['png', 'jpg', 'jpeg', 'webp', 'gif', 'avif']);
const ALLOWED_IMAGE_MIMES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'image/avif',
]);
const ALLOWED_CTA_LAYOUTS = new Set([
  'shadow',
  'full',
  'split-left',
  'split-right',
  'docked-left',
  'docked-right',
]);

function validateImageFile(file: File | null): { ext: string; contentType: string } | null {
  if (!file || typeof file === 'string' || file.size === 0) return null;

  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error('Image file exceeds the 10 MB limit.');
  }

  const ext = (file.name.split('.').pop() || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  if (!ALLOWED_IMAGE_EXTS.has(ext) || (file.type && !ALLOWED_IMAGE_MIMES.has(file.type))) {
    throw new Error('Unsupported image format. Allowed: PNG, JPG, WEBP, GIF, AVIF.');
  }

  return {
    ext,
    contentType: file.type || (ext === 'jpg' ? 'image/jpeg' : `image/${ext}`),
  };
}

// ==========================================
// 🛡️ THE UNIVERSAL BOUNCER (SECURITY LOCK)
// ==========================================
async function verifyClearance(targetStoreId?: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !user.email) {
    throw new Error('Security Violation: No active authenticated session.');
  }

  const isAdmin = isAdminEmail(user.email);

  if (!targetStoreId) {
    if (!isAdmin) {
      throw new Error('Security Violation: Insufficient clearance for system-level action.');
    }
    return { supabase, user, isAdmin: true as const, store: null };
  }

  const { data: store, error } = await supabase
    .from('storefronts')
    .select('id, slug, status, contact_email, social_links')
    .eq('id', targetStoreId)
    .single();

  if (error || !store) {
    throw new Error('Storefront not found.');
  }

  if (isAdmin) {
    return { supabase, user, isAdmin: true as const, store };
  }

  const ownsStore =
    store.contact_email?.trim().toLowerCase() === user.email.trim().toLowerCase();

  if (!ownsStore) {
    throw new Error('Security Violation: You do not have authorization to modify this storefront.');
  }

  if (!hasPortalAccess(store.status) || store.status === 'ONBOARDING') {
    throw new Error('Security Violation: Storefront editing is currently locked.');
  }

  return { supabase, user, isAdmin: false as const, store };
}

// ==========================================
// 🚀 ACTIONS
// ==========================================

export async function createStorefront(formData: FormData) {
  const { supabase } = await verifyClearance();

  const rawSlug = String(formData.get('slug') || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/(^-|-$)+/g, '');
  if (!rawSlug) throw new Error('Slug is required');

  async function uploadFile(file: File | null, prefix: string) {
    const validated = validateImageFile(file);
    if (!validated || !file) return null;

    const filePath = `${rawSlug}/${prefix}-${Date.now()}.${validated.ext}`;
    const { error } = await supabase.storage
      .from('client-assets')
      .upload(filePath, file, { contentType: validated.contentType });
    if (error) return null;

    const { data: publicUrlData } = supabase.storage.from('client-assets').getPublicUrl(filePath);
    return publicUrlData.publicUrl;
  }

  const heroFile = formData.get('hero_file') as File | null;
  const aboutFile = formData.get('about_file') as File | null;

  const heroUrl =
    (await uploadFile(heroFile, 'hero')) ||
    'https://placehold.co/1920x1080/18181b/a1a1aa?text=NO+HERO+IMAGE';
  const aboutUrl =
    (await uploadFile(aboutFile, 'about')) ||
    'https://placehold.co/800x800/18181b/a1a1aa?text=NO+ABOUT+IMAGE';

  const storefrontData = {
    business_name: formData.get('business_name'),
    slug: rawSlug,
    tagline: formData.get('tagline'),
    brand_color: formData.get('brand_color'),
    theme_style: formData.get('theme_style') || 'industrial',
    hero_layout: formData.get('hero_layout') || 'center',
    content_layout: formData.get('content_layout') || 'classic',
    about_layout: formData.get('about_layout') || 'split',
    is_template: formData.get('is_template') === 'true',
    is_published: false,
    hero_image: heroUrl,
    about_image: aboutUrl,
    subtext: 'Welcome to our new digital storefront.',
    contact_email: `hello@${rawSlug}.com`,
    primary_cta: 'Get Started',
    secondary_cta: 'Learn More',
    about_heading: 'About Us',
    about_bio:
      'We are a local business dedicated to providing top-tier services and products to our community. Check out our gallery to see recent work!',
    social_url: 'https://facebook.com',
    gallery_items: [],
    logo_size: 'large',
    industry_tag: formData.get('industry_tag') || 'General',
    audit_notes: [],
  };

  const { error } = await supabase.from('storefronts').insert(storefrontData);
  if (error) throw new Error('Failed to create storefront.');

  revalidatePath('/dashboard/storefronts', 'layout');
  revalidatePath('/', 'layout');
}

export async function updateStorefrontCore(id: string, formData: FormData) {
  const { supabase } = await verifyClearance();

  const updateData: Record<string, unknown> = {};

  const fields = [
    'business_name',
    'slug',
    'tagline',
    'subtext',
    'primary_cta',
    'secondary_cta',
    'brand_color',
    'theme_style',
    'hero_layout',
    'content_layout',
    'about_layout',
    'about_heading',
    'about_bio',
    'capabilities_heading',
    'gallery_heading',
    'contact_email',
    'logo_size',
    'industry_tag',
    'map_embed_url',
    'lead_inquiry_types',
    'ordering_url',
  ];

  fields.forEach((field) => {
    if (formData.has(field)) {
      updateData[field] = formData.get(field);
    }
  });

  if (formData.has('capabilities')) {
    try {
      updateData.capabilities = JSON.parse(formData.get('capabilities') as string);
    } catch {
      throw new Error('Invalid JSON payload for capabilities.');
    }
  }
  if (formData.has('operational_terms')) {
    try {
      updateData.operational_terms = JSON.parse(formData.get('operational_terms') as string);
    } catch {
      throw new Error('Invalid JSON payload for operational_terms.');
    }
  }
  if (formData.has('is_template')) {
    updateData.is_template = formData.get('is_template') === 'true';
  }
  if (formData.has('is_published')) {
    updateData.is_published = formData.get('is_published') === 'true';
  }

  if (Object.keys(updateData).length > 0) {
    const { error } = await supabase.from('storefronts').update(updateData).eq('id', id);
    if (error) throw new Error(error.message);
  }

  revalidatePath('/dashboard/storefronts', 'layout');
  revalidatePath('/', 'layout');
}

export async function updateStorefrontMedia(id: string, _slug: string, formData: FormData) {
  const { supabase, isAdmin, store } = await verifyClearance(id);
  if (!store?.slug) throw new Error('Storefront slug not found.');

  const safeSlug = store.slug.replace(/[^a-z0-9-]/gi, '-').toLowerCase();

  async function uploadFile(file: File | null, prefix: string) {
    const validated = validateImageFile(file);
    if (!validated || !file) return null;

    const filePath = `${safeSlug}/${prefix}-${Date.now()}.${validated.ext}`;
    const { error } = await supabase.storage
      .from('client-assets')
      .upload(filePath, file, { contentType: validated.contentType });

    if (error) {
      console.error(`Storage Upload Error (${prefix}):`, error.message);
      throw new Error(`Failed to upload ${prefix} image. Check RLS policies.`);
    }

    const { data } = supabase.storage.from('client-assets').getPublicUrl(filePath);
    return data.publicUrl;
  }

  const heroFile = formData.get('hero_file') as File | null;
  const aboutFile = formData.get('about_file') as File | null;
  const logoFile = formData.get('logo_file') as File | null;
  const ctaFile = formData.get('cta_file') as File | null;
  const clearCtaImage = formData.get('clear_cta_image') === 'true';
  const rawCtaLayout = formData.get('cta_layout') as string | null;
  const logoSize = formData.get('logo_size') as string | null;
  const heroPosition = formData.get('hero_position') as string | null;

  const heroUrl = await uploadFile(heroFile, 'hero');
  const aboutUrl = await uploadFile(aboutFile, 'about');
  const logoUrl = await uploadFile(logoFile, 'logo');
  const ctaUrl = await uploadFile(ctaFile, 'cta');

  const updateData: Record<string, unknown> = {};
  if (heroUrl) updateData.hero_image = heroUrl;
  if (aboutUrl) updateData.about_image = aboutUrl;
  if (logoUrl) updateData.brand_logo = logoUrl;
  if (isAdmin && logoSize) updateData.logo_size = logoSize;
  if (isAdmin && heroPosition) updateData.hero_position = heroPosition;

  const validCtaLayout =
    isAdmin && rawCtaLayout && ALLOWED_CTA_LAYOUTS.has(rawCtaLayout) ? rawCtaLayout : null;

  if (ctaUrl || clearCtaImage || validCtaLayout) {
    const existingSocials =
      store.social_links && typeof store.social_links === 'object' && !Array.isArray(store.social_links)
        ? (store.social_links as Record<string, unknown>)
        : {};

    const nextSocials: Record<string, unknown> = { ...existingSocials };
    if (ctaUrl) nextSocials.cta_image = ctaUrl;
    if (clearCtaImage) nextSocials.cta_image = '';
    if (validCtaLayout) nextSocials.cta_layout = validCtaLayout;
    updateData.social_links = nextSocials;
  }

  if (Object.keys(updateData).length > 0) {
    const { error } = await supabase.from('storefronts').update(updateData).eq('id', id);
    if (error) throw new Error(`Database Update Error: ${error.message}`);
  }

  revalidatePath('/dashboard/storefronts', 'layout');
  revalidatePath('/', 'layout');
  return { success: true, updatedMedia: updateData };
}

export async function updateStorefrontCapabilities(id: string, capabilities: any[]) {
  const { supabase } = await verifyClearance(id);

  const { error } = await supabase.from('storefronts').update({ capabilities }).eq('id', id);
  if (error) throw new Error(error.message);

  revalidatePath('/dashboard/storefronts', 'layout');
  revalidatePath('/', 'layout');
}

export async function updateStorefrontGallery(id: string, _slug: string, formData: FormData) {
  const { supabase, store } = await verifyClearance(id);
  if (!store?.slug) throw new Error('Storefront slug not found.');

  const safeSlug = store.slug.replace(/[^a-z0-9-]/gi, '-').toLowerCase();
  const files = formData.getAll('images') as File[];

  if (files.length === 0) return;

  const uploadedUrls = [];

  for (const file of files) {
    const validated = validateImageFile(file);
    if (!validated) continue;

    const cleanFileName = file.name.replace(/[^a-z0-9.]/gi, '_').slice(0, 80);
    const filePath = `${safeSlug}/gallery/${Date.now()}-${cleanFileName}`;
    const { error } = await supabase.storage
      .from('client-assets')
      .upload(filePath, file, { contentType: validated.contentType });

    if (!error) {
      const { data } = supabase.storage.from('client-assets').getPublicUrl(filePath);
      uploadedUrls.push({
        imageUrl: data.publicUrl,
        title: '',
        service: 'MAIN PORTFOLIO',
        description: '',
      });
    }
  }

  const { data: currentStore } = await supabase
    .from('storefronts')
    .select('gallery_items')
    .eq('id', id)
    .single();
  const existingItems = currentStore?.gallery_items || [];
  const updatedGallery = [...existingItems, ...uploadedUrls];

  const { error: updateError } = await supabase
    .from('storefronts')
    .update({ gallery_items: updatedGallery })
    .eq('id', id);

  if (updateError) throw new Error('Database sync failed');

  revalidatePath('/dashboard/storefronts', 'layout');
  revalidatePath('/', 'layout');
  return { success: true, gallery_items: updatedGallery };
}

export async function removeImageFromGallery(storeId: string, imageUrlToRemove: string) {
  const { supabase } = await verifyClearance(storeId);

  const { data: store, error: fetchError } = await supabase
    .from('storefronts')
    .select('slug, gallery_items')
    .eq('id', storeId)
    .single();

  if (fetchError || !store) throw new Error('Failed to find store data');

  const currentGallery = store.gallery_items || [];
  const filename = imageUrlToRemove.split('/').pop()?.split('?')[0];

  const updatedGallery = currentGallery.filter((item: any) => {
    const stringifiedItem = JSON.stringify(item);
    if (filename && stringifiedItem.includes(filename)) return false;
    if (stringifiedItem.includes(imageUrlToRemove)) return false;
    return true;
  });

  const { error: updateError } = await supabase
    .from('storefronts')
    .update({ gallery_items: updatedGallery })
    .eq('id', storeId);

  if (updateError) throw new Error('Failed to delete image from gallery array.');

  revalidatePath('/dashboard/storefronts', 'layout');
  revalidatePath(`/${store.slug}`, 'page');
  revalidatePath('/', 'layout');
  return { success: true };
}

export async function deleteStorefront(id: string) {
  const { supabase } = await verifyClearance();

  const { data, error } = await supabase.from('storefronts').delete().eq('id', id).select();

  if (error) throw new Error(`Failed to delete storefront: ${error.message}`);
  if (!data || data.length === 0) throw new Error('Delete BLOCKED by Supabase RLS.');

  revalidatePath('/dashboard/storefronts', 'layout');
  revalidatePath('/dashboard', 'layout');
  revalidatePath('/', 'layout');
  return { success: true };
}

export async function dispatchStagingReview(
  id: string,
  slug: string,
  businessName: string,
  contactEmail: string,
  planTier: string,
  clientName: string
) {
  const { supabase } = await verifyClearance();

  const { data: storeData } = await supabase
    .from('storefronts')
    .select('audit_notes')
    .eq('id', id)
    .single();

  const dispatchLog = {
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    author: 'ADMIN',
    type: 'REVIEW_DISPATCHED',
    message: 'Staging architecture link securely transmitted to client for verification.',
  };

  const updatedLogs = [...(storeData?.audit_notes || []), dispatchLog];

  const { error: dbError } = await supabase
    .from('storefronts')
    .update({
      status: 'IN_REVIEW',
      audit_notes: updatedLogs,
    })
    .eq('id', id);

  if (dbError) throw new Error(`Database update failed: ${dbError.message}`);

  const previewUrl = `https://storefronts.alternativesolutions.io/${slug}`;

  const emailResult = await dispatchSystemEmail({
    to: contactEmail,
    subject: `Staging Ready • Review Your Blueprint: ${businessName}`,
    type: 'STAGING_REVIEW',
    data: {
      clientName: clientName,
      businessName: businessName,
      previewUrl: previewUrl,
      planTier: planTier || 'Foundation Plan',
      storefrontId: id,
    },
  });

  if (!emailResult.success) throw new Error(emailResult.error || 'Failed to dispatch review email.');

  revalidatePath('/dashboard/storefronts', 'layout');
  revalidatePath('/dashboard', 'layout');
  revalidatePath('/', 'layout');
  return { success: true };
}

export async function quickUpdateStorefrontStatus(id: string, newStatus: string, logEntry?: any) {
  const { supabase } = await verifyClearance();

  const { data: currentStore } = await supabase
    .from('storefronts')
    .select('status, audit_notes')
    .eq('id', id)
    .single();

  const previousStatus = currentStore?.status || 'PENDING_BUILD';
  const currentLogs = Array.isArray(currentStore?.audit_notes) ? currentStore.audit_notes : [];
  const now = new Date().toISOString();

  const normalizedLog = {
    id: logEntry?.id || crypto.randomUUID(),
    timestamp: logEntry?.timestamp || now,
    author: logEntry?.author || 'ADMIN',
    type: logEntry?.type || newStatus,
    fromStatus: previousStatus,
    toStatus: newStatus,
    message:
      logEntry?.message ||
      `Status shifted from ${previousStatus.replace(/_/g, ' ')} to ${newStatus.replace(/_/g, ' ')}.`,
  };

  const { error } = await supabase
    .from('storefronts')
    .update({
      status: newStatus,
      updated_at: now,
      audit_notes: [...currentLogs, normalizedLog],
    })
    .eq('id', id);

  if (error) throw new Error(error.message);

  revalidatePath(`/dashboard/storefronts/${id}`, 'layout');
  revalidatePath('/dashboard/storefronts', 'layout');
  revalidatePath('/', 'layout');
  return { success: true, log: normalizedLog, updatedAt: now };
}

export async function quickToggleStorefrontFlags(
  id: string,
  payload: { is_published?: boolean; is_template?: boolean }
) {
  const { supabase } = await verifyClearance();

  const { error } = await supabase.from('storefronts').update(payload).eq('id', id);

  if (error) throw new Error(error.message);

  revalidatePath('/dashboard/storefronts', 'layout');
  revalidatePath('/', 'layout');
  return { success: true };
}

export async function addStorefrontAuditLog(
  storeId: string,
  author: string,
  type: string,
  message: string
) {
  const { supabase, isAdmin } = await verifyClearance(storeId);

  const { data: store, error: fetchError } = await supabase
    .from('storefronts')
    .select('audit_notes')
    .eq('id', storeId)
    .single();

  if (fetchError || !store) throw new Error('Storefront not found in database.');

  const safeAuthor = isAdmin ? String(author || 'ADMIN').slice(0, 40) : 'CLIENT';
  const safeType = String(type || 'NOTE').slice(0, 60);
  const safeMessage = String(message || '').trim().slice(0, 2000);

  if (!safeMessage) throw new Error('Log message cannot be empty.');

  const newLog = {
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    author: safeAuthor,
    type: safeType,
    message: safeMessage,
  };

  const updatedLogs = [...(store.audit_notes || []), newLog];

  const { error: updateError } = await supabase
    .from('storefronts')
    .update({ audit_notes: updatedLogs })
    .eq('id', storeId);

  if (updateError) throw new Error('Failed to append audit log.');

  revalidatePath(`/dashboard/storefronts/${storeId}`, 'layout');
  return { success: true, log: newLog };
}