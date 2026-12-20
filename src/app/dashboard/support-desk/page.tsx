/* src/app/dashboard/support-desk/page.tsx */
import React from 'react';
import { createClient } from '@/utils/supabase/server';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';
import { SUPPORT_DESK_V2_COPY } from '@/config/dashboard/supportDesk';
import GlobalTriage from '@/components/dashboard/support-desk/GlobalTriage';

export const dynamic = 'force-dynamic';

export default async function SupportDeskPage() {
  const supabase = await createClient();

  const { data: storefronts } = await supabase
    .from('storefronts')
    .select('id, business_name, status')
    .eq('is_template', false)
    .not('status', 'in', '("PENDING","CANCELED")')
    .order('business_name', { ascending: true });

  return (
    <div className={DASHBOARD_UI.PAGE}>
      <div className={DASHBOARD_UI.PAGE_HEADER}>
        <div>
          <h1 className={DASHBOARD_UI.TEXT.PAGE_TITLE}>{SUPPORT_DESK_V2_COPY.HEADER.TITLE}</h1>
          <p className={DASHBOARD_UI.TEXT.PAGE_SUBTITLE}>
            {SUPPORT_DESK_V2_COPY.HEADER.SUBTITLE}
          </p>
        </div>
      </div>

      <GlobalTriage storefronts={storefronts || []} />
    </div>
  );
}
