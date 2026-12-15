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
  const activeMeta =
    EMAIL_PREVIEW_TEMPLATES.find((t) => t.id === selectedId) || EMAIL_PREVIEW_TEMPLATES[0];
  const activeCategory = activeMeta.category;
  const visibleTemplates = EMAIL_PREVIEW_TEMPLATES.filter((t) => t.category === activeCategory);

  const handleCategoryClick = (cat: EmailPreviewCategory) => {
    const first = EMAIL_PREVIEW_TEMPLATES.find((t) => t.category === cat);
    if (first) onSelect(first.id);
  };

  return (
    <aside className={`xl:col-span-4 xl:sticky xl:top-4 ${DASHBOARD_UI.PANEL_FLUSH} divide-y divide-zinc-800/70`}>
      <div className="px-4 py-3 flex items-center justify-between bg-zinc-950/80">
        <span className={`${DASHBOARD_UI.TEXT.SECTION_TITLE} flex items-center gap-2`}>
          <Mail size={13} className="text-cyan-400" />
          {copy.LIST_TITLE}
        </span>
        <span className={`${DASHBOARD_UI.CONTROL.BADGE} border-zinc-800 text-zinc-400`}>
          {EMAIL_PREVIEW_TEMPLATES.length}
        </span>
      </div>

      {/* Category Filter Pills */}
      <div className="p-3 flex flex-wrap gap-1.5 bg-zinc-950/40">
        {CATEGORY_ORDER.map((cat) => {
          const count = EMAIL_PREVIEW_TEMPLATES.filter((t) => t.category === cat).length;
          const isActive = cat === activeCategory;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => handleCategoryClick(cat)}
              className={`px-2.5 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 border ${
                isActive
                  ? 'bg-cyan-500/15 border-cyan-500/35 text-cyan-300'
                  : 'bg-zinc-900/60 border-zinc-800/80 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'
              }`}
            >
              <span>{copy.CATEGORIES[cat]}</span>
              <span className="font-mono text-[9px] opacity-70">{count}</span>
            </button>
          );
        })}
      </div>

      {/* Filtered Templates (2-4 items max — zero inner scrollbar) */}
      <div className="p-2.5 space-y-1.5">
        {visibleTemplates.map((tpl) => {
          const isSelected = tpl.id === selectedId;
          return (
            <button
              key={tpl.id}
              type="button"
              onClick={() => onSelect(tpl.id)}
              className={`w-full text-left px-3 py-2.5 rounded-xl transition-all cursor-pointer border ${
                isSelected
                  ? 'bg-cyan-500/10 border-cyan-500/40 text-white'
                  : 'bg-zinc-900/30 border-transparent text-zinc-400 hover:bg-zinc-900/80 hover:text-zinc-200'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold truncate">{tpl.label}</span>
                <span
                  className={`text-[9px] font-mono uppercase px-1.5 py-0.5 rounded border shrink-0 ${
                    tpl.audience === 'Admin'
                      ? 'border-fuchsia-500/30 text-fuchsia-300 bg-fuchsia-500/10'
                      : 'border-zinc-800 text-zinc-400 bg-zinc-950'
                  }`}
                >
                  {tpl.audience}
                </span>
              </div>
              <p className="text-[11px] text-zinc-500 line-clamp-2 mt-0.5 leading-snug">
                {tpl.description}
              </p>
            </button>
          );
        })}
      </div>
    </aside>
  );
}