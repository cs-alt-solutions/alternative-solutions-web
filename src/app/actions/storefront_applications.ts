/* src/app/actions/storefront_applications.ts */
'use server';

import { createClient } from '@/utils/supabase/server';
import { createClient as createAdminClient } from '@supabase/supabase-js';
import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';
import { Resend } from 'resend';
import { isAdminEmail } from '@/utils/portal';
import { sendPushToAdmins } from '@/lib/push';
import StorefrontConfirmationEmail from '@/components/emails/StorefrontConfirmationEmail';
import AdminIntakeEmail from '@/components/emails/AdminIntakeEmail';

const resend = new Resend(process.env.RESEND_API_KEY);

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_IMAGE_EXTS = new Set(['png', 'jpg', 'jpeg', 'webp', 'gif']);
const ALLOWED_IMAGE_MIMES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
]);

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeSubject(value: string): string {
  return value.replace(/[\r\n]/g, '').trim().slice(0, 140);
}

async function resolveTrustedOrigin(): Promise<string> {
  const fallback = (
    process.env.NODE_ENV === 'development'
      ? 'http://localhost:3000'
      : process.env.NEXT_PUBLIC_BASE_URL ||
        process.env.NEXT_PUBLIC_SITE_URL ||
        'https://www.alternativesolutions.io'
  ).replace(/\/$/, '');

  const allowedOrigins = new Set<string>(
    [
      'https://www.alternativesolutions.io',
      'https://alternativesolutions.io',
      fallback,
      process.env.NEXT_PUBLIC_BASE_URL,
      process.env.NEXT_PUBLIC_SITE_URL,
      process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
      ...(process.env.NODE_ENV === 'development'
        ? ['http://localhost:3000', 'http://127.0.0.1:3000']
        : []),
    ]
      .filter((v): v is string => Boolean(v))
      .map((v) => v.replace(/\/$/, ''))
  );

  const headersList = await headers();
  const rawOrigin = headersList.get('origin')?.trim().replace(/\/$/, '');
  if (rawOrigin && allowedOrigins.has(rawOrigin)) return rawOrigin;
  return fallback;
}

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email || !isAdminEmail(user.email)) {
    throw new Error('Unauthorized: Admin clearance required.');
  }

  return user;
}

function getAdminSupabase() {
  return createAdminClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL as string,
    process.env.SUPABASE_SERVICE_ROLE_KEY as string
  );
}

