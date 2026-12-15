/* src/components/dashboard/core/CollapsibleSection.tsx */
'use client';

import React from 'react';
import { ChevronDown, type LucideIcon } from 'lucide-react';
import { DASHBOARD_UI } from './ui';

export type SectionTone = 'cyan' | 'amber' | 'emerald' | 'fuchsia' | 'red' | 'yellow' | 'zinc';

interface CollapsibleSectionProps {
  title: string;
  countLabel: string;
  note?: string;
  icon: LucideIcon;
  tone: SectionTone;
  isCollapsed: boolean;
  onToggle: () => void;
  boxed?: boolean;
  pulseIcon?: boolean;
  topDivider?: boolean;
  children: React.ReactNode;
}

const TONE_MAP: Record<SectionTone, { text: string; box: string; chevron: string }> = {
  cyan: { text: 'text-cyan-400', box: 'bg-cyan-500/5 border-cyan-500/30', chevron: 'text-zinc-500 group-hover:text-cyan-400' },
  amber: { text: 'text-amber-400', box: 'bg-amber-500/5 border-amber-500/30', chevron: 'text-zinc-500 group-hover:text-amber-400' },
  emerald: { text: 'text-emerald-400', box: 'bg-emerald-500/5 border-emerald-500/30', chevron: 'text-zinc-500 group-hover:text-emerald-400' },
  fuchsia: { text: 'text-fuchsia-400', box: 'bg-fuchsia-500/5 border-fuchsia-500/30', chevron: 'text-zinc-500 group-hover:text-fuchsia-300' },
  red: { text: 'text-red-400', box: 'bg-red-500/5 border-red-500/30', chevron: 'text-red-400/70 group-hover:text-red-300' },
  yellow: { text: 'text-yellow-400', box: 'bg-yellow-500/5 border-yellow-500/30', chevron: 'text-yellow-400/70 group-hover:text-yellow-300' },
  zinc: { text: 'text-zinc-400 hover:text-fuchsia-300', box: 'bg-zinc-900/40 border-zinc-800', chevron: 'text-zinc-500 group-hover:text-fuchsia-300' },
};

export default function CollapsibleSection({
  title,
  countLabel,
  note,
  icon: Icon,
  tone,
  isCollapsed,
  onToggle,
  boxed = false,
  pulseIcon = false,
  topDivider = false,
  children,
}: CollapsibleSectionProps) {
  const styles = TONE_MAP[tone];
  const wrapperClass = boxed
    ? `p-3 sm:p-4 rounded-xl border transition-colors ${styles.box}`
    : topDivider
      ? 'pt-4 border-t border-zinc-800/60'
      : '';

  return (
    <div className={wrapperClass}>
      <button
        type="button"
        onClick={onToggle}
        className={`w-full flex items-center justify-between ${DASHBOARD_UI.TEXT.SECTION_TITLE} ${styles.text} mb-3 cursor-pointer group transition-colors`}
      >
        <span className="flex flex-wrap items-center gap-2">
          <Icon size={14} className={pulseIcon ? 'animate-pulse shrink-0' : 'shrink-0'} />
          <span>{title} ({countLabel})</span>
          {note && (
            <span className={`${DASHBOARD_UI.TEXT.META} normal-case tracking-normal text-zinc-500`}>
              — {note}
            </span>
          )}
        </span>
        <ChevronDown
          size={15}
          className={`transition-transform duration-200 shrink-0 ${styles.chevron} ${
            isCollapsed ? '-rotate-90' : ''
          }`}
        />
      </button>
      {!isCollapsed && children}
    </div>
  );
}