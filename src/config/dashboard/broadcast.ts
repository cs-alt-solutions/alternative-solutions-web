/* src/config/dashboard/broadcast.ts */

export type EmailPreviewCategory =
  | 'intake'
  | 'access'
  | 'review'
  | 'cash_pass'
  | 'follow_up';

export type EmailPreviewId =
  | 'storefront-confirmation'
  | 'admin-intake'
  | 'magic-link'
  | 'portal-invite'
  | 'staging-review'
  | 'staging-receipt-approved'
  | 'staging-receipt-changes'
  | 'subscription-activation'
  | 'cash-pass-offer'
  | 'cash-pass-receipt'
  | 'cash-pass-reminder-meetup'
  | 'cash-pass-reminder-renewal'
  | 'follow-up'
  | 'asset-reminder';

export interface EmailPreviewMeta {
  id: EmailPreviewId;
  label: string;
  description: string;
  category: EmailPreviewCategory;
  audience: 'Client' | 'Admin';
  subject: string;
}

export const BROADCAST_PAGE_COPY = {
  EYEBROW: 'Communications & System Mail',
  TITLE: 'Emails & Updates',
  SUBTITLE: 'Broadcast portal announcements and inspect every automated system email.',
  TABS: {
    DISPATCH: 'Platform Dispatch',
    PREVIEWS: 'Email Previews',
  },
  STUDIO: {
    LIST_TITLE: 'System Templates',
    DESKTOP_BTN: 'Desktop',
    MOBILE_BTN: 'Mobile',
    COPY_HTML_BTN: 'Copy HTML',
    COPIED_BTN: 'Copied',
    TEST_INPUT_PLACEHOLDER: 'test@alternativesolutions.io',
    SEND_TEST_BTN: 'Send Test',
    SENDING_BTN: 'Sending...',
    SENT_PREFIX: 'Sent to',
    SUBJECT_LABEL: 'Subject:',
    PREVIEW_AS_LABEL: 'Preview As:',
    GROUP_FAKE_PERSONAS: 'Test Personas',
    GROUP_LIVE_STOREFRONTS: 'Your Storefronts',
    LOADING_TEXT: 'Compiling email template...',
    ERROR_FALLBACK: 'Unable to render email preview.',
    PREV_TEMPLATE_TITLE: 'Previous template',
    NEXT_TEMPLATE_TITLE: 'Next template',
    CATEGORIES: {
      intake: 'Intake Pipeline',
      access: 'Access & Portal',
      review: 'Review & Launch',
      cash_pass: 'Cash Pass',
      follow_up: 'Nudges & Follow-Ups',
    } as Record<EmailPreviewCategory, string>,
  },
};

export const EMAIL_PREVIEW_TEMPLATES: EmailPreviewMeta[] = [
  {
    id: 'storefront-confirmation',
    label: 'Application Confirmation',
    description: 'Auto-receipt sent to a founder after submitting the storefront intake form.',
    category: 'intake',
    audience: 'Client',
    subject: 'Application Received — {businessName}',
  },
  {
    id: 'admin-intake',
    label: 'Admin Intake Alert',
    description: 'Internal alert pinging you with a new applicant’s details and socials.',
    category: 'intake',
    audience: 'Admin',
    subject: 'New Application: {businessName}',
  },
  {
    id: 'magic-link',
    label: 'Magic Link Login',
    description: 'Passwordless sign-in email for returning workspace members.',
    category: 'access',
    audience: 'Client',
    subject: 'Your Secure Login Link — Alternative Solutions',
  },
  {
    id: 'portal-invite',
    label: 'Portal Workspace Invite',
    description: 'Welcome invite unlocking a client’s dedicated portal workspace.',
    category: 'access',
    audience: 'Client',
    subject: 'Access Granted: {businessName} Workspace',
  },
  {
    id: 'staging-review',
    label: 'Staging Review Ready',
    description: 'Sends the live preview link and 3-step audit widget instructions.',
    category: 'review',
    audience: 'Client',
    subject: 'Build Progress: Review Your Storefront — {businessName}',
  },
  {
    id: 'staging-receipt-approved',
    label: 'Staging Receipt (Approved)',
    description: 'Client confirmation when all 4 staging checkpoints are approved as-is.',
    category: 'review',
    audience: 'Client',
    subject: 'Review Approved & Locked — {businessName}',
  },
  {
    id: 'staging-receipt-changes',
    label: 'Staging Receipt (Changes)',
    description: 'Admin alert logging specific section revision notes from the audit widget.',
    category: 'review',
    audience: 'Admin',
    subject: '[ALERT] Changes Logged — {businessName}',
  },
  {
    id: 'subscription-activation',
    label: 'Subscription Activation',
    description: 'Final green-light email with the Stripe hosting activation link.',
    category: 'review',
    audience: 'Client',
    subject: 'Action Required: Activate {businessName}',
  },
  {
    id: 'cash-pass-offer',
    label: 'Cash Pass Offer',
    description: 'Recommended no-auto-pay pass pick plus alternate term links.',
    category: 'cash_pass',
    audience: 'Client',
    subject: 'Your Cash Pass Options — {businessName}',
  },
  {
    id: 'cash-pass-receipt',
    label: 'Cash Pass Receipt',
    description: 'Confirmation logged once a cash/Venmo/Zelle pass payment is received.',
    category: 'cash_pass',
    audience: 'Client',
    subject: 'Cash Pass Receipt — {businessName}',
  },
  {
    id: 'cash-pass-reminder-meetup',
    label: 'Cash Pass Meetup Check-In',
    description: 'Friendly nudge before the 7-day cash handoff window wraps up.',
    category: 'cash_pass',
    audience: 'Client',
    subject: 'Quick Check-In: Cash Handoff — {businessName}',
  },
  {
    id: 'cash-pass-reminder-renewal',
    label: 'Cash Pass Renewal Notice',
    description: '14-day heads-up before a prepaid Cash Pass expires (with 7-day grace).',
    category: 'cash_pass',
    audience: 'Client',
    subject: 'Heads-Up: Cash Pass Renewal — {businessName}',
  },
  {
    id: 'follow-up',
    label: 'Queue Check-In Follow-Up',
    description: 'Re-engagement nudge with 1-click Start Build or Archive buttons.',
    category: 'follow_up',
    audience: 'Client',
    subject: 'Quick Check-In on Your Build Queue Spot',
  },
  {
    id: 'asset-reminder',
    label: 'Media Vault Asset Nudge',
    description: 'Reminder sent when a build is paused waiting on client photos/assets.',
    category: 'follow_up',
    audience: 'Client',
    subject: 'Waiting on Your Assets — Drop Into Media Vault',
  },
];