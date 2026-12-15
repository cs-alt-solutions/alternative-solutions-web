/* src/components/dashboard/broadcast/EmailTemplateList.tsx */
'use client';

import React from 'react';
import { Mail } from 'lucide-react';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';
import {
  BROADCAST_PAGE_COPY,
  EMAIL_PREVIEW_TEMPLATES,
  EmailPreviewCategory,
  EmailPreviewId,
} from '@/config/dashboard/broadcast';

const CATEGORY_ORDER: EmailPreviewCategory[] = [
  'intake',
  'access',
  'review',
  'cash_pass',
  'follow_up',
];

interface EmailTemplateListProps {
  selectedId: EmailPreviewId;
  onSelect: (id: EmailPreviewId) => void;
}

export default function EmailTemplateList({ selectedId, onSelect }: EmailTemplateListProps) {
  const copy = BROADCAST_PAGE_COPY.STUDIO;

  return (
    <aside className={`xl:col-span-4 ${DASHBOARD_UI.PANEL_FLUSH}`}>
      <div className="px-5 py-4 border-b border-zinc-800/70 flex items-center justify-between">
        <span className={`${DASHBOARD_UI.TEXT.SECTION_TITLE} flex items-center gap-2`}>
          <Mail size={14} className="text-cyan-400" />
          {copy.LIST_TITLE}
        </span>
        <span className={`${DASHBOARD_UI.CONTROL.BADGE} border-zinc-800 text-zinc-400`}>
          {EMAIL_PREVIEW_TEMPLATES.length}
        </span>
      </div>

      <div className="max-h-190 overflow-y-auto custom-scrollbar divide-y divide-zinc-800/60">
        {CATEGORY_ORDER.map((cat) => {
          const group = EMAIL_PREVIEW_TEMPLATES.filter((t) => t.category === cat);
          return (
            <div key={cat} className="p-3 space-y-1">
              <p className={`${DASHBOARD_UI.TEXT.EYEBROW} px-2 pt-1 pb-1.5 text-zinc-500`}>
                {copy.CATEGORIES[cat]}
              </p>
              {group.map((tpl) => {
                const isSelected = tpl.id === selectedId;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => onSelect(tpl.id)}
                    className={`w-full text-left px-3 py-2.5 rounded-xl transition-all cursor-pointer border ${
                      isSelected
                        ? 'bg-cyan-500/10 border-cyan-500/35 text-white'
                        : 'bg-transparent border-transparent text-zinc-400 hover:bg-zinc-900/70 hover:text-zinc-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold truncate">{tpl.label}</span>
                      <span
                        className={`text-[9px] font-mono uppercase px-1.5 py-0.5 rounded border shrink-0 ${
                          tpl.audience === 'Admin'
                            ? 'border-fuchsia-500/30 text-fuchsia-300 bg-fuchsia-500/10'
                            : 'border-zinc-800 text-zinc-400 bg-zinc-900'
                        }`}
                      >
                        {tpl.audience}
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-500 line-clamp-1 mt-0.5">
                      {tpl.description}
                    </p>
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>
    </aside>
  );
}