/* src/components/portal/core/PortalPageHeader.tsx */
import React from 'react';
import { LucideIcon } from 'lucide-react';

interface PortalPageHeaderProps {
  icon: LucideIcon;
  title: string;
  subtitle: string;
  accent?: 'cyan' | 'emerald' | 'fuchsia' | 'amber';
  rightSlot?: React.ReactNode;
  className?: string;
}

const ACCENT_MAP = {
  cyan: {
    wrap: 'bg-cyan-500/10 border-cyan-500/20',
    icon: 'text-cyan-400',
  },
  emerald: {
    wrap: 'bg-emerald-500/10 border-emerald-500/20',
    icon: 'text-emerald-400',
  },
  fuchsia: {
    wrap: 'bg-fuchsia-500/10 border-fuchsia-500/20',
    icon: 'text-fuchsia-400',
  },
  amber: {
    wrap: 'bg-amber-500/10 border-amber-500/20',
    icon: 'text-amber-400',
  },
} as const;

export default function PortalPageHeader({
  icon: Icon,
  title,
  subtitle,
  accent = 'cyan',
  rightSlot,
  className = 'mb-8',
}: PortalPageHeaderProps) {
  const styles = ACCENT_MAP[accent];

  return (
    <div
      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-6 shrink-0 ${className}`}
    >
      <div className="flex items-center gap-4">
        <div
          className={`w-12 h-12 rounded-full flex items-center justify-center border shrink-0 ${styles.wrap}`}
        >
          <Icon className={`w-5 h-5 ${styles.icon}`} />
        </div>
        <div>
          <h1 className="text-xl font-black text-white uppercase tracking-widest">
            {title}
          </h1>
          <p className="text-xs text-zinc-500 font-mono uppercase tracking-widest mt-1">
            {subtitle}
          </p>
        </div>
      </div>
      {rightSlot && <div className="shrink-0">{rightSlot}</div>}
    </div>
  );
}