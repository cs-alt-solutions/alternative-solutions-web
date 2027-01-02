/* src/components/analytics/charts/TelemetryWidgets.tsx */
'use client';

import React, { useId, useState } from 'react';
import { Clock, Compass, Globe, Info, Monitor, Smartphone, Sparkles } from 'lucide-react';

/* 1. MINI SPARKLINE (Used on Client Storefront Cards) */
interface MiniSparklineProps {
  values: number[];
  color?: string;
}

export function MiniSparkline({ values, color = '#22d3ee' }: MiniSparklineProps) {
  const uid = useId().replace(/:/g, '');
  const data = values.length >= 2 ? values : [0, 0];
  const width = 92;
  const height = 28;
  const max = Math.max(1, ...data);
  const hasTraffic = data.some((v) => v > 0);

  const coords = data.map((val, i) => ({
    x: (i / (data.length - 1)) * width,
    y: hasTraffic ? height - 3 - (val / max) * (height - 7) : height - 4,
  }));

  let linePath = `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[i];
    const p1 = coords[i + 1];
    const dx = (p1.x - p0.x) * 0.4;
    linePath += ` C ${(p0.x + dx).toFixed(1)} ${p0.y.toFixed(1)}, ${(p1.x - dx).toFixed(1)} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }

  const areaPath = `${linePath} L ${width} ${height} L 0 ${height} Z`;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-24 h-7 overflow-visible shrink-0">
      <defs>
        <linearGradient id={`spark-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={hasTraffic ? color : '#52525b'} stopOpacity="0.32" />
          <stop offset="100%" stopColor={hasTraffic ? color : '#52525b'} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#spark-${uid})`} />
      <path
        d={linePath}
        fill="none"
        stroke={hasTraffic ? color : '#3f3f46'}
        strokeWidth="1.8"
        strokeLinecap="round"
        style={hasTraffic ? { filter: `drop-shadow(0 0 4px ${color}80)` } : undefined}
      />
    </svg>
  );
}

/* 2. DEVICE SPLIT DONUT RING */
interface DeviceDonutCardProps {
  mobileCount: number;
  desktopCount: number;
  title?: string;
}

