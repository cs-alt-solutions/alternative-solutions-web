/* src/components/analytics/charts/TrafficPulseChart.tsx */
'use client';

import React, { useId, useMemo, useRef, useState } from 'react';
import { Activity } from 'lucide-react';

export interface ChartSeries {
  key: string;
  label: string;
  color: string;
  values: number[];
}

interface TrafficPulseChartProps {
  title: string;
  subtitle?: string;
  labels: string[];
  fullLabels: string[];
  series: ChartSeries[];
  height?: number;
}

interface Point {
  x: number;
  y: number;
}

function buildSmoothPath(points: Point[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const dx = (p1.x - p0.x) * 0.42;
    const cp1x = p0.x + dx;
    const cp2x = p1.x - dx;
    d += ` C ${cp1x.toFixed(2)} ${p0.y.toFixed(2)}, ${cp2x.toFixed(2)} ${p1.y.toFixed(2)}, ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`;
  }
  return d;
}

export default function TrafficPulseChart({
  title,
  subtitle,
  labels,
  fullLabels,
  series,
  height = 210,
}: TrafficPulseChartProps) {
  const uid = useId().replace(/:/g, '');
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [hiddenKeys, setHiddenKeys] = useState<Record<string, boolean>>({});

  const visibleSeries = useMemo(
    () => series.filter((s) => !hiddenKeys[s.key]),
    [series, hiddenKeys]
  );

  const count = labels.length;
  const vbWidth = 920;
  const vbHeight = height;
  const padTop = 18;
  const padBottom = 26;
  const padLeft = 14;
  const padRight = 14;
  const plotW = vbWidth - padLeft - padRight;
  const plotH = vbHeight - padTop - padBottom;
  const baselineY = padTop + plotH;

  const maxValue = useMemo(() => {
    let max = 0;
    for (const s of visibleSeries) {
      for (const v of s.values) {
        if (v > max) max = v;
      }
    }
    return Math.max(4, Math.ceil(max * 1.15));
  }, [visibleSeries]);

  const seriesCoords = useMemo(() => {
    return visibleSeries.map((s) => {
      const pts: Point[] = s.values.map((val, idx) => {
        const x = count <= 1 ? padLeft + plotW / 2 : padLeft + (idx / (count - 1)) * plotW;
        const y = baselineY - (val / maxValue) * plotH;
        return { x, y };
      });
      const linePath = buildSmoothPath(pts);
      const areaPath =
        pts.length > 0
          ? `${linePath} L ${pts[pts.length - 1].x.toFixed(2)} ${baselineY.toFixed(2)} L ${pts[0].x.toFixed(2)} ${baselineY.toFixed(2)} Z`
          : '';
      return { ...s, pts, linePath, areaPath };
    });
  }, [visibleSeries, count, plotW, plotH, baselineY, maxValue]);

  const handlePointerMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current || count === 0) return;
    const rect = containerRef.current.getBoundingClientRect();
    const relX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const idx = Math.round(relX * Math.max(0, count - 1));
    setHoveredIdx(idx);
  };

  const toggleSeries = (key: string) => {
    if (series.length <= 1) return;
    setHiddenKeys((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      const remaining = series.filter((s) => !next[s.key]);
      return remaining.length === 0 ? prev : next;
    });
  };

  const activeIdx = hoveredIdx !== null ? hoveredIdx : null;
  const activeX =
    activeIdx !== null && count > 1
      ? padLeft + (activeIdx / (count - 1)) * plotW
      : padLeft + plotW / 2;

  const tickStep = count <= 8 ? 1 : count <= 16 ? 2 : Math.ceil(count / 6);

  return (
    <div className="bg-[#0d1017] border border-white/10 rounded-2xl p-4 sm:p-5 shadow-2xl relative overflow-hidden print:break-inside-avoid">
      <div className="absolute top-0 inset-x-0 h-0.5 bg-linear-to-r from-cyan-400 via-fuchsia-400 to-emerald-400 opacity-80" />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-xs sm:text-sm font-black text-white uppercase tracking-widest flex items-center gap-2">
            <Activity size={16} className="text-cyan-400" />
            {title}
          </h2>
          {subtitle && <p className="text-[11px] text-zinc-400 mt-0.5">{subtitle}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {series.map((s) => {
            const isHidden = !!hiddenKeys[s.key];
            const total = s.values.reduce((sum, n) => sum + n, 0);
            return (
              <button
                key={s.key}
                type="button"
                onClick={() => toggleSeries(s.key)}
                className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-lg border text-[10px] font-mono font-bold uppercase tracking-wider transition-all ${
                  series.length > 1 ? 'cursor-pointer' : 'cursor-default'
                } ${
                  isHidden
                    ? 'bg-black/30 border-white/5 text-zinc-600'
                    : 'bg-black/60 border-white/12 text-zinc-200 hover:border-white/25'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{
                    backgroundColor: isHidden ? '#52525b' : s.color,
                    boxShadow: isHidden ? 'none' : `0 0 8px ${s.color}`,
                  }}
                />
                <span>{s.label}</span>
                <span className="text-white font-black">{total}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div
        ref={containerRef}
        onMouseMove={handlePointerMove}
        onMouseLeave={() => setHoveredIdx(null)}
        className="relative w-full select-none cursor-crosshair"
      >
        <svg
          viewBox={`0 0 ${vbWidth} ${vbHeight}`}
          className="w-full h-44 sm:h-52 overflow-visible"
          preserveAspectRatio="none"
        >
          <defs>
            {seriesCoords.map((s) => (
              <linearGradient
                key={s.key}
                id={`grad-${uid}-${s.key}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor={s.color} stopOpacity="0.34" />
                <stop offset="100%" stopColor={s.color} stopOpacity="0.01" />
              </linearGradient>
            ))}
          </defs>

          {/* Subtle horizontal gridlines */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
            const y = padTop + plotH * ratio;
            return (
              <line
                key={ratio}
                x1={padLeft}
                y1={y}
                x2={vbWidth - padRight}
                y2={y}
                stroke="rgba(255,255,255,0.06)"
                strokeWidth="1"
                strokeDasharray={ratio === 1 ? undefined : '3 5'}
              />
            );
          })}

          {/* Area fills + glowing curves */}
          {seriesCoords.map((s) => (
            <g key={s.key}>
              <path d={s.areaPath} fill={`url(#grad-${uid}-${s.key})`} />
              <path
                d={s.linePath}
                fill="none"
                stroke={s.color}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ filter: `drop-shadow(0 0 6px ${s.color}66)` }}
              />
            </g>
          ))}

          {/* Interactive scrub crosshair & highlight dots */}
          {activeIdx !== null && (
            <g>
              <line
                x1={activeX}
                y1={padTop}
                x2={activeX}
                y2={baselineY}
                stroke="rgba(255,255,255,0.28)"
                strokeWidth="1"
                strokeDasharray="4 4"
              />
              {seriesCoords.map((s) => {
                const pt = s.pts[activeIdx];
                if (!pt) return null;
                return (
                  <g key={s.key}>
                    <circle cx={pt.x} cy={pt.y} r="7" fill={s.color} opacity="0.22" />
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="3.8"
                      fill="#0d1017"
                      stroke={s.color}
                      strokeWidth="2.5"
                    />
                  </g>
                );
              })}
            </g>
          )}
        </svg>

        {/* Floating scrub HUD tooltip */}
        {activeIdx !== null && (
          <div
            className="pointer-events-none absolute top-2 z-20 bg-[#090b10]/95 border border-white/15 rounded-xl px-3 py-2 shadow-2xl backdrop-blur-md min-w-36"
            style={{
              left:
                count > 1 && activeIdx / (count - 1) > 0.68
                  ? undefined
                  : `${Math.min(72, Math.max(2, (activeIdx / Math.max(1, count - 1)) * 100))}%`,
              right:
                count > 1 && activeIdx / (count - 1) > 0.68
                  ? `${Math.max(2, (1 - activeIdx / Math.max(1, count - 1)) * 100)}%`
                  : undefined,
            }}
          >
            <div className="text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-wider mb-1.5 border-b border-white/10 pb-1">
              {fullLabels[activeIdx] || labels[activeIdx]}
            </div>
            <div className="space-y-1">
              {visibleSeries.map((s) => (
                <div key={s.key} className="flex items-center justify-between gap-4 text-[11px]">
                  <span className="flex items-center gap-1.5 text-zinc-300">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: s.color }}
                    />
                    {s.label}
                  </span>
                  <span className="font-mono font-black text-white">
                    {s.values[activeIdx] ?? 0}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* X-Axis Labels */}
        <div className="flex items-center justify-between px-1 mt-1 text-[10px] font-mono text-zinc-500">
          {labels.map((lbl, idx) => {
            const show = idx === 0 || idx === count - 1 || idx % tickStep === 0;
            return (
              <span
                key={`${lbl}-${idx}`}
                className={show ? 'opacity-100' : 'hidden sm:inline opacity-0'}
              >
                {show ? lbl : ''}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}