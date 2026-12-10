/* src/components/portal/network/NetworkModule.tsx */
'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabase';
import { Share2 } from 'lucide-react';
import { PORTAL_COPY } from '@/config/clients/portal';
import { resolveStoreLogo, resolveStoreUrls } from '@/utils/portal';
import { getPortalTheme } from '../core/theme';
import PortalPageHeader from '../core/PortalPageHeader';
import QrStudioPanel from './QrStudioPanel';
import ReferralEnginePanel from './ReferralEnginePanel';

export default function NetworkModule({ clientId }: { clientId: string }) {
  const [displayName, setDisplayName] = useState('Loading...');
  const [referralCode, setReferralCode] = useState('LOADING');
  const [storeUrl, setStoreUrl] = useState('');
  const [storeLogo, setStoreLogo] = useState<string | null>(null);
  const [brandColor, setBrandColor] = useState('cyan-500');
  const [secondaryColor, setSecondaryColor] = useState('fuchsia-500');

  const currentTheme = getPortalTheme(clientId);
  const copy = PORTAL_COPY.network;

  useEffect(() => {
    const fetchStore = async () => {
      const { data, error } = await supabase
        .from('storefronts')
        .select(
          'business_name, slug, custom_domain, logo_url, brand_logo, brand_color, secondary_brand_color'
        )
        .eq('id', clientId)
        .single();

      if (error) {
        console.error('NetworkModule fetch error:', error);
        return;
      }

      if (data) {
        const readableName = data.business_name?.trim() || 'My Storefront';
        const cleanCode = readableName.replace(/[^a-zA-Z0-9]/g, '').toUpperCase() || 'UPLINK';

        setDisplayName(readableName);
        setReferralCode(cleanCode);
        setStoreLogo(resolveStoreLogo(data));

        if (data.brand_color) setBrandColor(data.brand_color);
        if (data.secondary_brand_color) setSecondaryColor(data.secondary_brand_color);

        const { publicUrl } = resolveStoreUrls(data);
        setStoreUrl(publicUrl);
      }
    };

    fetchStore();
  }, [clientId]);

  return (
    <div className="max-w-6xl mx-auto animate-in fade-in duration-500 pb-12">
      <PortalPageHeader
        icon={Share2}
        title={copy.title}
        subtitle={copy.subtitle}
        accent="cyan"
      />

      <QrStudioPanel
        currentTheme={currentTheme}
        storeName={displayName}
        storeUrl={storeUrl}
        storeLogo={storeLogo}
        brandColor={brandColor}
        secondaryBrandColor={secondaryColor}
        copy={copy.qrStudio}
      />

      <ReferralEnginePanel
        currentTheme={currentTheme}
        storeName={referralCode}
        copy={copy.referral}
      />
    </div>
  );
}