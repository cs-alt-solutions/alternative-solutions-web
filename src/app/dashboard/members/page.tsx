/* src/app/dashboard/members/page.tsx */
import React from 'react';
import { createClient } from '@/utils/supabase/server';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';
import { MEMBERS_COPY } from '@/config/dashboard/members';
import MembersAccessTab from '@/components/dashboard/members/MembersAccessTab';

export const dynamic = 'force-dynamic';

export default async function MembersDirectoryPage() {
  const supabase = await createClient();

  const [{ data: profiles }, { data: storefronts }, { data: workspaceLinks }] =
    await Promise.all([
      supabase
        .from('profiles')
        .select('id, email, full_name, role, status, workspace_id, created_at')
        .order('created_at', { ascending: false }),
      supabase
        .from('storefronts')
        .select('id, business_name, slug, contact_name, contact_email, status, billing_method')
        .eq('is_template', false)
        .not('status', 'in', '("PENDING","CANCELED")')
        .order('business_name', { ascending: true }),
      supabase
        .from('workspace_members')
        .select('id, storefront_id, member_email, role, created_at')
        .order('created_at', { ascending: false }),
    ]);

  return (
    <div className={`${DASHBOARD_UI.PAGE} animate-in fade-in duration-300`}>
      <div className={DASHBOARD_UI.PAGE_HEADER}>
        <div>
          <h1 className={DASHBOARD_UI.TEXT.PAGE_TITLE}>{MEMBERS_COPY.HEADER.TITLE}</h1>
          <p className={DASHBOARD_UI.TEXT.PAGE_SUBTITLE}>{MEMBERS_COPY.HEADER.SUBTITLE}</p>
        </div>
      </div>

      <MembersAccessTab
        initialProfiles={profiles || []}
        storefronts={storefronts || []}
        initialLinks={workspaceLinks || []}
      />
    </div>
  );
}
