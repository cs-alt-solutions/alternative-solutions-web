/* src/components/portal/developer-tools/ClientTrafficPanel.tsx */
'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Compass,
  Loader2,
  Printer,
  Smartphone,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Users,
} from 'lucide-react';
import { supabase } from '@/utils/supabase';
import TrafficPulseChart, { ChartSeries } from '@/components/analytics/charts/TrafficPulseChart';
import {
  DeviceDonutCard,
  PeakHoursCard,
  ReferrerSourcesCard,
} from '@/components/analytics/charts/TelemetryWidgets';

type Timeframe = '24h' | '3d' | '7d' | '30d';

interface PeriodDelta {
  pct: number | null;
  direction: 'up' | 'down' | 'flat' | 'new';
}

interface StorefrontViewRow {
  visitor_hash: string | null;
  device_type: string | null;
  referrer: string | null;
  created_at: string;
}

const TIMEFRAMES: Timeframe[] = ['24h', '3d', '7d', '30d'];

const TIMEFRAME_META: Record<
  Timeframe,
  {
    label: string;
    shortLabel: string;
    windowMs: number;
    bucketCount: number;
    bucketMs: number;
    compareLabel: string;
  }
> = {
  '24h': {
    label: 'Last 24 Hours',
    shortLabel: '24H',
    windowMs: 24 * 60 * 60 * 1000,
    bucketCount: 24,
    bucketMs: 60 * 60 * 1000,
    compareLabel: 'vs prior 24h',
  },
  '3d': {
    label: 'Last 3 Days',
    shortLabel: '3D',
    windowMs: 3 * 24 * 60 * 60 * 1000,
    bucketCount: 24,
    bucketMs: 3 * 60 * 60 * 1000,
    compareLabel: 'vs prior 3d',
  },
  '7d': {
    label: 'Last 7 Days',
    shortLabel: '7D',
    windowMs: 7 * 24 * 60 * 60 * 1000,
    bucketCount: 7,
    bucketMs: 24 * 60 * 60 * 1000,
    compareLabel: 'vs prior 7d',
  },
  '30d': {
    label: 'Last 30 Days',
    shortLabel: '30D',
    windowMs: 30 * 24 * 60 * 60 * 1000,
    bucketCount: 15,
    bucketMs: 2 * 24 * 60 * 60 * 1000,
    compareLabel: 'vs prior 30d',
  },
};

const LEGACY_HOST_RULES: [RegExp, string][] = [
  [/instagram\.com/i, 'Instagram'],
  [/(?:facebook|fb)\.com/i, 'Facebook'],
  [/google\./i, 'Google'],
  [/bing\.com/i, 'Bing'],
  [/duckduckgo\.com/i, 'DuckDuckGo'],
  [/yahoo\.com/i, 'Yahoo'],
  [/(?:^|\.)(?:t\.co|twitter\.com|x\.com)$/i, 'X / Twitter'],
  [/(?:linkedin\.com|lnkd\.in)/i, 'LinkedIn'],
  [/tiktok\.com/i, 'TikTok'],
  [/(?:youtube\.com|youtu\.be)/i, 'YouTube'],
  [/(?:pinterest\.com|pin\.it)/i, 'Pinterest'],
  [/nextdoor\.com/i, 'Nextdoor'],
  [/yelp\.com/i, 'Yelp'],
  [/alternativesolutions\.io/i, 'Alternative Solutions'],
];

