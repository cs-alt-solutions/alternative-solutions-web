/* src/app/portal/[clientId]/storefront/page.tsx */
import React from 'react';
import { createClient } from '@/utils/supabase/server';
import AppIframe from '@/components/portal/core/AppIframe';
import PortalPageHeader from '@/components/portal/core/PortalPageHeader';
import ClientStorefrontEditor from '@/components/portal/live-storefront/StorefrontManager';
import { Store, AlertTriangle } from 'lucide-react';
import { PORTAL_COPY } from '@/config/clients/portal';
import { resolveStoreUrls } from '@/utils/portal';
import { guardOnboardingSubroute } from '@/utils/portal-server';

export const dynamic = 'force-dynamic';

export default async function LiveStorefrontPage({
  params,
}: {
  params: Promise<{ clientId: string }>;
}) {
  const { clientId } = await params;
  await guardOnboardingSubroute(clientId);

  const supabase = await createClient();
  const { data: store } = await supabase
    .from('storefronts')
    .select('*')
    .eq('id', clientId)
    .single();

  if (!store) {
    return (
      <div className="p-6 text-rose-400 bg-rose-500/10 rounded-xl border border-rose-500/20 font-mono text-sm flex items-center gap-3">
        <AlertTriangle size={18} /> Error: Storefront data not found.
      </div>
    );
  }

  const isDev = process.env.NODE_ENV === 'development';
  const { publicUrl } = resolveStoreUrls(store, { isDev });
  const refreshKey = Date.now();
  const previewUrl = `${publicUrl}${publicUrl.includes('?') ? '&' : '?'}mode=canvas&t=${refreshKey}`;

  return (
    <div className="h-full flex flex-col xl:flex-row gap-6 animate-in fade-in duration-500 overflow-hidden">
      {/* LEFT COLUMN: Content Manager */}
      <div className="w-full xl:w-[38%] flex flex-col h-full min-h-0 overflow-hidden">
        <PortalPageHeader
          icon={Store}
          title={PORTAL_COPY.storefront.title}
          subtitle={PORTAL_COPY.storefront.subtitle}
          accent="cyan"
          className="mb-5"
        />
        <div className="flex-1 min-h-0 overflow-hidden">
          <ClientStorefrontEditor store={store} />
        </div>
      </div>

      {/* RIGHT COLUMN: Live Preview Iframe */}
      <div className="w-full xl:w-[62%] h-[65vh] xl:h-full rounded-2xl overflow-hidden relative shadow-xl">
        <AppIframe
          url={previewUrl}
          liveUrl={publicUrl}
          title={`${store.business_name} Live View`}
          clientId={clientId}
        />
      </div>
    </div>
  );
}