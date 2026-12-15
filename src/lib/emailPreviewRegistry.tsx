/* src/lib/emailPreviewRegistry.tsx */
import React from 'react';
import AdminIntakeEmail from '@/components/emails/AdminIntakeEmail';
import AssetReminderEmail from '@/components/emails/AssetReminderEmail';
import CashPassOfferEmail from '@/components/emails/CashPassOfferEmail';
import CashPassReceiptEmail from '@/components/emails/CashPassReceiptEmail';
import CashPassReminderEmail from '@/components/emails/CashPassReminderEmail';
import FollowUpEmail from '@/components/emails/FollowUpEmail';
import MagicLinkEmail from '@/components/emails/MagicLinkEmail';
import PortalInviteEmail from '@/components/emails/PortalInviteEmail';
import StagingAuditReceiptEmail from '@/components/emails/StagingAuditReceiptEmail';
import StagingReviewEmail from '@/components/emails/StagingReviewEmail';
import StorefrontConfirmationEmail from '@/components/emails/StorefrontConfirmationEmail';
import SubscriptionActivationEmail from '@/components/emails/SubscriptionActivationEmail';
import {
  EMAIL_PREVIEW_TEMPLATES,
  EmailPreviewId,
  EmailPreviewMeta,
} from '@/config/dashboard/broadcast';
import {
  EmailPreviewPersona,
  FAKE_PREVIEW_PERSONAS,
  formatPreviewSubject,
} from '@/config/dashboard/broadcastPersonas';

export interface BuiltEmailPreview {
  meta: EmailPreviewMeta;
  subject: string;
  element: React.ReactElement;
}

const SAMPLE_PORTAL_URL = 'https://alternativesolutions.io/login';
const SAMPLE_CHECKOUT_URL = 'https://alternativesolutions.io/checkout/preview';

export function buildEmailPreview(
  id: EmailPreviewId,
  persona: EmailPreviewPersona = FAKE_PREVIEW_PERSONAS[0]
): BuiltEmailPreview | null {
  const meta = EMAIL_PREVIEW_TEMPLATES.find((t) => t.id === id);
  if (!meta) return null;

  const firstName = persona.clientName.trim().split(/\s+/)[0] || 'Founder';
  const subject = formatPreviewSubject(meta.subject, persona.businessName);

  switch (id) {
    case 'storefront-confirmation':
      return {
        meta,
        subject,
        element: (
          <StorefrontConfirmationEmail name={firstName} projectName={persona.businessName} />
        ),
      };

    case 'admin-intake':
      return {
        meta,
        subject,
        element: (
          <AdminIntakeEmail
            name={persona.clientName}
            email={persona.email}
            businessName={persona.businessName}
            socials={persona.socials}
            applicationNumber={14}
          />
        ),
      };

    case 'magic-link':
      return { meta, subject, element: <MagicLinkEmail magicLink={SAMPLE_PORTAL_URL} /> };

    case 'portal-invite':
      return {
        meta,
        subject,
        element: (
          <PortalInviteEmail
            clientName={firstName}
            workspaceName={persona.businessName}
            magicLink={SAMPLE_PORTAL_URL}
            role="Client Owner"
          />
        ),
      };

    case 'staging-review':
      return {
        meta,
        subject,
        element: (
          <StagingReviewEmail
            clientName={firstName}
            businessName={persona.businessName}
            previewUrl={`https://storefronts.alternativesolutions.io/${persona.slug}?mode=audit`}
            storefrontId="preview-id"
          />
        ),
      };

    case 'staging-receipt-approved':
      return {
        meta,
        subject,
        element: (
          <StagingAuditReceiptEmail
            name={firstName}
            businessName={persona.businessName}
            clientEmail={persona.email}
            status="APPROVED"
            completedSteps={[0, 1, 2, 3]}
            sectionNotes={{}}
            recipientType="client"
          />
        ),
      };

    case 'staging-receipt-changes':
      return {
        meta,
        subject,
        element: (
          <StagingAuditReceiptEmail
            name={firstName}
            businessName={persona.businessName}
            clientEmail={persona.email}
            status="CHANGES_REQUESTED"
            completedSteps={[0, 1, 2, 3]}
            sectionNotes={{
              0: 'Can we brighten the hero photo slightly?',
              2: 'Move our signature offering to the top of the list.',
            }}
            recipientType="admin"
          />
        ),
      };

    case 'subscription-activation':
      return {
        meta,
        subject,
        element: (
          <SubscriptionActivationEmail
            clientName={firstName}
            projectName={persona.businessName}
            checkoutUrl={SAMPLE_CHECKOUT_URL}
            planName="Foundation Plan"
            price="$5.00/mo"
          />
        ),
      };

    case 'cash-pass-offer':
      return {
        meta,
        subject,
        element: (
          <CashPassOfferEmail
            clientName={firstName}
            projectName={persona.businessName}
            planTier="Standard"
            recommendedTerm={6}
            personalNote="Great chatting earlier! Pick whichever pass length feels easiest."
            options={[
              { term: 3, amount: 15, url: `${SAMPLE_PORTAL_URL}?term=3` },
              { term: 6, amount: 30, url: `${SAMPLE_PORTAL_URL}?term=6` },
              { term: 12, amount: 60, url: `${SAMPLE_PORTAL_URL}?term=12` },
            ]}
          />
        ),
      };

    case 'cash-pass-receipt':
      return {
        meta,
        subject,
        element: (
          <CashPassReceiptEmail
            clientName={firstName}
            projectName={persona.businessName}
            planTier="Standard"
            termMonths={6}
            amountPaid={30}
            paymentMethod="Cash"
            paidThroughDate="June 15, 2027"
            portalUrl={SAMPLE_PORTAL_URL}
          />
        ),
      };

    case 'cash-pass-reminder-meetup':
      return {
        meta,
        subject,
        element: (
          <CashPassReminderEmail
            mode="MEETUP"
            clientName={firstName}
            projectName={persona.businessName}
            planTier="Standard"
            termMonths={6}
            amountDue={30}
            targetDate="Dec 22, 2026"
            portalUrl={SAMPLE_PORTAL_URL}
          />
        ),
      };

    case 'cash-pass-reminder-renewal':
      return {
        meta,
        subject,
        element: (
          <CashPassReminderEmail
            mode="RENEWAL"
            clientName={firstName}
            projectName={persona.businessName}
            planTier="Standard"
            termMonths={6}
            amountDue={30}
            targetDate="June 15, 2027"
            portalUrl={SAMPLE_PORTAL_URL}
          />
        ),
      };

    case 'follow-up':
      return {
        meta,
        subject,
        element: (
          <FollowUpEmail
            clientName={firstName}
            checkoutUrl={SAMPLE_CHECKOUT_URL}
            cancelUrl={`${SAMPLE_PORTAL_URL}?archive=preview`}
          />
        ),
      };

    case 'asset-reminder':
      return {
        meta,
        subject,
        element: <AssetReminderEmail clientName={firstName} vaultUrl={SAMPLE_PORTAL_URL} />,
      };

    default:
      return null;
  }
}