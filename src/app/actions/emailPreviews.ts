/* src/app/actions/emailPreviews.ts */
'use server';

import { render } from '@react-email/components';
import { Resend } from 'resend';
import { createClient } from '@/utils/supabase/server';
import { isAdminEmail } from '@/utils/portal';
import { EmailPreviewId } from '@/config/dashboard/broadcast';
import { EmailPreviewPersona, FAKE_PREVIEW_PERSONAS } from '@/config/dashboard/broadcastPersonas';
import { buildEmailPreview } from '@/lib/emailPreviewRegistry';

const SENDER_IDENTITY = 'Courtney | Alternative Solutions <hello@alternativesolutions.io>';

export async function renderEmailPreviewHtml(
  templateId: EmailPreviewId,
  persona: EmailPreviewPersona = FAKE_PREVIEW_PERSONAS[0]
) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user || !isAdminEmail(user.email)) {
      return { success: false, error: 'Unauthorized: Admin clearance required.' };
    }

    const built = buildEmailPreview(templateId, persona);
    if (!built) return { success: false, error: 'Template not found.' };

    const html = await render(built.element);
    return { success: true, html, subject: built.subject };
  } catch (err: any) {
    console.error('Email preview render failed:', err);
    return { success: false, error: err?.message || 'Failed to render email preview.' };
  }
}

export async function sendTestPreviewEmail(
  templateId: EmailPreviewId,
  targetEmail?: string,
  persona: EmailPreviewPersona = FAKE_PREVIEW_PERSONAS[0]
) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user || !isAdminEmail(user.email)) {
      return { success: false, error: 'Unauthorized: Admin clearance required.' };
    }

    const built = buildEmailPreview(templateId, persona);
    if (!built) return { success: false, error: 'Template not found.' };

    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) return { success: false, error: 'RESEND_API_KEY is not configured.' };

    const recipient =
      targetEmail?.trim() ||
      process.env.LOCAL_TEST_EMAIL ||
      user.email ||
      'courtney@alternativesolutions.io';

    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: SENDER_IDENTITY,
      to: recipient,
      subject: `[PREVIEW] ${built.subject}`,
      react: built.element,
    });

    if (error) return { success: false, error: error.message };
    return { success: true, recipient };
  } catch (err: any) {
    console.error('Test preview dispatch failed:', err);
    return { success: false, error: err?.message || 'Failed to send test email.' };
  }
}