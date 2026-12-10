/* src/components/portal/core/PortalLoader.tsx */
import React from 'react';
import { Loader2 } from 'lucide-react';

interface PortalLoaderProps {
  label?: string;
  accent?: 'cyan' | 'emerald' | 'amber' | 'fuchsia';
}

const ACCENT_TEXT = {
  cyan: 'text-cyan-500',
  emerald: 'text-emerald-500',
  amber: 'text-amber-500',
  fuchsia: 'text-fuchsia-500',
} as const;

export default function PortalLoader({
  label = 'Loading Workspace...',
  accent = 'cyan',
}: PortalLoaderProps) {
  const color = ACCENT_TEXT[accent];

  return (
    <div className="h-full min-h-[55vh] flex flex-col items-center justify-center animate-in fade-in duration-300">
      <Loader2 className={`w-8 h-8 ${color} animate-spin mb-4`} />
      <span className={`text-xs font-mono ${color} uppercase tracking-widest animate-pulse`}>
        {label}
      </span>
    </div>
  );
}