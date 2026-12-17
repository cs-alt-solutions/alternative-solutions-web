/* src/app/actions/submitLead.ts */
'use server';

import { createClient } from '@/utils/supabase/server';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeHeaderText(value: string): string {
  return value.replace(/[\r\n"<>]/g, '').trim().slice(0, 80);
}

export interface LeadPayload {
  storefrontSlug: string;
  businessName: string;
  contactEmail: string;
  name: string;
  email: string;
  phone?: string;
  details: string;
}

export async function submitStorefrontLead(payload: LeadPayload) {
  const slug = String(payload?.storefrontSlug || '').trim();
  const clientName = String(payload?.name || '').trim().slice(0, 120);
  const clientEmail = String(payload?.email || '').trim().toLowerCase().slice(0, 254);
  const clientPhone = String(payload?.phone || '').trim().slice(0, 40) || 'Not provided';
  const details = String(payload?.details || '').trim().slice(0, 5000);

  if (!slug || !clientName || !details || !EMAIL_REGEX.test(clientEmail)) {
    return { success: false, error: 'Please complete all required fields with a valid email.' };
  }

  const supabase = await createClient();

  try {
    // Look up authoritative business name & destination email from DB (never trust browser input)
    const { data: store, error: storeError } = await supabase
      .from('storefronts')
      .select('slug, business_name, contact_email')
      .eq('slug', slug)
      .maybeSingle();

    if (storeError || !store) {
      return { success: false, error: 'Storefront not found.' };
    }

    const { error: dbError } = await supabase.from('storefront_leads').insert([
      {
        storefront_slug: store.slug,
        client_name: clientName,
        client_email: clientEmail,
        client_phone: clientPhone,
        project_details: details,
        status: 'new',
      },
    ]);

    if (dbError) {
      console.error('Database Insertion Failed:', dbError);
      throw new Error('Failed to record inquiry in system ledger.');
    }

    const recipientEmail =
      store.contact_email ||
      process.env.FALLBACK_LEADS_EMAIL ||
      'support@alternativesolutions.io';

    const safeBusinessName = sanitizeHeaderText(store.business_name || 'Storefront');
    const escapedName = escapeHtml(clientName);
    const escapedEmail = escapeHtml(clientEmail);
    const escapedPhone = escapeHtml(clientPhone);
    const escapedDetails = escapeHtml(details);

    const { error: mailError } = await resend.emails.send({
      from: `${safeBusinessName} Leads <leads@notify.alternativesolutions.io>`,
      to: [recipientEmail],
      replyTo: clientEmail,
      subject: `New Inquiry: ${sanitizeHeaderText(clientName)} via Storefront`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e5e7eb; border-radius: 8px;">
          <h2 style="color: #0f172a; margin-bottom: 16px;">New Direct Inquiry</h2>
          <p style="color: #475569; font-size: 14px;">You have received a new quote request from your customized web storefront:</p>
          <hr style="border: 0; border-top: 1px solid #e5e7eb; margin: 16px 0;" />
          <p><strong>Client Name:</strong> ${escapedName}</p>
          <p><strong>Email Address:</strong> <a href="mailto:${escapedEmail}">${escapedEmail}</a></p>
          <p><strong>Phone Number:</strong> ${escapedPhone}</p>
          <div style="background-color: #f8fafc; padding: 12px; border-radius: 6px; margin-top: 16px;">
            <p style="margin: 0; font-weight: bold; color: #334155; font-size: 12px; text-transform: uppercase;">Project Details:</p>
            <p style="margin-top: 8px; color: #0f172a; white-space: pre-wrap;">${escapedDetails}</p>
          </div>
          <hr style="border: 0; border-top: 1px solid #e5e7eb; margin: 24px 0 12px 0;" />
          <p style="font-size: 11px; color: #94a3b8; text-align: center;">Powered by Alternative Solutions Infrastructure</p>
        </div>
      `,
    });

    if (mailError) {
      console.error('Resend Dispatch Failed:', mailError);
      return { success: true, warning: 'Lead logged to database, but email dispatch was delayed.' };
    }

    return { success: true };
  } catch (error) {
    console.error('Lead Pipeline Error:', error);
    return { success: false, error: 'Transmission failed. Please try again.' };
  }
}