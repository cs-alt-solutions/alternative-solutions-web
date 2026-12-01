/* src/components/dashboard/ledger/MonthlyRevenueChart.tsx */
'use client';

import React, { useState, useMemo } from 'react';
import { TrendingUp, Loader2 } from 'lucide-react';
import type { MonthlyRevenuePoint } from '@/app/actions/billing/ledger';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';

type TimeRange = 3 | 6 | 12;

interface MonthlyRevenueChartProps {
  series: MonthlyRevenuePoint[];
  isLoading: boolean;
  selectedMonth?: string | null;
  onSelectMonth?: (monthLabel: string) => void;
}

const fmt = (val: number) =>
  Number.isInteger(val) ? `$${val}` : `$${val.toFixed(2)}`;

function buildSmoothPath(points: { x: number; y: number }[]) {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  return points.reduce((acc, pt, idx) => {
    if (idx === 0) return `M ${pt.x} ${pt.y}`;
    const prev = points[idx - 1];
    const midX = (prev.x + pt.x) / 2;
    return `${acc} C ${midX} ${prev.y}, ${midX} ${pt.y}, ${pt.x} ${pt.y}`;
  }, '');
}

export default function MonthlyRevenueChart({
  series,
  isLoading,
  selectedMonth,
  onSelectMonth,
}: MonthlyRevenueChartProps) {
  const [range, setRange] = useState<TimeRange>(6);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const visibleSeries = useMemo(() => {
    if (series.length <= range) return series;
    return series.slice(series.length - range);
  }, [series, range]);

  const currentPoint = visibleSeries.find((m) => m.isCurrent);
  const mrrTarget = currentPoint?.expected || 0;
  const rangeTotal = visibleSeries.reduce((sum, m) => sum + m.cleared, 0);

  // Clean rounded ceiling so Y-axis ticks stay readable ($0 / $25 / $50, etc.)
  const rawMax = Math.max(
    20,
    mrrTarget,
    ...visibleSeries.map((m) => m.cleared)
  );
  const maxVal = Math.ceil((rawMax * 1.15) / 10) * 10;
  const midVal = Math.round(maxVal / 2);

  const viewW = 1000;
  const viewH = 180;
  const plotTop = 14;
  const plotBottom = 172;
  const plotH = plotBottom - plotTop;

  const coords = visibleSeries.map((pt, idx) => {
    const n = visibleSeries.length;
    const xPct = n > 1 ? ((idx + 0.5) / n) * 100 : 50;
    const x = (xPct / 100) * viewW;
    const y = plotBottom - (pt.cleared / maxVal) * plotH;
    const yPct = (y / viewH) * 100;
    return { pt, idx, x, y, xPct, yPct };
  });

  const linePath = buildSmoothPath(coords);
  const areaPath =
    coords.length > 0
      ? `${linePath} L ${coords[coords.length - 1].x} ${plotBottom} L ${coords[0].x} ${plotBottom} Z`
      : '';

  const targetY = plotBottom - (mrrTarget / maxVal) * plotH;
  const targetYPct = (targetY / viewH) * 100;

  const activePoint =
    hoveredIdx !== null && coords[hoveredIdx]
      ? coords[hoveredIdx]
      : null;

  const ranges: { id: TimeRange; label: string }[] = [
    { id: 3, label: '3M' },
    { id: 6, label: '6M' },
    { id: 12, label: '12M' },
  ];

  return (
    <div className={DASHBOARD_UI.PANEL}>
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-800/70">
        <div className="flex items-center gap-2.5 min-w-0">
          <TrendingUp size={16} className="text-emerald-400 shrink-0" />
          <div className="min-w-0">
            <h3 className={DASHBOARD_UI.TEXT.SECTION_TITLE}>
              Revenue Timeline
            </h3>
            <p className={`${DASHBOARD_UI.TEXT.META} text-zinc-500 mt-0.5`}>
              {fmt(rangeTotal)} cleared over {visibleSeries.length} months
              {mrrTarget > 0 ? ` · ${fmt(mrrTarget)}/mo expected MRR` : ''}
            </p>
          </div>
        </div>

        {/* LEGEND + 3M / 6M / 12M SWITCHER */}
        <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
          <div className="hidden md:flex items-center gap-3.5 text-[10px] font-mono uppercase tracking-wider text-zinc-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-0.5 bg-emerald-400 rounded-full" />
              Cleared
            </span>
            {mrrTarget > 0 && (
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 border-t border-dashed border-cyan-400/70" />
                Target MRR
              </span>
            )}
          </div>

          <div className="flex bg-zinc-950 p-0.5 rounded-lg border border-zinc-800/80">
            {ranges.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  setRange(r.id);
                  setHoveredIdx(null);
                }}
                className={`px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider rounded-md transition-colors cursor-pointer ${
                  range === r.id
                    ? 'bg-emerald-500/15 text-emerald-400'
                    : 'text-zinc-500 hover:text-zinc-200'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* CHART AREA */}
      {isLoading ? (
        <div className="h-48 flex items-center justify-center">
          <Loader2 className="w-5 h-5 text-emerald-400 animate-spin" />
        </div>
      ) : (
        <div className="pt-5">
          <div className="flex items-stretch gap-3">
            {/* Y-AXIS TICKS */}
            <div className="w-10 shrink-0 flex flex-col justify-between text-right text-[10px] font-mono text-zinc-600 py-2 select-none">
              <span>{fmt(maxVal)}</span>
              <span>{fmt(midVal)}</span>
              <span>$0</span>
            </div>

            {/* PLOT + INTERACTIVE OVERLAY */}
            <div className="flex-1 min-w-0">
              <div
                className="relative h-44 w-full"
                onMouseLeave={() => setHoveredIdx(null)}
              >
                {/* SVG GRIDLINES, TARGET LINE, AND SMOOTH AREA */}
                <svg
                  viewBox={`0 0 ${viewW} ${viewH}`}
                  preserveAspectRatio="none"
                  className="absolute inset-0 w-full h-full overflow-visible"
                >
                  <defs>
                    <linearGradient id="ledgerAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#34d399" stopOpacity="0.24" />
                      <stop offset="100%" stopColor="#34d399" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal reference gridlines */}
                  <line x1="0" y1={plotTop} x2={viewW} y2={plotTop} stroke="#27272a" strokeWidth="1" strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
                  <line x1="0" y1={plotTop + plotH / 2} x2={viewW} y2={plotTop + plotH / 2} stroke="#27272a" strokeWidth="1" strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
                  <line x1="0" y1={plotBottom} x2={viewW} y2={plotBottom} stroke="#27272a" strokeWidth="1" vectorEffect="non-scaling-stroke" />

                  {/* Expected MRR Target Line */}
                  {mrrTarget > 0 && (
                    <line
                      x1="0"
                      y1={targetY}
                      x2={viewW}
                      y2={targetY}
                      stroke="#22d3ee"
                      strokeOpacity="0.45"
                      strokeWidth="1.25"
                      strokeDasharray="5 5"
                      vectorEffect="non-scaling-stroke"
                    />
                  )}

                  {/* Area + Line */}
                  {areaPath && <path d={areaPath} fill="url(#ledgerAreaGrad)" />}
                  {linePath && (
                    <path
                      d={linePath}
                      fill="none"
                      stroke="#34d399"
                      strokeWidth="2"
                      vectorEffect="non-scaling-stroke"
                    />
                  )}
                </svg>

                {/* RIGHT-ALIGNED TARGET TAG */}
                {mrrTarget > 0 && (
                  <span
                    style={{ top: `${targetYPct}%` }}
                    className="absolute right-0 -translate-y-full -mt-1 px-1.5 py-0.5 rounded bg-zinc-950/90 border border-cyan-500/25 text-[9px] font-mono text-cyan-400 uppercase tracking-wider pointer-events-none"
                  >
                    MRR {fmt(mrrTarget)}
                  </span>
                )}

                {/* VERTICAL HAIRLINE GUIDE ON HOVER */}
                {activePoint && (
                  <div
                    style={{ left: `${activePoint.xPct}%` }}
                    className="absolute top-2 bottom-1 w-px bg-zinc-700/80 pointer-events-none"
                  />
                )}

                {/* CRISP HTML DATA DOTS (Stay perfectly round at any screen width) */}
                {coords.map(({ pt, idx, xPct, yPct }) => {
                  const isHovered = hoveredIdx === idx;
                  const isSelected = selectedMonth === pt.label;
                  return (
                    <span
                      key={pt.key}
                      style={{ left: `${xPct}%`, top: `${yPct}%` }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full transition-all pointer-events-none ${
                        isHovered || isSelected
                          ? 'w-3 h-3 bg-emerald-400 ring-4 ring-emerald-400/20'
                          : pt.cleared > 0
                            ? 'w-2 h-2 bg-emerald-400 ring-2 ring-zinc-950'
                            : 'w-1.5 h-1.5 bg-zinc-700 ring-2 ring-zinc-950'
                      }`}
                    />
                  );
                })}

                {/* FLOATING HOVER TOOLTIP */}
                {activePoint && (
                  <div
                    style={{
                      left: `${Math.min(84, Math.max(16, activePoint.xPct))}%`,
                    }}
                    className="absolute top-1 -translate-x-1/2 z-20 px-3 py-2 rounded-lg bg-zinc-950/95 border border-zinc-800 shadow-xl pointer-events-none whitespace-nowrap"
                  >
                    <p className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
                      {activePoint.pt.label}
                      {activePoint.pt.isCurrent ? ' · Current' : ''}
                    </p>
                    <p className="text-sm font-mono font-bold text-emerald-400 mt-0.5">
                      {fmt(activePoint.pt.cleared)} cleared
                    </p>
                    <p className="text-[10px] font-mono text-zinc-500 mt-0.5">
                      {activePoint.pt.isCurrent
                        ? `${fmt(activePoint.pt.remaining)} left of ${fmt(activePoint.pt.expected)}`
                        : `${activePoint.pt.invoiceCount} ${activePoint.pt.invoiceCount === 1 ? 'invoice' : 'invoices'}`}
                      {activePoint.pt.atRisk > 0 ? ` · ${fmt(activePoint.pt.atRisk)} at risk` : ''}
                    </p>
                  </div>
                )}

                {/* FULL-HEIGHT INVISIBLE CLICK/HOVER SLICES */}
                <div
                  className="absolute inset-0 grid"
                  style={{ gridTemplateColumns: `repeat(${visibleSeries.length}, minmax(0, 1fr))` }}
                >
                  {coords.map(({ pt, idx }) => (
                    <button
                      key={pt.key}
                      type="button"
                      onMouseEnter={() => setHoveredIdx(idx)}
                      onFocus={() => setHoveredIdx(idx)}
                      onClick={() => onSelectMonth?.(pt.label)}
                      aria-label={`Inspect ${pt.label}: ${fmt(pt.cleared)} cleared`}
                      className="h-full w-full cursor-pointer focus:outline-none"
                    />
                  ))}
                </div>
              </div>

              {/* X-AXIS MONTH LABELS */}
              <div
                className="grid mt-2"
                style={{ gridTemplateColumns: `repeat(${visibleSeries.length}, minmax(0, 1fr))` }}
              >
                {visibleSeries.map((pt, idx) => {
                  const isActive = hoveredIdx === idx || selectedMonth === pt.label;
                  return (
                    <button
                      key={pt.key}
                      type="button"
                      onClick={() => onSelectMonth?.(pt.label)}
                      className={`text-center text-[10px] font-mono uppercase tracking-wider transition-colors cursor-pointer ${
                        pt.isCurrent
                          ? 'text-emerald-400 font-bold'
                          : isActive
                            ? 'text-white font-bold'
                            : 'text-zinc-500 hover:text-zinc-300'
                      }`}
                    >
                      {pt.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}