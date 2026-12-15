/* src/components/dashboard/storefronts/editor/capabilities/category/DepartmentModePicker.tsx */
'use client';

import React from 'react';
import { LayoutGrid } from 'lucide-react';
import { EDITOR_WORKSPACE_COPY } from '@/config/dashboard/editor';

export type DepartmentDisplayMode = 'spotlight' | 'catalog' | 'gallery';

interface DepartmentModePickerProps {
  value?: DepartmentDisplayMode;
  onChange: (mode: DepartmentDisplayMode) => void;
}

export default function DepartmentModePicker({ value, onChange }: DepartmentModePickerProps) {
  const copy = EDITOR_WORKSPACE_COPY.SERVICES_TAB.DISPLAY_MODES;
  const activeMode: DepartmentDisplayMode =
    value === 'catalog' || value === 'gallery' ? value : 'spotlight';
  const activeMeta = copy.OPTIONS.find((o) => o.id === activeMode) || copy.OPTIONS[0];

  return (
    <div className="p-2.5 rounded-lg bg-zinc-900/60 border border-zinc-800/90 space-y-2">
      <span className="text-[9px] font-black uppercase tracking-widest text-zinc-400 flex items-center gap-1.5">
        <LayoutGrid size={11} className="text-cyan-400" />
        {copy.LABEL}
      </span>

      <div className="grid grid-cols-3 gap-1 p-1 bg-zinc-950 border border-zinc-800 rounded-lg">
        {copy.OPTIONS.map((opt) => {
          const isSelected = activeMode === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChange(opt.id)}
              className={`py-1.5 px-1.5 rounded-md text-[9px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                isSelected
                  ? 'bg-cyan-500 text-zinc-950 shadow-sm'
                  : 'text-zinc-500 hover:text-zinc-200'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      <p className="text-[10px] text-zinc-500 leading-relaxed">{activeMeta.hint}</p>
    </div>
  );
}