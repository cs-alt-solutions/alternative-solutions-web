/* src/components/dashboard/storefronts/editor/shared/EditorFieldLabel.tsx */
'use client';

import React from 'react';
import { HelpCircle } from 'lucide-react';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';

interface EditorFieldLabelProps {
  label: string;
  tooltip?: string;
  accentText?: string;
  alignRight?: boolean;
}

export default function EditorFieldLabel({
  label,
  tooltip,
  accentText = 'text-cyan-400',
  alignRight = false,
}: EditorFieldLabelProps) {
  return (
    <div className="flex items-center gap-1.5 relative group w-full mb-1">
      <label className={`${DASHBOARD_UI.EDITOR.LABEL} truncate`}>{label}</label>
      {tooltip && (
        <>
          <HelpCircle
            size={11}
            className="text-zinc-600 hover:text-white cursor-help transition-colors shrink-0"
          />
          <div
            className={`absolute top-full mt-1.5 ${
              alignRight ? 'right-0' : 'left-0'
            } w-48 p-2 bg-zinc-900 border border-zinc-700 rounded-lg shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 pointer-events-none`}
          >
            <p className={`text-[10px] ${accentText} normal-case tracking-normal font-medium leading-relaxed`}>
              {tooltip}
            </p>
          </div>
        </>
      )}
    </div>
  );
}