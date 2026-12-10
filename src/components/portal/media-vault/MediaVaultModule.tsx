/* src/components/portal/media-vault/MediaVaultModule.tsx */
'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabase';
import VaultTab from '@/components/dashboard/storefronts/editor/vault/VaultTab';
import PortalLoader from '../core/PortalLoader';

export default function MediaVaultModule({ clientId }: { clientId: string }) {
  const [formData, setFormData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStore = async () => {
      setIsLoading(true);
      try {
        const { data, error } = await supabase
          .from('storefronts')
          .select('*')
          .eq('id', clientId)
          .single();

        if (data && !error) {
          setFormData(data);
        }
      } catch (err) {
        console.error('Failed to load storefront data:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStore();
  }, [clientId]);

  if (isLoading) {
    return <PortalLoader label="Initializing Secure Vault..." accent="amber" />;
  }

  if (!formData) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-zinc-500">
        <span className="text-xs font-mono uppercase tracking-widest">Workspace data not found.</span>
      </div>
    );
  }

  return (
    <div className="h-full w-full animate-in fade-in duration-300">
      <VaultTab storeId={clientId} formData={formData} setFormData={setFormData} />
    </div>
  );
}