function cleanReferrerLabel(raw: string | null): string {
  const value = (raw || '').trim();
  if (!value) return 'Direct';
  if (!/^https?:\/\//i.test(value)) return value;

  try {
    const host = new URL(value).hostname.replace(/^www\./i, '').toLowerCase();
    for (const [pattern, label] of LEGACY_HOST_RULES) {
      if (pattern.test(host)) return label;
    }
    return host || 'Direct';
  } catch {
    return 'Direct';
  }
}

function computeDelta(current: number, previous: number): PeriodDelta {
  if (current === 0 && previous === 0) return { pct: null, direction: 'flat' };
  if (previous === 0 && current > 0) return { pct: 100, direction: 'new' };
  const pct = Math.round(((current - previous) / previous) * 100);
  if (pct > 0) return { pct, direction: 'up' };
  if (pct < 0) return { pct, direction: 'down' };
  return { pct: 0, direction: 'flat' };
}

function buildBucketLabels(
  timeframe: Timeframe,
  startMs: number,
  bucketCount: number,
  bucketMs: number
) {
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
      fullLabels.push(d.toLocaleString('en-US', { weekday: 'short', hour: 'numeric' }));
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

function DeltaBadge({ delta }: { delta?: PeriodDelta }) {
  if (!delta || delta.pct === null) return null;

  if (delta.direction === 'new') {
    return (
      <span className="px-1.5 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-400/30 text-[9px] font-mono font-black text-emerald-300 uppercase">
        NEW
      </span>
    );
  }

  if (delta.direction === 'flat') {
    return (
      <span className="px-1.5 py-0.5 rounded-md bg-white/5 border border-white/10 text-[9px] font-mono font-bold text-zinc-400">
        0%
      </span>
    );
  }

  const isUp = delta.direction === 'up';
  return (
    <span
      className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[9px] font-mono font-black border ${
        isUp
          ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300'
          : 'bg-rose-500/15 border-rose-400/30 text-rose-300'
      }`}
    >
      {isUp ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
      {isUp ? '+' : ''}
      {delta.pct}%
    </span>
  );
}

interface ClientTrafficPanelProps {
  clientId: string;
  copy: {
    badge: string;
    title: string;
    subtitle: string;
    printBtn: string;
    pulseSubtitle: string;
    emptyTip: string;
  };
}

export default function ClientTrafficPanel({ clientId, copy }: ClientTrafficPanelProps) {
  const [timeframe, setTimeframe] = useState<Timeframe>('7d');
  const [isLoading, setIsLoading] = useState(true);

  const [totalViews, setTotalViews] = useState(0);
  const [uniqueVisitors, setUniqueVisitors] = useState(0);
  const [viewsDelta, setViewsDelta] = useState<PeriodDelta>({ pct: null, direction: 'flat' });
  const [uniquesDelta, setUniquesDelta] = useState<PeriodDelta>({ pct: null, direction: 'flat' });

  const [mobileCount, setMobileCount] = useState(0);
  const [desktopCount, setDesktopCount] = useState(0);
  const [referrers, setReferrers] = useState<{ source: string; count: number }[]>([]);
  const [hourlyCounts, setHourlyCounts] = useState<number[]>(() => new Array(24).fill(0));
  const [timeline, setTimeline] = useState<{
    labels: string[];
    fullLabels: string[];
    values: number[];
  }>({
    labels: [],
    fullLabels: [],
    values: [],
  });

  useEffect(() => {
    if (!clientId) return;

    const fetchClientTelemetry = async () => {
      setIsLoading(true);
      try {
        const meta = TIMEFRAME_META[timeframe];
        const nowMs = Date.now();
        const currentStartMs = nowMs - meta.windowMs;
        const prevStartMs = nowMs - meta.windowMs * 2;
        const fetchSinceIso = new Date(prevStartMs).toISOString();

        const { data, error } = await supabase
          .from('storefront_analytics')
          .select('visitor_hash, device_type, referrer, created_at')
          .eq('storefront_id', clientId)
          .gte('created_at', fetchSinceIso)
          .limit(5000);

        if (error) {
          console.error('Client analytics fetch error:', error.message);
        }

        const rows = (data || []) as StorefrontViewRow[];
        const currentRows = rows.filter(
          (r) => new Date(r.created_at).getTime() >= currentStartMs
        );
        const prevRows = rows.filter((r) => {
          const ts = new Date(r.created_at).getTime();
          return ts >= prevStartMs && ts < currentStartMs;
        });

        const curUniques = new Set(currentRows.map((r) => r.visitor_hash).filter(Boolean));
        const prevUniques = new Set(prevRows.map((r) => r.visitor_hash).filter(Boolean));
        const curUniqueCount = curUniques.size || currentRows.length;
        const prevUniqueCount = prevUniques.size || prevRows.length;

        const mobile = currentRows.filter((r) => r.device_type === 'mobile').length;
        const desktop = currentRows.length - mobile;

        setTotalViews(currentRows.length);
        setUniqueVisitors(curUniqueCount);
        setViewsDelta(computeDelta(currentRows.length, prevRows.length));
        setUniquesDelta(computeDelta(curUniqueCount, prevUniqueCount));
        setMobileCount(mobile);
        setDesktopCount(desktop);
        setHourlyCounts(buildHourlyHeatmap(currentRows));

        const refMap = new Map<string, number>();
        for (const row of currentRows) {
          const label = cleanReferrerLabel(row.referrer);
          if (label === 'Internal') continue;
          refMap.set(label, (refMap.get(label) || 0) + 1);
        }

        setReferrers(
          Array.from(refMap.entries())
            .map(([source, count]) => ({ source, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 6)
        );

        const { labels, fullLabels } = buildBucketLabels(
          timeframe,
          currentStartMs,
          meta.bucketCount,
          meta.bucketMs
        );

        setTimeline({
          labels,
          fullLabels,
          values: bucketTimestamps(currentRows, currentStartMs, meta.bucketCount, meta.bucketMs),
        });
      } catch (err) {
        console.error('Client telemetry error:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchClientTelemetry();
  }, [clientId, timeframe]);

  const pulseSeries = useMemo<ChartSeries[]>(
    () => [
      {
        key: 'visits',
        label: 'Website Visits',
        color: '#22d3ee',
        values: timeline.values,
      },
    ],
    [timeline.values]
  );

  const mobilePct = totalViews > 0 ? Math.round((mobileCount / totalViews) * 100) : 0;
  const topSource = referrers[0];
  const topSourcePct =
    topSource && totalViews > 0 ? Math.round((topSource.count / totalViews) * 100) : 0;
  const compareLabel = TIMEFRAME_META[timeframe].compareLabel;

  return (
    <div className="bg-[#0d1017] border border-cyan-500/20 rounded-3xl p-5 sm:p-6 shadow-2xl relative overflow-hidden space-y-5">
      <div className="absolute top-0 inset-x-0 h-0.5 bg-linear-to-r from-cyan-400 via-fuchsia-400 to-emerald-400" />

      {/* TOP BAR: TITLE + CRYPTO TIMEFRAME TOGGLE + PRINT */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-[9px] font-mono font-bold uppercase tracking-widest text-emerald-300">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              {copy.badge}
            </span>
          </div>
          <h2 className="text-base sm:text-lg font-black text-white uppercase tracking-wider flex items-center gap-2">
            <Activity size={18} className="text-cyan-400" />
            {copy.title}
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">{copy.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <div className="flex items-center gap-1 bg-black/60 p-1 rounded-xl border border-white/10">
            {TIMEFRAMES.map((tf) => (
              <button
                key={tf}
                type="button"
                onClick={() => setTimeframe(tf)}
                title={TIMEFRAME_META[tf].label}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-mono font-black uppercase tracking-wider transition-all cursor-pointer ${
                  timeframe === tf
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/35'
                    : 'text-zinc-500 hover:text-white border border-transparent'
                }`}
              >
                {TIMEFRAME_META[tf].shortLabel}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-zinc-200 text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer"
          >
            <Printer size={12} /> {copy.printBtn}
          </button>
        </div>
      </div>

      {/* KPI STRIP */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-black/50 border border-cyan-400/20 rounded-2xl p-4 relative overflow-hidden print:break-inside-avoid">
          <div className="absolute top-0 inset-x-0 h-0.5 bg-linear-to-r from-cyan-400/80 to-transparent" />
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-cyan-400">
              Page Views
            </span>
            <DeltaBadge delta={viewsDelta} />
          </div>
          <span className="text-2xl sm:text-3xl font-black text-white block mt-1.5 leading-tight">
            {totalViews}
          </span>
          <span className="text-[10px] font-mono text-zinc-500 block mt-1">{compareLabel}</span>
        </div>

        <div className="bg-black/50 border border-emerald-400/20 rounded-2xl p-4 relative overflow-hidden print:break-inside-avoid">
          <div className="absolute top-0 inset-x-0 h-0.5 bg-linear-to-r from-emerald-400/80 to-transparent" />
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-emerald-400 inline-flex items-center gap-1">
              <Users size={11} /> Unique Visitors
            </span>
            <DeltaBadge delta={uniquesDelta} />
          </div>
          <span className="text-2xl sm:text-3xl font-black text-white block mt-1.5 leading-tight">
            {uniqueVisitors}
          </span>
          <span className="text-[10px] font-mono text-zinc-500 block mt-1">{compareLabel}</span>
        </div>

        <div className="bg-black/50 border border-fuchsia-400/20 rounded-2xl p-4 relative overflow-hidden print:break-inside-avoid">
          <div className="absolute top-0 inset-x-0 h-0.5 bg-linear-to-r from-fuchsia-400/80 to-transparent" />
          <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-fuchsia-400 inline-flex items-center gap-1">
            <Smartphone size={11} /> Mobile Share
          </span>
          <span className="text-2xl sm:text-3xl font-black text-white block mt-1.5 leading-tight">
            {totalViews > 0 ? `${mobilePct}%` : '--'}
          </span>
          <span className="text-[10px] font-mono text-zinc-500 block mt-1">
            {mobileCount} mobile • {desktopCount} desktop
          </span>
        </div>

        <div className="bg-black/50 border border-white/10 rounded-2xl p-4 relative overflow-hidden print:break-inside-avoid">
          <div className="absolute top-0 inset-x-0 h-0.5 bg-linear-to-r from-cyan-400 via-fuchsia-400 to-emerald-400 opacity-60" />
          <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-zinc-400 inline-flex items-center gap-1">
            <Compass size={11} className="text-fuchsia-400" /> Top Channel
          </span>
          <span className="text-xl sm:text-2xl font-black text-white block mt-1.5 leading-tight truncate">
            {topSource ? topSource.source : '--'}
          </span>
          <span className="text-[10px] font-mono text-zinc-500 block mt-1">
            {topSource ? `${topSource.count} visits (${topSourcePct}%)` : 'Awaiting traffic'}
          </span>
        </div>
      </div>

      {/* MAIN VISUALS */}
      {isLoading ? (
        <div className="rounded-2xl bg-black/40 border border-white/8 flex items-center justify-center py-16">
          <Loader2 className="w-6 h-6 text-cyan-400 animate-spin" />
        </div>
      ) : (
        <>
          <TrafficPulseChart
            title={`Visitor Pulse — ${TIMEFRAME_META[timeframe].label}`}
            subtitle={copy.pulseSubtitle}
            labels={timeline.labels}
            fullLabels={timeline.fullLabels}
            series={pulseSeries}
          />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <ReferrerSourcesCard
              referrers={referrers}
              title="Where Visitors Came From"
              showDirectHint
            />
            <DeviceDonutCard
              mobileCount={mobileCount}
              desktopCount={desktopCount}
              title="Mobile vs. Desktop"
            />
            <PeakHoursCard hourlyCounts={hourlyCounts} title="Busiest Hours (24h)" />
          </div>

          {totalViews === 0 && (
            <div className="rounded-xl bg-cyan-500/5 border border-cyan-400/20 px-4 py-3 flex items-center gap-2.5 text-xs text-zinc-300 print:hidden">
              <Sparkles size={14} className="text-cyan-400 shrink-0" />
              <span>{copy.emptyTip}</span>
            </div>
          )}
        </>
      )}
    </div>
  );
}