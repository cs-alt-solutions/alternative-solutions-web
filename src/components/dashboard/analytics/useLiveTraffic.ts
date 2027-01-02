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
  PeriodDelta,
  PulseTimelineData,
  ReferrerStat,
  StorefrontViewRow,
  StoreStatRow,
  Timeframe,
  TIMEFRAME_META,
  TrafficViewMode,
} from './types';

function computeDelta(current: number, previous: number): PeriodDelta {
  if (current === 0 && previous === 0) return { pct: null, direction: 'flat' };
  if (previous === 0 && current > 0) return { pct: 100, direction: 'new' };
  const pct = Math.round(((current - previous) / previous) * 100);
  if (pct > 0) return { pct, direction: 'up' };
  if (pct < 0) return { pct, direction: 'down' };
  return { pct: 0, direction: 'flat' };
}

function buildBucketLabels(timeframe: Timeframe, startMs: number, bucketCount: number, bucketMs: number) {
  const labels: string[] = [];
  const fullLabels: string[] = [];

  for (let i = 0; i < bucketCount; i++) {
    const d = new Date(startMs + i * bucketMs);
    if (timeframe === '24h') {
      const hr = d.toLocaleTimeString('en-US', { hour: 'numeric' });
      labels.push(hr.replace(' ', ''));
      fullLabels.push(
        d.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric' })
      );
    } else if (timeframe === '3d') {
      labels.push(d.toLocaleDateString('en-US', { weekday: 'short' }));
      fullLabels.push(
        d.toLocaleString('en-US', { weekday: 'short', hour: 'numeric' })
      );
    } else {
      const shortDate = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      labels.push(shortDate);
      fullLabels.push(
        timeframe === '30d'
          ? `${shortDate} (48h window)`
          : d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
      );
    }
  }

  return { labels, fullLabels };
}

function bucketTimestamps(
  rows: { created_at: string }[],
  startMs: number,
  bucketCount: number,
  bucketMs: number
): number[] {
  const counts = new Array<number>(bucketCount).fill(0);
  for (const row of rows) {
    const ts = new Date(row.created_at).getTime();
    if (Number.isNaN(ts) || ts < startMs) continue;
    const idx = Math.min(bucketCount - 1, Math.floor((ts - startMs) / bucketMs));
    if (idx >= 0) counts[idx] += 1;
  }
  return counts;
}

function buildHourlyHeatmap(rows: { created_at: string }[]): number[] {
  const hours = new Array<number>(24).fill(0);
  for (const row of rows) {
    const d = new Date(row.created_at);
    if (!Number.isNaN(d.getTime())) {
      hours[d.getHours()] += 1;
    }
  }
  return hours;
}