async function uploadApplicationAsset(
  file: File | null,
  pathPrefix: string
): Promise<string | null> {
  if (!file || typeof file === 'string' || file.size === 0) return null;

  if (file.size > MAX_UPLOAD_BYTES) {
    console.warn('Rejected oversized application upload:', file.size);
    return null;
  }

  const rawExt = (file.name.split('.').pop() || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  if (!ALLOWED_IMAGE_EXTS.has(rawExt) || (file.type && !ALLOWED_IMAGE_MIMES.has(file.type))) {
    console.warn('Rejected disallowed application file type:', file.name, file.type);
    return null;
  }

  try {
    const supabase = await createClient();
    const safePrefix = pathPrefix.replace(/[^a-z0-9-]/gi, '-').toLowerCase().slice(0, 60);
    const fileName = `${safePrefix}-${crypto.randomUUID().slice(0, 8)}.${rawExt}`;
    const filePath = `applications/${fileName}`;

    const { error } = await supabase.storage
      .from('storefront-assets')
      .upload(filePath, file, { contentType: file.type || `image/${rawExt}` });

    if (error) {
      console.error('Storage upload error:', error);
      return null;
    }

    const { data: publicUrlData } = supabase.storage
      .from('storefront-assets')
      .getPublicUrl(filePath);
    return publicUrlData.publicUrl;
  } catch (err) {
    console.error('Failed to process asset:', err);
    return null;
  }
}

export async function submitStorefrontApplication(formData: FormData) {
  const supabase = await createClient();

  try {
    const emailStr = (
      formData.get('email')?.toString() ||
      formData.get('applicant_email')?.toString() ||
      ''
    )
      .trim()
      .toLowerCase();

    if (!EMAIL_REGEX.test(emailStr)) {
      return { success: false, error: 'Please provide a valid email address.' };
    }

    const businessName = (formData.get('projectName')?.toString() || 'Unnamed Project')
      .trim()
      .slice(0, 120);
    const safeProjectPrefix = businessName.replace(/[^a-z0-9]/gi, '-').toLowerCase();

    const logoFile = formData.get('logo_file') as File | null;
    const bgFile = formData.get('bg_file') as File | null;
    const aboutFile = formData.get('about_file') as File | null;

    const logoUrl = await uploadApplicationAsset(logoFile, `${safeProjectPrefix}-logo`);
    const bgUrl = await uploadApplicationAsset(bgFile, `${safeProjectPrefix}-hero`);
    const aboutUrl = await uploadApplicationAsset(aboutFile, `${safeProjectPrefix}-about`);

    let parsedSocials: Record<string, unknown> = {};
    const rawSocials = formData.get('socials')?.toString();
    if (rawSocials) {
      try {
        const candidate = JSON.parse(rawSocials);
        if (candidate && typeof candidate === 'object' && !Array.isArray(candidate)) {
          parsedSocials = candidate;
        }
      } catch {
        parsedSocials = {};
      }
    }

    const payload = {
      applicant_name: (formData.get('name')?.toString() || '').trim().slice(0, 120),
      applicant_email: emailStr,
      applicant_phone: (formData.get('phone')?.toString() || '').trim().slice(0, 40),
      business_name: businessName,
      business_description: (formData.get('description')?.toString() || '').trim().slice(0, 4000),
      social_handles: parsedSocials,
      selected_vibe: (formData.get('selectedVibe')?.toString() || 'clueless').slice(0, 60),
      selected_plan: (formData.get('selectedPlan')?.toString() || 'standard').slice(0, 60),
      wants_custom: formData.get('wantsCustom') === 'true',
      existing_domain: (formData.get('existingDomain')?.toString() || '').trim().slice(0, 253),
      is_priority: formData.get('priorityQueue') === 'true',
      status: 'PENDING',
      contact_email: emailStr,
      logo_url: logoUrl,
      hero_image_url: bgUrl,
      about_image_url: aboutUrl,
    };

    const { error } = await supabase.from('storefront_applications').insert([payload]);
    if (error) {
      console.error('Supabase Insert Error Payload:', payload);
      throw error;
    }

    const applicantLabel = payload.applicant_name || payload.applicant_email;

    await Promise.allSettled([
      sendPushToAdmins(
        {
          title: `New Application: ${payload.business_name}`,
          body: `${applicantLabel} applied (${payload.selected_plan}${payload.is_priority ? ' • Priority' : ''}).`,
          url: '/dashboard',
          tag: `application-${safeProjectPrefix.slice(0, 32)}`,
        },
        'new_applications'
      ),
      (async () => {
        if (!process.env.RESEND_API_KEY) return;
        await resend.emails.send({
          from: 'Courtney <hello@alternativesolutions.io>',
          to: payload.applicant_email,
          subject: sanitizeSubject(`Application received: ${payload.business_name}`),
          react: StorefrontConfirmationEmail({
            name: payload.applicant_name,
            projectName: payload.business_name,
          }),
        });

        await resend.emails.send({
          from: 'System <system@alternativesolutions.io>',
          to: process.env.ADMIN_EMAIL || 'hello@alternativesolutions.io',
          subject: sanitizeSubject(`🚨 NEW LEAD: ${payload.business_name}`),
          react: AdminIntakeEmail({
            name: payload.applicant_name,
            email: payload.applicant_email,
            socials: JSON.stringify(parsedSocials) || 'None provided',
            businessName: payload.business_name,
          }),
        });
      })(),
    ]);

    revalidatePath('/dashboard/storefronts');
    revalidatePath('/dashboard');
    return { success: true };
  } catch (error: any) {
    console.error('CRITICAL SUBMISSION ERROR:', error);
    return { success: false, error: error.message || 'Transmission failed: Database or Auth Error' };
  }
}

async function markApplicationProcessed(
  supabaseAdmin: ReturnType<typeof getAdminSupabase>,
  id: string,
  targetStatus: 'APPROVED' | 'CANCELED',
  extraFields: Record<string, any> = {}
) {
  const { error: err1 } = await supabaseAdmin
    .from('storefront_applications')
    .update({ status: targetStatus, ...extraFields })
    .eq('id', id);

  if (!err1) return;

  console.warn(
    `Primary status '${targetStatus}' rejected by DB (${err1.message}). Trying legacy fallback...`
  );

  const fallbackStatuses =
    targetStatus === 'APPROVED' ? ['BUILDING', 'REVIEWED', 'ARCHIVED'] : ['ARCHIVED', 'REVIEWED'];
  for (const fallback of fallbackStatuses) {
    const { error: fallbackErr } = await supabaseAdmin
      .from('storefront_applications')
      .update({ status: fallback, ...extraFields })
      .eq('id', id);
    if (!fallbackErr) {
      console.log(`Successfully updated application ${id} status using fallback '${fallback}'`);
      return;
    }
  }

  console.error(`All status updates failed for application ${id}. Removing from pending queue.`);
  await supabaseAdmin.from('storefront_applications').delete().eq('id', id);
}

export async function approveAndSendCheckout(id: string, overrides?: any) {
  try {
    await requireAdmin();
    const supabaseAdmin = getAdminSupabase();

    const { data: app, error: fetchError } = await supabaseAdmin
      .from('storefront_applications')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchError || !app) throw new Error('Application not found');

    if (app.status && app.status !== 'PENDING') {
      revalidatePath('/dashboard');
      revalidatePath('/dashboard/storefronts');
      return { success: true, message: 'Already processed' };
    }

    const targetEmail = (app.contact_email || app.applicant_email || '').trim().toLowerCase();
    const baseSlug =
      overrides?.slug ||
      (app.business_name || 'store')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');
    let finalSlug = baseSlug;

    const { data: existingStoreForLead } = await supabaseAdmin
      .from('storefronts')
      .select('*')
      .eq('business_name', app.business_name)
      .eq('contact_email', targetEmail)
      .eq('is_template', false)
      .limit(1)
      .maybeSingle();

    let newStore = existingStoreForLead;

    if (!newStore) {
      const { data: slugCollision } = await supabaseAdmin
        .from('storefronts')
        .select('slug')
        .eq('slug', finalSlug);

      if (slugCollision && slugCollision.length > 0) {
        finalSlug = `${baseSlug}-${crypto.randomUUID().slice(0, 4)}`;
      }

      const finalVibe = overrides?.vibe || app.selected_vibe || 'industrial';
      const finalColor = overrides?.brandColor || app.brand_color || 'cyan';
      const finalHero = overrides?.hero || app.hero_structure || 'centered';
      const finalStory = overrides?.story || app.story_structure || 'split';
      const finalFlow = overrides?.flow || app.content_flow || 'classic';
      const finalPlan = overrides?.plan || app.selected_plan || 'standard';

      const initialLogs = [
        {
          id: crypto.randomUUID(),
          timestamp: new Date().toISOString(),
          author: 'SYSTEM',
          type: 'APPLICATION_RECEIVED',
          message: 'Client application successfully processed.',
        },
        {
          id: crypto.randomUUID(),
          timestamp: new Date().toISOString(),
          author: 'ADMIN',
          type: 'AWAITING_PAYMENT',
          message: 'Application approved. Portal provisioned for Brain Dump onboarding.',
        },
      ];

      const { data: createdStore, error: insertError } = await supabaseAdmin
        .from('storefronts')
        .insert([
          {
            business_name: app.business_name,
            contact_email: targetEmail,
            status: 'ONBOARDING',
            slug: finalSlug,
            plan_tier: finalPlan,
            theme_style: finalVibe,
            brand_color: finalColor,
            hero_layout: finalHero,
            content_layout: finalFlow,
            about_layout: finalStory,
            tagline:
              app.tagline && app.tagline !== 'ARCHITECT_DELEGATED'
                ? app.tagline
                : 'Welcome to your new digital storefront.',
            subtext: app.business_description || 'Getting operations online. Stay tuned.',
            is_template: false,
            hero_image:
              app.hero_image_url ||
              'https://via.placeholder.com/1920x1080/000000/333333?text=NO+IMAGE',
            about_image:
              app.about_image_url ||
              'https://via.placeholder.com/800x800/000000/333333?text=NO+IMAGE',
            logo_url: app.logo_url || null,
            primary_cta: 'Get Started',
            secondary_cta: 'Learn More',
            about_heading: 'About Us',
            about_bio:
              app.business_description ||
              'Dedicated to providing top-tier services and products to the community. Check out the gallery to see recent work!',
            social_url: app.existing_domain || '',
            gallery_items: [],
            audit_notes: initialLogs,
          },
        ])
        .select()
        .single();

      if (insertError) throw new Error('Storefront Creation Blocked by Database: ' + insertError.message);
      newStore = createdStore;

      const { error: clientError } = await supabaseAdmin.from('clients').upsert(
        [
          {
            id: finalSlug,
            name: app.business_name,
            primary_contact: app.applicant_name,
            email: targetEmail,
            status: 'active',
          },
        ],
        { onConflict: 'id' }
      );

      if (clientError) console.error('Failed to initialize client portal:', clientError);
    }

    await markApplicationProcessed(supabaseAdmin, id, 'APPROVED', {
      ...(overrides?.plan && { selected_plan: overrides.plan }),
      ...(overrides?.vibe && { selected_vibe: overrides.vibe }),
    });

    const origin = await resolveTrustedOrigin();
    let magicLinkUrl = `${origin}/portal/${newStore.id}`;

    try {
      const { data: linkData } = await supabaseAdmin.auth.admin.generateLink({
        type: 'magiclink',
        email: app.applicant_email,
        options: {
          redirectTo: `${origin}/api/auth/callback?next=/portal/${newStore.id}`,
        },
      });

      if (linkData?.properties?.action_link) {
        magicLinkUrl = linkData.properties.action_link;

        if (linkData.user?.id && !isAdminEmail(app.applicant_email)) {
          const { data: existingProfile } = await supabaseAdmin
            .from('profiles')
            .select('role')
            .eq('id', linkData.user.id)
            .maybeSingle();

          if (!existingProfile || !['ADMIN', 'STAFF'].includes(existingProfile.role)) {
            await supabaseAdmin.from('profiles').upsert(
              {
                id: linkData.user.id,
                email: app.applicant_email,
                full_name: app.applicant_name,
                role: 'CLIENT_OWNER',
                workspace_id: newStore.id,
              },
              { onConflict: 'id' }
            );
          }
        }
      }
    } catch (adminErr) {
      console.error('Failed to generate admin magic link:', adminErr);
    }

    if (process.env.RESEND_API_KEY) {
      const safeBusinessName = escapeHtml(String(app.business_name || 'your business'));
      await resend.emails.send({
        from: process.env.RESEND_FROM_EMAIL || 'Courtney <hello@alternativesolutions.io>',
        to: [app.applicant_email],
        subject: sanitizeSubject(`Application Approved: Workspace Ready for ${app.business_name}`),
        html: `
          <div style="font-family: sans-serif; background-color: #09090b; color: #ffffff; padding: 32px; border-radius: 12px; border: 1px solid #27272a; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #22d3ee; margin-top: 0; font-size: 24px; text-transform: uppercase; letter-spacing: 1px;">You're Approved!</h2>
            <p style="color: #d4d4d8; font-size: 15px; line-height: 1.6;">I reviewed your application for <strong>${safeBusinessName}</strong> and everything looks solid. I am super pumped to get this off the ground.</p>
            
            <p style="color: #d4d4d8; font-size: 15px; line-height: 1.6; margin-top: 24px;">I've provisioned your private Client Portal. Log in below to complete your initial Brain Dump so I know exactly what we're working with before I lay down the groundwork.</p>
            
            <div style="margin: 32px 0;">
              <a href="${magicLinkUrl}" style="display: inline-block; background-color: #22d3ee; color: #000000; font-weight: bold; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">Enter Your Workspace</a>
            </div>
            
            <div style="margin-top: 48px; border-top: 1px solid #27272a; padding-top: 24px;">
              <p style="color: #71717a; font-size: 12px; margin: 0; text-transform: uppercase; letter-spacing: 1px;">Let's get this thing built,</p>
              <p style="color: #22d3ee; font-size: 14px; font-weight: bold; margin: 8px 0 0 0;">Courtney</p>
              <p style="color: #52525b; font-size: 10px; font-family: monospace; margin: 4px 0 0 0;">Alternative Solutions</p>
            </div>
          </div>
        `,
      });
    }

    revalidatePath('/dashboard/storefronts');
    revalidatePath('/dashboard/clients');
    revalidatePath('/dashboard');
    return { success: true, storefrontId: newStore.id };
  } catch (error: any) {
    console.error('APPROVAL ERROR:', error);
    return { success: false, error: error.message || 'Failed to approve application' };
  }
}

