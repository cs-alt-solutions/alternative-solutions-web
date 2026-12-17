/* src/app/actions/emails.ts */
'use server';

import { Resend } from 'resend';
import React from 'react';
import { createClient } from '@/utils/supabase/server';
import { isAdminEmail } from '@/utils/portal';

import StagingReviewEmail from '@/components/emails/StagingReviewEmail';
import StagingAuditReceiptEmail from '@/components/emails/StagingAuditReceiptEmail';
import StorefrontConfirmationEmail from '@/components/emails/StorefrontConfirmationEmail';
import AdminIntakeEmail from '@/components/emails/AdminIntakeEmail';
import PortalInviteEmail from '@/components/emails/PortalInviteEmail';
import SubscriptionActivationEmail from '@/components/emails/SubscriptionActivationEmail';
import CashPassOfferEmail from '@/components/emails/CashPassOfferEmail';
import CashPassReminderEmail from '@/components/emails/CashPassReminderEmail';
import CashPassReceiptEmail from '@/components/emails/CashPassReceiptEmail';

const resend = new Resend(process.env.RESEND_API_KEY);
const SENDER_IDENTITY = 'Courtney | Alternative Solutions <hello@alternativesolutions.io>';

const ALLOWED_CHECKOUT_HOSTS = new Set([
  'checkout.stripe.com',
  'billing.stripe.com',
  'alternativesolutions.io',
  'www.alternativesolutions.io',
]);

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email || !isAdminEmail(user.email)) {
    throw new Error('Unauthorized: Admin clearance required to dispatch system emails.');
  }
}

function sanitizeSubject(value: string): string {
  return String(value || '').replace(/[\r\n]/g, '').trim().slice(0, 160);
}

function isTrustedCheckoutUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (process.env.NODE_ENV === 'development' && parsed.hostname === 'localhost') {
      return true;
    }
    return parsed.protocol === 'https:' && ALLOWED_CHECKOUT_HOSTS.has(parsed.hostname.toLowerCase());
  } catch {
    return false;
  }
}

type EmailType =
  | 'STAGING_REVIEW'
  | 'STAGING_AUDIT_RECEIPT'
  | 'STOREFRONT_CONFIRMATION'
  | 'ADMIN_INTAKE'
  | 'PORTAL_INVITE'
  | 'CASH_PASS_OFFER'
  | 'CASH_PASS_REMINDER'
  | 'CASH_PASS_RECEIPT';

interface DispatchPayload {
  to: string | string[];
  subject: string;
  type: EmailType;
  data: any;
}

export async function dispatchSystemEmail({ to, subject, type, data }: DispatchPayload) {
  try {
    await requireAdmin();

    let emailComponent: React.ReactElement;

    const isLocal = process.env.NODE_ENV === 'development';
    const testEmail = process.env.LOCAL_TEST_EMAIL;
    const finalRecipient = isLocal && testEmail ? testEmail : to;

    switch (type) {
      case 'STAGING_REVIEW':
        emailComponent = React.createElement(StagingReviewEmail, data);
        break;
      case 'STAGING_AUDIT_RECEIPT':
        emailComponent = React.createElement(StagingAuditReceiptEmail, data);
        break;
      case 'STOREFRONT_CONFIRMATION':
        emailComponent = React.createElement(StorefrontConfirmationEmail, data);
        break;
      case 'ADMIN_INTAKE':
        emailComponent = React.createElement(AdminIntakeEmail, data);
        break;
      case 'PORTAL_INVITE':
        emailComponent = React.createElement(PortalInviteEmail, data);
        break;
      case 'CASH_PASS_OFFER':
        emailComponent = React.createElement(CashPassOfferEmail, data);
        break;
      case 'CASH_PASS_REMINDER':
        emailComponent = React.createElement(CashPassReminderEmail, data);
        break;
      case 'CASH_PASS_RECEIPT':
        emailComponent = React.createElement(CashPassReceiptEmail, data);
        break;
      default:
        throw new Error('Invalid email template type requested.');
    }

    const cleanSubject = sanitizeSubject(subject);
    const { data: resendData, error } = await resend.emails.send({
      from: SENDER_IDENTITY,
      to: finalRecipient,
      subject: isLocal ? `[TEST] ${cleanSubject}` : cleanSubject,
      react: emailComponent,
    });

    if (error) {
      console.error('Resend API Error:', error);
      return { success: false, error: error.message };
    }

    return { success: true, id: resendData?.id };
  } catch (err: any) {
    console.error('Critical Email Dispatch Failure:', err);
    return { success: false, error: err.message };
  }
}

export async function sendCheckoutEmail(
  email: string,
  clientName: string,
  projectName: string,
  checkoutUrl: string
) {
  try {
    await requireAdmin();

    if (!isTrustedCheckoutUrl(checkoutUrl)) {
      return { success: false, error: 'Untrusted checkout URL rejected.' };
    }

    const isLocal = process.env.NODE_ENV === 'development';
    const testEmail = process.env.LOCAL_TEST_EMAIL;
    const finalRecipient = isLocal && testEmail ? testEmail : email;

    const { error } = await resend.emails.send({
      from: SENDER_IDENTITY,
      to: finalRecipient,
      subject: isLocal
        ? '[TEST] Action Required: Activate Your Storefront'
        : 'Action Required: Activate Your Storefront',
      react: React.createElement(SubscriptionActivationEmail, {
        clientName,
        projectName,
        checkoutUrl,
        planName: 'Foundation Plan',
        price: '$5.00/mo',
      }),
    });

    if (error) throw error;
    return { success: true };
  } catch (error: any) {
    console.error('Failed to dispatch checkout email:', error);
    return { success: false, error: error.message };
  }
}