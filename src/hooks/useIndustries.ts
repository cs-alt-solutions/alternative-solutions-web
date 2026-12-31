/* src/hooks/useIndustries.ts */
'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/utils/supabase';
import type { IndustryRecord } from '@/app/actions/industries';

export function useIndustries() {
  const [industries, setIndustries] = useState<IndustryRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function load() {
      const { data, error } = await supabase
        .from('industries')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('label', { ascending: true });

      if (active) {
        if (!error && data) {
          setIndustries(data as IndustryRecord[]);
        }
        setIsLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  const getPresetForIndustry = (industryId?: string) => {
    if (!industryId) return 'DEFAULT';
    const match = industries.find((item) => item.id === industryId);
    return match?.blueprint_preset || 'DEFAULT';
  };

  return { industries, isLoading, getPresetForIndustry };
}