export async function updateApplicationStatus(id: string, newStatus: 'CANCELED') {
  try {
    await requireAdmin();
    const supabaseAdmin = getAdminSupabase();

    await markApplicationProcessed(supabaseAdmin, id, newStatus);

    revalidatePath('/dashboard/storefronts');
    revalidatePath('/dashboard');
    return { success: true };
  } catch (error: any) {
    console.error('STATUS UPDATE ERROR:', error);
    return { success: false, error: error.message || 'Failed to update status' };
  }
}

export async function sendPortalNudge(id: string, contactEmail: string, businessName: string) {
  try {
    await requireAdmin();
    const supabaseAdmin = getAdminSupabase();

    const { data: storeData, error: storeError } = await supabaseAdmin
      .from('storefronts')
      .select('id, contact_email, business_name, audit_notes')
      .eq('id', id)
      .single();

    if (storeError || !storeData) {
      throw new Error('Storefront not found.');
    }

    const targetEmail = (storeData.contact_email || contactEmail || '').trim().toLowerCase();
    const targetName = storeData.business_name || businessName || 'your business';
    if (!EMAIL_REGEX.test(targetEmail)) {
      throw new Error('Storefront has no valid contact email on file.');
    }

    const origin = await resolveTrustedOrigin();

    const { data: linkData, error: linkError } = await supabaseAdmin.auth.admin.generateLink({
      type: 'magiclink',
      email: targetEmail,
    });

    if (linkError) throw linkError;

    let magicLinkUrl = `${origin}/login`;
    if (linkData?.properties?.hashed_token) {
      magicLinkUrl = `${origin}/api/auth/callback?token_hash=${encodeURIComponent(
        linkData.properties.hashed_token
      )}&type=magiclink`;
    }

    if (process.env.RESEND_API_KEY) {
      const safeName = escapeHtml(String(targetName));
      await resend.emails.send({
        from: process.env.RESEND_FROM_EMAIL || 'Courtney <hello@alternativesolutions.io>',
        to: [targetEmail],
        subject: sanitizeSubject(`Action Required • Workspace Access: ${targetName}`),
        html: `
          <div style="font-family: sans-serif; background-color: #09090b; color: #ffffff; padding: 32px; border-radius: 12px; border: 1px solid #27272a; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #22d3ee; margin-top: 0; font-size: 24px; text-transform: uppercase; letter-spacing: 1px;">Workspace Reminder</h2>
            <p style="color: #d4d4d8; font-size: 15px; line-height: 1.6;">Hey! I noticed you haven't jumped into your workspace for <strong>${safeName}</strong> yet.</p>
            <p style="color: #d4d4d8; font-size: 15px; line-height: 1.6;">Your private Client Portal is provisioned and waiting for you to complete your initial Brain Dump. Once that's done, I can lay down the groundwork for your build.</p>
            
            <div style="margin: 32px 0;">
              <a href="${magicLinkUrl}" style="display: inline-block; background-color: #22d3ee; color: #000000; font-weight: bold; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">Enter Your Workspace</a>
            </div>
            
            <p style="color: #71717a; font-size: 12px; margin-top: 24px;">If you have any questions, just reply to this email. Talk soon!</p>
          </div>
        `,
      });
    }

    const nudgeLog = {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      author: 'ADMIN',
      type: 'PORTAL_REMINDER_SENT',
      message: 'Portal access reminder and fresh magic link transmitted to client.',
    };

    const existingLogs = Array.isArray(storeData.audit_notes) ? storeData.audit_notes : [];
    await supabaseAdmin
      .from('storefronts')
      .update({ audit_notes: [...existingLogs, nudgeLog] })
      .eq('id', id);

    revalidatePath('/dashboard/storefronts');
    return { success: true };
  } catch (error: any) {
    console.error('PORTAL NUDGE ERROR:', error);
    return { success: false, error: error.message || 'Failed to send portal nudge' };
  }
}
