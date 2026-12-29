/* src/components/dashboard/analytics/useLiveTraffic.ts */
'use client';

import { useState, useEffect, useMemo } from 'react';
import { supabase } from '@/utils/supabase';
import { classifyStorefront } from '@/config/dashboard/overview';
import { IGNORE_HQ_TRAFFIC_KEY } from '@/components/core/PublicAnalytics';
import {
  CORE_HQ_PAGES,
  CORE_PAGE_MAP,
  HqViewRow,
  PageStatRow,
  ReferrerStat,
  StorefrontViewRow,
  StoreStatRow,
  Timeframe,
  TrafficViewMode,
} from './types';

export function useLiveTraffic() {
  const [timeframe, setTimeframe] = useState<Timeframe>('30d');
  const [activeView, setActiveView] = useState<TrafficViewMode>('ALL');
  const [isLoading, setIsLoading] = useState(true);
  const [ignoreMyBrowser, setIgnoreMyBrowser] = useState(false);

  const [hqTableMissing, setHqTableMissing] = useState(false);
  const [hqTotalViews, setHqTotalViews] = useState(0);
  const [hqTotalUniques, setHqTotalUniques] = useState(0);
  const [hqMobilePct, setHqMobilePct] = useState(0);
  const [hqPageStats, setHqPageStats] = useState<PageStatRow[]>([]);
  const [hqReferrers, setHqReferrers] = useState<ReferrerStat[]>([]);

  const [storeStats, setStoreStats] = useState<StoreStatRow[]>([]);
  const [storeTotalViews, setStoreTotalViews] = useState(0);
  const [storeTotalUniques, setStoreTotalUniques] = useState(0);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setIgnoreMyBrowser(localStorage.getItem(IGNORE_HQ_TRAFFIC_KEY) === '1');
    }
  }, []);

  const toggleIgnoreMyBrowser = () => {
    if (typeof window === 'undefined') return;
    const next = !ignoreMyBrowser;
    setIgnoreMyBrowser(next);
    if (next) localStorage.setItem(IGNORE_HQ_TRAFFIC_KEY, '1');
    else localStorage.removeItem(IGNORE_HQ_TRAFFIC_KEY);
  };

  useEffect(() => {
    const fetchTelemetry = async () => {
      setIsLoading(true);
      try {
        const days = timeframe === '7d' ? 7 : 30;
        const sinceDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

        const [hqRes, storesRes, viewsRes] = await Promise.all([
          supabase
            .from('hq_page_analytics')
            .select('path, visitor_hash, device_type, referrer, created_at')
            .gte('created_at', sinceDate),
          supabase
            .from('storefronts')
            .select(
              'id, business_name, slug, custom_domain, status, is_template, is_published, last_login, brand_logo'
            )
            .order('business_name', { ascending: true }),
          supabase
            .from('storefront_analytics')
            .select('storefront_id, visitor_hash, device_type, referrer, created_at')
            .gte('created_at', sinceDate),
        ]);

        // 1. HQ Website Aggregation
        if (hqRes.error) {
          console.error('HQ analytics fetch error:', hqRes.error.message);
          setHqTableMissing(true);
        } else {
          setHqTableMissing(false);
          const hqViews = (hqRes.data || []) as HqViewRow[];
          const hqUniques = new Set(hqViews.map((v) => v.visitor_hash).filter(Boolean));
          const mobileCount = hqViews.filter((v) => v.device_type === 'mobile').length;

          setHqTotalViews(hqViews.length);
          setHqTotalUniques(hqUniques.size || hqViews.length);
          setHqMobilePct(hqViews.length > 0 ? Math.round((mobileCount / hqViews.length) * 100) : 0);

          const byPath = new Map<string, HqViewRow[]>();
          for (const row of hqViews) {
            const p = !row.path || row.path === '/' ? '/' : row.path.replace(/\/+$/, '');
            byPath.set(p, [...(byPath.get(p) || []), row]);
          }

          const trackedPaths = new Set<string>([
            '/',
            '/storefronts',
            '/storefronts/apply',
            '/founder',
            '/under-the-hood',
            '/login',
            ...Array.from(byPath.keys()),
          ]);

          const pageRows: PageStatRow[] = Array.from(trackedPaths)
            .map((path) => {
              const rows = byPath.get(path) || [];
              const meta = CORE_PAGE_MAP.get(path);
              const uniqueSet = new Set(rows.map((r) => r.visitor_hash).filter(Boolean));
              const mobileHits = rows.filter((r) => r.device_type === 'mobile').length;

              return {
                path,
                label: meta?.label || path,
                group: meta?.group || 'Other',
                accent: meta?.accent || 'zinc',
                views: rows.length,
                uniques: uniqueSet.size || rows.length,
                mobilePct: rows.length > 0 ? Math.round((mobileHits / rows.length) * 100) : 0,
              };
            })
            .sort((a, b) => {
              if (b.views !== a.views) return b.views - a.views;
              const aIdx = CORE_HQ_PAGES.findIndex((p) => p.path === a.path);
              const bIdx = CORE_HQ_PAGES.findIndex((p) => p.path === b.path);
              return (aIdx === -1 ? 99 : aIdx) - (bIdx === -1 ? 99 : bIdx);
            });

          setHqPageStats(pageRows);

          const refCounts = new Map<string, number>();
          for (const row of hqViews) {
            const ref = (row.referrer || 'Direct').trim();
            if (ref === 'Internal') continue;
            refCounts.set(ref, (refCounts.get(ref) || 0) + 1);
          }

          setHqReferrers(
            Array.from(refCounts.entries())
              .map(([source, count]) => ({ source, count }))
              .sort((a, b) => b.count - a.count)
              .slice(0, 6)
          );
        }

        // 2. Client Storefront Aggregation
        const stores = (storesRes.data || []).filter((s) => {
          const bucket = classifyStorefront(s);
          return (
            bucket === 'LIVE' ||
            bucket === 'HOLDING' ||
            bucket === 'WORKSHOP' ||
            (bucket === 'PROTOTYPE' && s.is_published)
          );
        });

        const views = (viewsRes.data || []) as StorefrontViewRow[];
        const allUniques = new Set(views.map((v) => v.visitor_hash).filter(Boolean));
        setStoreTotalViews(views.length);
        setStoreTotalUniques(allUniques.size || views.length);

        const aggregated: StoreStatRow[] = stores
          .map((store) => {
            const sViews = views.filter((v) => v.storefront_id === store.id);
            const uniqueSet = new Set(sViews.map((v) => v.visitor_hash).filter(Boolean));
            const mobileHits = sViews.filter((v) => v.device_type === 'mobile').length;

            return {
              ...store,
              bucket: classifyStorefront(store),
              pageViews: sViews.length,
              uniqueVisitors: uniqueSet.size || sViews.length,
              mobilePct: sViews.length > 0 ? Math.round((mobileHits / sViews.length) * 100) : 0,
            };
          })
          .sort((a, b) => b.pageViews - a.pageViews);

        setStoreStats(aggregated);
      } catch (err) {
        console.error('Analytics fetch error:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTelemetry();
  }, [timeframe]);

  const applyPageViews = useMemo(
    () => hqPageStats.find((p) => p.path === '/storefronts/apply')?.views || 0,
    [hqPageStats]
  );

  const maxHqPageViews = useMemo(
    () => Math.max(1, ...hqPageStats.map((p) => p.views)),
    [hqPageStats]
  );

  return {
    timeframe,
    setTimeframe,
    activeView,
    setActiveView,
    isLoading,
    ignoreMyBrowser,
    toggleIgnoreMyBrowser,
    hqTableMissing,
    hqTotalViews,
    hqTotalUniques,
    hqMobilePct,
    hqPageStats,
    hqReferrers,
    applyPageViews,
    maxHqPageViews,
    storeStats,
    storeTotalViews,
    storeTotalUniques,
  };
}