export function DeviceDonutCard({
  mobileCount,
  desktopCount,
  title = 'Device Split',
}: DeviceDonutCardProps) {
  const total = mobileCount + desktopCount;
  const mobilePct = total > 0 ? Math.round((mobileCount / total) * 100) : 0;
  const desktopPct = total > 0 ? 100 - mobilePct : 0;
  const dominantLabel = mobilePct >= desktopPct ? 'Mobile' : 'Desktop';
  const dominantPct = mobilePct >= desktopPct ? mobilePct : desktopPct;

  return (
    <div className="rounded-xl bg-black/50 border border-white/8 p-4 print:break-inside-avoid">
      <div className="flex items-center justify-between mb-3">
        <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-cyan-400 flex items-center gap-1.5">
          <Smartphone size={13} />
          {title}
        </span>
        <span className="text-[10px] font-mono text-zinc-500">{total} hits</span>
      </div>

      <div className="flex items-center gap-5">
        <div className="relative w-20 h-20 shrink-0">
          <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90 overflow-visible">
            <circle
              cx="18"
              cy="18"
              r="15.9155"
              fill="transparent"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="3.6"
            />
            {total > 0 && (
              <>
                <circle
                  cx="18"
                  cy="18"
                  r="15.9155"
                  fill="transparent"
                  stroke="#22d3ee"
                  strokeWidth="3.6"
                  strokeDasharray={`${mobilePct} ${100 - mobilePct}`}
                  strokeLinecap="butt"
                  className="drop-shadow-[0_0_6px_rgba(34,211,238,0.45)]"
                />
                <circle
                  cx="18"
                  cy="18"
                  r="15.9155"
                  fill="transparent"
                  stroke="#e879f9"
                  strokeWidth="3.6"
                  strokeDasharray={`${desktopPct} ${100 - desktopPct}`}
                  strokeDashoffset={-mobilePct}
                  strokeLinecap="butt"
                  className="drop-shadow-[0_0_6px_rgba(232,121,249,0.4)]"
                />
              </>
            )}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-sm font-black text-white leading-none">
              {total > 0 ? `${dominantPct}%` : '--'}
            </span>
            <span className="text-[8px] font-mono text-zinc-400 uppercase mt-0.5">
              {total > 0 ? dominantLabel : 'No Data'}
            </span>
          </div>
        </div>

        <div className="flex-1 space-y-2.5 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs text-zinc-200">
              <Smartphone size={12} className="text-cyan-400" />
              Mobile
            </span>
            <span className="text-xs font-mono font-bold text-white">
              {mobilePct}% <span className="text-zinc-500 font-normal">({mobileCount})</span>
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs text-zinc-200">
              <Monitor size={12} className="text-fuchsia-400" />
              Desktop
            </span>
            <span className="text-xs font-mono font-bold text-white">
              {desktopPct}% <span className="text-zinc-500 font-normal">({desktopCount})</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* 3. 24-HOUR PEAK ACTIVITY HEATMAP */
interface PeakHoursCardProps {
  hourlyCounts: number[];
  title?: string;
}

function formatHour(hour: number): string {
  if (hour === 0) return '12 AM';
  if (hour < 12) return `${hour} AM`;
  if (hour === 12) return '12 PM';
  return `${hour - 12} PM`;
}

export function PeakHoursCard({
  hourlyCounts,
  title = 'Peak Activity Hours',
}: PeakHoursCardProps) {
  const [hoveredHour, setHoveredHour] = useState<number | null>(null);
  const maxVal = Math.max(1, ...hourlyCounts);
  const total = hourlyCounts.reduce((s, n) => s + n, 0);

  let peakHour = 0;
  let peakVal = 0;
  hourlyCounts.forEach((val, hr) => {
    if (val > peakVal) {
      peakVal = val;
      peakHour = hr;
    }
  });

  const activeHour = hoveredHour !== null ? hoveredHour : peakHour;
  const activeCount = hourlyCounts[activeHour] ?? 0;

  return (
    <div className="rounded-xl bg-black/50 border border-white/8 p-4 print:break-inside-avoid">
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-emerald-400 flex items-center gap-1.5">
          <Clock size={13} />
          {title}
        </span>
        <span className="text-[10px] font-mono text-zinc-300">
          {total > 0 ? (
            <>
              {hoveredHour !== null ? formatHour(activeHour) : `Peak: ${formatHour(peakHour)}`}{' '}
              <span className="text-emerald-400 font-bold">({activeCount})</span>
            </>
          ) : (
            <span className="text-zinc-500">Awaiting traffic</span>
          )}
        </span>
      </div>

      <div className="grid grid-cols-24 gap-1 items-end h-14 pt-1">
        {hourlyCounts.map((count, hr) => {
          const pct = count > 0 ? Math.max(14, Math.round((count / maxVal) * 100)) : 8;
          const isPeak = total > 0 && hr === peakHour;
          const isHovered = hoveredHour === hr;

          return (
            <div
              key={hr}
              onMouseEnter={() => setHoveredHour(hr)}
              onMouseLeave={() => setHoveredHour(null)}
              title={`${formatHour(hr)}: ${count} views`}
              className="h-full flex items-end cursor-pointer"
            >
              <div
                style={{ height: `${pct}%` }}
                className={`w-full rounded-t-xs transition-all duration-200 ${
                  count === 0
                    ? 'bg-white/8'
                    : isHovered || isPeak
                      ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.65)]'
                      : 'bg-cyan-400/55 hover:bg-cyan-300'
                }`}
              />
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between text-[9px] font-mono text-zinc-500 mt-1.5">
        <span>12a</span>
        <span>6a</span>
        <span>12p</span>
        <span>6p</span>
        <span>11p</span>
      </div>
    </div>
  );
}

/* 4. TRAFFIC SOURCES CARD (Segmented Bar + Direct Explainer) */
const SOURCE_COLORS = ['#22d3ee', '#e879f9', '#34d399', '#fbbf24', '#a78bfa', '#fb7185'];

interface ReferrerSourcesCardProps {
  referrers: { source: string; count: number }[];
  title?: string;
  showDirectHint?: boolean;
}

export function ReferrerSourcesCard({
  referrers,
  title = 'Traffic Sources',
  showDirectHint = true,
}: ReferrerSourcesCardProps) {
  const total = referrers.reduce((sum, r) => sum + r.count, 0);

  return (
    <div className="rounded-xl bg-black/50 border border-white/8 p-4 print:break-inside-avoid">
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-fuchsia-400 flex items-center gap-1.5">
          <Compass size={13} />
          {title}
        </span>
        <span className="text-[10px] font-mono text-zinc-500">{referrers.length} channels</span>
      </div>

      {referrers.length === 0 ? (
        <div className="py-5 text-center">
          <Sparkles size={18} className="text-zinc-600 mx-auto mb-1.5" />
          <p className="text-[11px] text-zinc-500">No source traffic logged in this timeframe.</p>
        </div>
      ) : (
        <>
          {/* Segmented distribution bar */}
          <div className="h-2 w-full rounded-full bg-white/5 overflow-hidden flex gap-0.5 mb-3.5">
            {referrers.map((ref, idx) => {
              const pct = total > 0 ? Math.max(4, (ref.count / total) * 100) : 0;
              return (
                <div
                  key={ref.source}
                  style={{
                    width: `${pct}%`,
                    backgroundColor: SOURCE_COLORS[idx % SOURCE_COLORS.length],
                  }}
                  title={`${ref.source}: ${ref.count}`}
                  className="h-full first:rounded-l-full last:rounded-r-full transition-all duration-500"
                />
              );
            })}
          </div>

          <div className="space-y-2">
            {referrers.map((ref, idx) => {
              const pct = total > 0 ? Math.round((ref.count / total) * 100) : 0;
              const dotColor = SOURCE_COLORS[idx % SOURCE_COLORS.length];
              return (
                <div key={ref.source} className="flex items-center justify-between gap-3 text-xs">
                  <span className="flex items-center gap-2 text-zinc-200 truncate">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: dotColor }}
                    />
                    <Globe size={11} className="text-zinc-500 shrink-0" />
                    <span className="truncate">{ref.source}</span>
                  </span>
                  <span className="font-mono text-[11px] shrink-0">
                    <span className="text-white font-bold">{ref.count}</span>
                    <span className="text-zinc-500 ml-1.5">{pct}%</span>
                  </span>
                </div>
              );
            })}
          </div>
        </>
      )}

      {showDirectHint && (
        <div className="mt-3.5 pt-3 border-t border-white/8 flex items-start gap-2 text-[10px] text-zinc-500 leading-relaxed">
          <Info size={12} className="text-cyan-400 shrink-0 mt-0.5" />
          <span>
            <strong className="text-zinc-300">Direct</strong> = typed URL, bookmark, QR scan, or links opened from texts/DMs.
          </span>
        </div>
      )}
    </div>
  );
}