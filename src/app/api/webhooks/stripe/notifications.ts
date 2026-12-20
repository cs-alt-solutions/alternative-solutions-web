/* src/app/api/webhooks/stripe/notifications.ts */
import { SupabaseClient } from '@supabase/supabase-js';
import { Resend } from 'resend';
import { sendPushToAdmins } from '@/lib/push';

const resend = new Resend(process.env.RESEND_API_KEY!);
const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || 'portal@alternativesolutions.io';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'courtney@alternativesolutions.io';
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'https://alternativesolutions.io';

export async function sendWelcomeMagicLink(
  supabaseAdmin: SupabaseClient,
  clientEmail: string,
  businessName: string
) {
  try {
    const { data: linkData, error: linkError } = await supabaseAdmin.auth.admin.generateLink({
      type: 'magiclink',
      email: clientEmail,
    });

    if (linkError) throw linkError;
    if (!linkData?.properties?.hashed_token) return;

    const secureLink = `${BASE_URL}/api/auth/callback?token_hash=${linkData.properties.hashed_token}&type=magiclink`;

    await resend.emails.send({
      from: FROM_EMAIL,
      to: [clientEmail],
      subject: `Workspace Activated: ${businessName}`,
      html: `
        <div style="font-family: sans-serif; background-color: #09090b; color: #ffffff; padding: 32px; border-radius: 12px;">
          <h2 style="color: #22d3ee; margin-top: 0;">Payment Cleared!</h2>
          <p style="color: #a1a1aa;">Your subscription for <strong>${businessName}</strong> is confirmed and your build is officially in the queue.</p>
          <a href="${secureLink}" style="display: inline-block; background-color: #22d3ee; color: #000000; font-weight: bold; padding: 12px 24px; border-radius: 8px; text-decoration: none; margin-top: 16px;">Enter Your Workspace</a>
        </div>
      `,
    });
  } catch (e) {
    console.error('Magic link dispatch error:', e);
  }
}

export async function sendPaidIntakeAlert(params: {
  businessName: string;
  clientLabel: string;
  tier: string;
  amountLabel: string;
}) {
  await Promise.allSettled([
    sendPushToAdmins(
      {
        title: `Paid Intake: ${params.businessName}`,
        body: `${params.clientLabel} • ${params.tier} (${params.amountLabel})`,
        url: '/dashboard/storefronts',
        tag: 'billing-paid-intake',
      },
      'billing_events'
    ),
    resend.emails
      .send({
        from: FROM_EMAIL,
        to: [ADMIN_EMAIL],
        subject: `🚨 PAID INTAKE: ${params.businessName} (${params.amountLabel})`,
        html: `
          <div style="font-family: monospace; background-color: #09090b; color: #10b981; padding: 24px; border-radius: 8px; border: 1px solid #059669;">
            <h2 style="color: #34d399; margin: 0 0 12px 0;">New Paid Client in Work Queue</h2>
            <p><strong>Business:</strong> ${params.businessName}</p>
            <p><strong>Client:</strong> ${params.clientLabel}</p>
            <p><strong>Tier:</strong> ${params.tier}</p>
            <p><strong>Status:</strong> PENDING_BUILD</p>
            <a href="${BASE_URL}/dashboard/storefronts" style="display: inline-block; margin-top: 16px; background-color: #10b981; color: #000000; font-weight: bold; padding: 10px 20px; border-radius: 6px; text-decoration: none;">View Work Queue</a>
          </div>
        `,
      })
      .catch((e) => console.error('Admin alert dispatch error:', e)),
  ]);
}

export async function sendSubscriptionChangeAlert(params: {
  businessName: string;
  updatedStatus: string;
  updatedPlan: string;
  isCanceled: boolean;
}) {
  await Promise.allSettled([
    sendPushToAdmins(
      {
        title: params.isCanceled
          ? `Subscription Canceled: ${params.businessName}`
          : `Plan Updated: ${params.businessName}`,
        body: `Status: ${params.updatedStatus} • Tier: ${params.updatedPlan}`,
        url: '/dashboard/storefronts',
        tag: 'billing-subscription-change',
      },
      'billing_events'
    ),
    resend.emails
      .send({
        from: FROM_EMAIL,
        to: [ADMIN_EMAIL],
        subject: params.isCanceled
          ? `🛑 CANCELLATION: ${params.businessName} canceled subscription`
          : `📈 TIER CHANGE: ${params.businessName} switched to ${params.updatedPlan}`,
        html: `<p>Subscription update for <strong>${params.businessName}</strong>. Current Status: ${params.updatedStatus}, Tier: ${params.updatedPlan}.</p>`,
      })
      .catch((e) => console.error('Subscription alert email error:', e)),
  ]);
}

export async function sendPaymentRecoveryAlert(businessName: string, previousStatus: string) {
  await Promise.allSettled([
    sendPushToAdmins(
      {
        title: `Payment Recovered: ${businessName}`,
        body: `Cleared ${previousStatus} lock — storefront restored to ACTIVE.`,
        url: '/dashboard/storefronts',
        tag: 'billing-recovery',
      },
      'billing_events'
    ),
    resend.emails
      .send({
        from: FROM_EMAIL,
        to: [ADMIN_EMAIL],
        subject: `🟢 RECOVERY: ${businessName} Paid!`,
        html: `<p>Payment successfully cleared for <strong>${businessName}</strong>. The system has automatically cleared the ${previousStatus} lock and restored them to ACTIVE status.</p>`,
      })
      .catch((e) => console.error('Recovery email error:', e)),
  ]);
}

export async function sendPaymentFailedAlert(businessName: string) {
  await Promise.allSettled([
    sendPushToAdmins(
      {
        title: `Payment Failed: ${businessName}`,
        body: 'Storefront flagged PAST_DUE until billing is updated.',
        url: '/dashboard/storefronts',
        tag: 'billing-failed',
      },
      'billing_events'
    ),
    resend.emails
      .send({
        from: FROM_EMAIL,
        to: [ADMIN_EMAIL],
        subject: `⚠️ FAILED PAYMENT: ${businessName}`,
        html: `<p>Payment failed for <strong>${businessName}</strong>. System flagged the storefront as <strong>PAST_DUE</strong> (offline until billing is updated).</p>`,
      })
      .catch((e) => console.error('Failed payment email error:', e)),
  ]);
}
