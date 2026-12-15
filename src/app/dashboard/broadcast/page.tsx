/* src/app/dashboard/broadcast/page.tsx */
import React from 'react';
import { createClient } from '@/utils/supabase/server';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';
import BroadcastWorkspace from '@/components/dashboard/broadcast/BroadcastWorkspace';

export const revalidate = 0;

export const metadata = {
  title: 'Emails & Updates | System Admin',
};

export default async function BroadcastHub() {
  const supabase = await createClient();

  const [{ data: updates }, { data: authData }] = await Promise.all([
    supabase
      .from('platform_updates')
      .select('*')
      .order('created_at', { ascending: false }),
    supabase.auth.getUser(),
  ]);

  const defaultTestEmail =
    process.env.LOCAL_TEST_EMAIL ||
    authData?.user?.email ||
    'courtney@alternativesolutions.io';

  return (
    <div className={`${DASHBOARD_UI.PAGE} pb-24`}>
      <BroadcastWorkspace
        initialUpdates={updates || []}
        defaultTestEmail={defaultTestEmail}
      />
    </div>
  );
}