export function useLiveTraffic() {
  const [timeframe, setTimeframe] = useState<Timeframe>('7d');
  const [activeView, setActiveView] = useState<TrafficViewMode>('ALL');
  const [isLoading, setIsLoading] = useState(true);
  const [ignoreMyBrowser, setIgnoreMyBrowser] = useState(false);

  const [hqTableMissing, setHqTableMissing] = useState(false);
  const [hqTotalViews, setHqTotalViews] = useState(0);
  const [hqTotalUniques, setHqTotalUniques] = useState(0);
  const [hqMobileCount, setHqMobileCount] = useState(0);
  const [hqDesktopCount, setHqDesktopCount] = useState(0);
  const [hqMobilePct, setHqMobilePct] = useState(0);
  const [hqPageStats, setHqPageStats] = useState<PageStatRow[]>([]);
  const [hqReferrers, setHqReferrers] = useState<ReferrerStat[]>([]);
  const [hqHourlyCounts, setHqHourlyCounts] = useState<number[]>(() => new Array(24).fill(0));
  const [hqDelta, setHqDelta] = useState<PeriodDelta>({ pct: null, direction: 'flat' });
  const [applyDelta, setApplyDelta] = useState<PeriodDelta>({ pct: null, direction: 'flat' });

  const [storeStats, setStoreStats] = useState<StoreStatRow[]>([]);
  const [storeTotalViews, setStoreTotalViews] = useState(0);
  const [storeTotalUniques, setStoreTotalUniques] = useState(0);
  const [storeDelta, setStoreDelta] = useState<PeriodDelta>({ pct: null, direction: 'flat' });

  const [pulseTimeline, setPulseTimeline] = useState<PulseTimelineData>({
    labels: [],
    fullLabels: [],
    hqValues: [],
    storeValues: [],
  });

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
        const meta = TIMEFRAME_META[timeframe];
        const nowMs = Date.now();
        const currentStartMs = nowMs - meta.windowMs;
        const prevStartMs = nowMs - meta.windowMs * 2;
        const fetchSinceIso = new Date(prevStartMs).toISOString();

        const [hqRes, storesRes, viewsRes] = await Promise.all([
          supabase
            .from('hq_page_analytics')
            .select('path, visitor_hash, device_type, referrer, created_at')
            .gte('created_at', fetchSinceIso)
            .limit(5000),
          supabase
            .from('storefronts')
            .select(
              'id, business_name, slug, custom_domain, status, is_template, is_published, last_login, brand_logo'
            )
            .order('business_name', { ascending: true }),
          supabase
            .from('storefront_analytics')
            .select('storefront_id, visitor_hash, device_type, referrer, created_at')
            .gte('created_at', fetchSinceIso)
            .limit(5000),
        ]);

        const { labels, fullLabels } = buildBucketLabels(
          timeframe,
          currentStartMs,
          meta.bucketCount,
          meta.bucketMs
        );

        let hqCurrentRows: HqViewRow[] = [];

        // 1. HQ Website Aggregation
        if (hqRes.error) {
          console.error('HQ analytics fetch error:', hqRes.error.message);
          setHqTableMissing(true);
        } else {
          setHqTableMissing(false);
          const allHqRows = (hqRes.data || []) as HqViewRow[];
          hqCurrentRows = allHqRows.filter(
            (r) => new Date(r.created_at).getTime() >= currentStartMs
          );
          const hqPrevRows = allHqRows.filter((r) => {
            const ts = new Date(r.created_at).getTime();
            return ts >= prevStartMs && ts < currentStartMs;
          });

          const hqUniques = new Set(hqCurrentRows.map((v) => v.visitor_hash).filter(Boolean));
          const mobileCount = hqCurrentRows.filter((v) => v.device_type === 'mobile').length;
          const desktopCount = hqCurrentRows.length - mobileCount;

          setHqTotalViews(hqCurrentRows.length);
          setHqTotalUniques(hqUniques.size || hqCurrentRows.length);
          setHqMobileCount(mobileCount);
          setHqDesktopCount(desktopCount);
          setHqMobilePct(
            hqCurrentRows.length > 0 ? Math.round((mobileCount / hqCurrentRows.length) * 100) : 0
          );
          setHqDelta(computeDelta(hqCurrentRows.length, hqPrevRows.length));

          const curApply = hqCurrentRows.filter(
            (r) => r.path?.replace(/\/+$/, '') === '/storefronts/apply'
          ).length;
          const prevApply = hqPrevRows.filter(
            (r) => r.path?.replace(/\/+$/, '') === '/storefronts/apply'
          ).length;
          setApplyDelta(computeDelta(curApply, prevApply));

          setHqHourlyCounts(buildHourlyHeatmap(hqCurrentRows));

          const byPath = new Map<string, HqViewRow[]>();
          for (const row of hqCurrentRows) {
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
              const metaInfo = CORE_PAGE_MAP.get(path);
              const uniqueSet = new Set(rows.map((r) => r.visitor_hash).filter(Boolean));
              const mobileHits = rows.filter((r) => r.device_type === 'mobile').length;

              return {
                path,
                label: metaInfo?.label || path,
                group: metaInfo?.group || 'Other',
                accent: metaInfo?.accent || 'zinc',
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
          for (const row of hqCurrentRows) {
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

        const allStoreViews = (viewsRes.data || []) as StorefrontViewRow[];
        const currentStoreViews = allStoreViews.filter(
          (v) => new Date(v.created_at).getTime() >= currentStartMs
        );
        const prevStoreViews = allStoreViews.filter((v) => {
          const ts = new Date(v.created_at).getTime();
          return ts >= prevStartMs && ts < currentStartMs;
        });

        const allUniques = new Set(currentStoreViews.map((v) => v.visitor_hash).filter(Boolean));
        setStoreTotalViews(currentStoreViews.length);
        setStoreTotalUniques(allUniques.size || currentStoreViews.length);
        setStoreDelta(computeDelta(currentStoreViews.length, prevStoreViews.length));

        const sparkBuckets = 10;
        const sparkBucketMs = meta.windowMs / sparkBuckets;

        const aggregated: StoreStatRow[] = stores
          .map((store) => {
            const sViews = currentStoreViews.filter((v) => v.storefront_id === store.id);
            const uniqueSet = new Set(sViews.map((v) => v.visitor_hash).filter(Boolean));
            const mobileHits = sViews.filter((v) => v.device_type === 'mobile').length;

            return {
              ...store,
              bucket: classifyStorefront(store),
              pageViews: sViews.length,
              uniqueVisitors: uniqueSet.size || sViews.length,
              mobilePct: sViews.length > 0 ? Math.round((mobileHits / sViews.length) * 100) : 0,
              sparkline: bucketTimestamps(sViews, currentStartMs, sparkBuckets, sparkBucketMs),
            };
          })
          .sort((a, b) => b.pageViews - a.pageViews);

        setStoreStats(aggregated);

        setPulseTimeline({
          labels,
          fullLabels,
          hqValues: bucketTimestamps(hqCurrentRows, currentStartMs, meta.bucketCount, meta.bucketMs),
          storeValues: bucketTimestamps(
            currentStoreViews,
            currentStartMs,
            meta.bucketCount,
            meta.bucketMs
          ),
        });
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
    hqMobileCount,
    hqDesktopCount,
    hqMobilePct,
    hqPageStats,
    hqReferrers,
    hqHourlyCounts,
    hqDelta,
    applyPageViews,
    applyDelta,
    maxHqPageViews,
    storeStats,
    storeTotalViews,
    storeTotalUniques,
    storeDelta,
    pulseTimeline,
  };
}