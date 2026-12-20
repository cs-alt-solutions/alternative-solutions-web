/* src/config/dashboard/settings.ts */

export type AdminNotificationEvent =
  | 'support_messages'
  | 'new_leads'
  | 'new_applications'
  | 'billing_events';

export interface AdminNotificationSettings {
  support_messages: boolean;
  new_leads: boolean;
  new_applications: boolean;
  billing_events: boolean;
  updated_at?: string | null;
}

export const DEFAULT_ADMIN_NOTIFICATION_SETTINGS: AdminNotificationSettings = {
  support_messages: true,
  new_leads: true,
  new_applications: true,
  billing_events: true,
};

export const SETTINGS_COPY = {
  HEADER: {
    TITLE: 'System Admin',
    SUBTITLE: 'Configure global triggers, device alerts, and backend rules.',
  },
  TABS: {
    NOTIFICATIONS: 'Notifications',
    AUTOMATIONS: 'Automations',
    TASK_LIBRARY: 'Task Library',
  },
  DEVICES: {
    TITLE: 'Device Lock-Screen Alerts',
    SUBTITLE: 'Manage push alert subscriptions across your laptop, desktop, and phone.',
    REGISTERED_LABEL: 'Registered Admin Devices',
    THIS_DEVICE_BADGE: 'This Device',
    SYNC_HINT:
      'This browser has a local alert token that is not registered to your HQ list yet. Toggle Alerts Off and back On to sync it.',
    EMPTY: 'No admin devices registered yet. Enable alerts above on each device you want pinged.',
    PING_BTN: 'Ping',
    PING_SENT: 'Sent',
    REMOVE_TITLE: 'Remove this device subscription',
    REMOVE_CONFIRM: 'Remove push alerts for this device?',
  },
  TRIGGERS: {
    TITLE: 'Global Event Triggers',
    SUBTITLE:
      'Choose which HQ events send lock-screen push notifications to your registered devices.',
    SAVED_BADGE: 'Saved',
    STATUS_LIVE: 'Wired',
    STATUS_READY: 'Ready',
    ITEMS: [
      {
        key: 'support_messages' as AdminNotificationEvent,
        label: 'Support Desk, Staging & Addition Requests',
        description:
          'New client tickets, thread replies, staging reviews, and storefront addition requests.',
        status: 'live' as const,
      },
      {
        key: 'new_leads' as AdminNotificationEvent,
        label: 'New Storefront Leads',
        description:
          'Customer inquiries and quote requests submitted through live client storefronts.',
        status: 'live' as const,
      },
      {
        key: 'new_applications' as AdminNotificationEvent,
        label: 'New Storefront Applications',
        description:
          'Prospective business owners submitting a new storefront intake application.',
        status: 'live' as const,
      },
      {
        key: 'billing_events' as AdminNotificationEvent,
        label: 'Billing & Cash Pass Updates',
        description:
          'Stripe paid intakes, plan changes, failed/recovered payments, and Cash Pass updates.',
        status: 'live' as const,
      },
    ],
  },
} as const;
