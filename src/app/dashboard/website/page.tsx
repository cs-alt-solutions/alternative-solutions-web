/* src/app/dashboard/website/page.tsx */
import React from 'react';
import { createClient } from '@/utils/supabase/server';
import MyWebsiteHub from '@/components/dashboard/website/MyWebsiteHub';
import type { IndustryRecord, IndustryWithStats } from '@/app/actions/industries';

export const revalidate = 0;

export default async function MyWebsitePage({
  searchParams,
}: {
  searchParams: Promise<{ new?: string }>;
}) {
  const resolvedParams = await searchParams;
  const supabase = await createClient();

  const [{ data: industryRows }, { data: storefrontRows }] = await Promise.all([
    supabase
      .from('industries')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('label', { ascending: true }),
    supabase
      .from('storefronts')
      .select('industry_tag, status, is_template'),
  ]);

  const statsMap = new Map<string, { live: number; totalClients: number; prototypes: number }>();

  for (const site of storefrontRows || []) {
    const tag = site.industry_tag || 'General';
    const current = statsMap.get(tag) || { live: 0, totalClients: 0, prototypes: 0 };
    const status = (site.status || '').toUpperCase();

    if (site.is_template) {
      current.prototypes += 1;
    } else {
      current.totalClients += 1;
      if (status === 'ACTIVE' || status === 'LIVE') {
        current.live += 1;
      }
    }

    statsMap.set(tag, current);
  }

  const industries: IndustryWithStats[] = ((industryRows || []) as IndustryRecord[]).map((row) => {
    const counts = statsMap.get(row.id) || { live: 0, totalClients: 0, prototypes: 0 };
    return {
      ...row,
      liveClientCount: counts.live,
      totalClientCount: counts.totalClients,
      prototypeCount: counts.prototypes,
    };
  });

  return (
    <MyWebsiteHub
      initialIndustries={industries}
      openCreatorInitially={resolvedParams?.new === '1'}
    />
  );
}