/* src/app/dashboard/settings/page.tsx */
import React from 'react';
import { createClient } from '@/utils/supabase/server';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';
import {
  DEFAULT_ADMIN_NOTIFICATION_SETTINGS,
  SETTINGS_COPY,
  type AdminNotificationSettings,
} from '@/config/dashboard/settings';
import SettingsWorkspace from '@/components/dashboard/settings/SettingsWorkspace';
import TaskLibraryManager from '@/components/dashboard/settings/TaskLibraryManager';
import TaskAutomations from '@/components/dashboard/settings/TaskAutomations';

export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  const supabase = await createClient();

  const [{ data: devices }, { data: notificationSettings }] = await Promise.all([
    supabase
      .from('push_subscriptions')
      .select('id, user_email, endpoint, user_agent, updated_at')
      .eq('role', 'ADMIN')
      .order('updated_at', { ascending: false }),
    supabase
      .from('admin_notification_settings')
      .select('support_messages, new_leads, new_applications, billing_events, updated_at')
      .eq('id', 'global')
      .maybeSingle(),
  ]);

  const resolvedSettings: AdminNotificationSettings = notificationSettings
    ? (notificationSettings as AdminNotificationSettings)
    : DEFAULT_ADMIN_NOTIFICATION_SETTINGS;

  return (
    <div className={`${DASHBOARD_UI.PAGE} pb-20 h-full overflow-y-auto custom-scrollbar`}>
      <div className={DASHBOARD_UI.PAGE_HEADER}>
        <div>
          <h1 className={DASHBOARD_UI.TEXT.PAGE_TITLE}>{SETTINGS_COPY.HEADER.TITLE}</h1>
          <p className={DASHBOARD_UI.TEXT.PAGE_SUBTITLE}>{SETTINGS_COPY.HEADER.SUBTITLE}</p>
        </div>
      </div>

      <SettingsWorkspace
        initialDevices={devices || []}
        initialNotificationSettings={resolvedSettings}
        automationsSlot={<TaskAutomations />}
        taskLibrarySlot={<TaskLibraryManager />}
      />
    </div>
  );
}
