/* src/app/dashboard/broadcast/page.tsx */
import React from 'react';
import { createClient } from '@/utils/supabase/server';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';
import { EmailPreviewPersona } from '@/config/dashboard/broadcastPersonas';
import BroadcastWorkspace from '@/components/dashboard/broadcast/BroadcastWorkspace';

export const revalidate = 0;

export const metadata = {
  title: 'Emails & Updates | System Admin',
};

export default async function BroadcastHub() {
  const supabase = await createClient();

  const [{ data: updates }, { data: authData }, { data: storefronts }] = await Promise.all([
    supabase.from('platform_updates').select('*').order('created_at', { ascending: false }),
    supabase.auth.getUser(),
    supabase
      .from('storefronts')
      .select('id, slug, business_name, contact_name, contact_email, is_template')
      .order('business_name', { ascending: true }),
  ]);

  const defaultTestEmail =
    process.env.LOCAL_TEST_EMAIL ||
    authData?.user?.email ||
    'courtney@alternativesolutions.io';

  const storefrontPersonas: EmailPreviewPersona[] = (storefronts || [])
    .filter((s) => s.business_name && s.is_template !== true)
    .map((s) => ({
      id: `store-${s.id}`,
      label: s.business_name,
      businessName: s.business_name,
      clientName: s.contact_name?.trim() || s.business_name,
      email: s.contact_email?.trim() || 'hello@example.com',
      slug: s.slug || 'preview',
      socials: `@${s.slug || 'storefront'}`,
    }));

  return (
    <div className={`${DASHBOARD_UI.PAGE} pb-6`}>
      <BroadcastWorkspace
        initialUpdates={updates || []}
        defaultTestEmail={defaultTestEmail}
        storefrontPersonas={storefrontPersonas}
      />
    </div>
  );
}