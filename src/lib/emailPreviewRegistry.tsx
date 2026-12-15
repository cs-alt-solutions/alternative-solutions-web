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

export interface BuiltEmailPreview {
  meta: EmailPreviewMeta;
  element: React.ReactElement;
}

const SAMPLE_PORTAL_URL = 'https://alternativesolutions.io/login';
const SAMPLE_CHECKOUT_URL = 'https://alternativesolutions.io/checkout/preview';

export function buildEmailPreview(id: EmailPreviewId): BuiltEmailPreview | null {
  const meta = EMAIL_PREVIEW_TEMPLATES.find((t) => t.id === id);
  if (!meta) return null;

  switch (id) {
    case 'storefront-confirmation':
      return {
        meta,
        element: (
          <StorefrontConfirmationEmail name="Bethany" projectName="Division Bakery & Co." />
        ),
      };

    case 'admin-intake':
      return {
        meta,
        element: (
          <AdminIntakeEmail
            name="Bethany Carter"
            email="bethany@divisionbakery.com"
            businessName="Division Bakery & Co."
            socials="@divisionbakeryva · facebook.com/divisionbakery"
          />
        ),
      };

    case 'magic-link':
      return {
        meta,
        element: <MagicLinkEmail magicLink={SAMPLE_PORTAL_URL} />,
      };

    case 'portal-invite':
      return {
        meta,
        element: (
          <PortalInviteEmail
            clientName="Bethany"
            workspaceName="Division Bakery & Co."
            magicLink={SAMPLE_PORTAL_URL}
            role="Client Owner"
          />
        ),
      };

    case 'staging-review':
      return {
        meta,
        element: (
          <StagingReviewEmail
            clientName="Bethany"
            businessName="Division Bakery & Co."
            previewUrl="https://storefronts.alternativesolutions.io/division-bakery?mode=audit"
            storefrontId="preview-id"
          />
        ),
      };

    case 'staging-receipt-approved':
      return {
        meta,
        element: (
          <StagingAuditReceiptEmail
            name="Bethany"
            businessName="Division Bakery & Co."
            clientEmail="bethany@divisionbakery.com"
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
        element: (
          <StagingAuditReceiptEmail
            name="Bethany"
            businessName="Division Bakery & Co."
            clientEmail="bethany@divisionbakery.com"
            status="CHANGES_REQUESTED"
            completedSteps={[0, 1, 2, 3]}
            sectionNotes={{
              0: 'Can we brighten the hero photo slightly?',
              2: 'Move Honey Oatmeal Loaf to the top of Sourdough & Breads.',
            }}
            recipientType="admin"
          />
        ),
      };

    case 'subscription-activation':
      return {
        meta,
        element: (
          <SubscriptionActivationEmail
            clientName="Bethany"
            projectName="Division Bakery & Co."
            checkoutUrl={SAMPLE_CHECKOUT_URL}
            planName="Foundation Plan"
            price="$5.00/mo"
          />
        ),
      };

    case 'cash-pass-offer':
      return {
        meta,
        element: (
          <CashPassOfferEmail
            clientName="Bethany"
            projectName="Division Bakery & Co."
            planTier="Standard"
            recommendedTerm={6}
            personalNote="Great chatting at the market! Pick whichever pass feels easiest."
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
        element: (
          <CashPassReceiptEmail
            clientName="Bethany"
            projectName="Division Bakery & Co."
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
        element: (
          <CashPassReminderEmail
            mode="MEETUP"
            clientName="Bethany"
            projectName="Division Bakery & Co."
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
        element: (
          <CashPassReminderEmail
            mode="RENEWAL"
            clientName="Bethany"
            projectName="Division Bakery & Co."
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
        element: (
          <FollowUpEmail
            clientName="Bethany"
            checkoutUrl={SAMPLE_CHECKOUT_URL}
            cancelUrl={`${SAMPLE_PORTAL_URL}?archive=preview`}
          />
        ),
      };

    case 'asset-reminder':
      return {
        meta,
        element: <AssetReminderEmail clientName="Bethany" vaultUrl={SAMPLE_PORTAL_URL} />,
      };

    default:
      return null;
  }
}