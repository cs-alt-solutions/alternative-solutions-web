/* src/components/dashboard/storefronts/editor/capabilities/category/CategoryFocusHeader.tsx */
'use client';

import React from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Trash2 } from 'lucide-react';
import { EDITOR_WORKSPACE_COPY } from '@/config/dashboard/editor';

export type FocusTab = 'pitch' | 'highlights' | 'inquiry' | 'photos' | 'cards';

export interface FocusTabItem {
  id: FocusTab;
  label: string;
  icon: React.ElementType;
  count?: number;
}

interface CategoryFocusHeaderProps {
  title: string;
  displayNumber: number;
  totalPackages: number;
  backLabel: string;
  tabs: FocusTabItem[];
  activeTab: FocusTab;
  isClientPortal?: boolean;
  onSelectTab: (tab: FocusTab) => void;
  onBack: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  onRemove: () => void;
}

export default function CategoryFocusHeader({
  title,
  displayNumber,
  totalPackages,
  backLabel,
  tabs,
  activeTab,
  isClientPortal = false,
  onSelectTab,
  onBack,
  onPrev,
  onNext,
  onRemove,
}: CategoryFocusHeaderProps) {
  const copy = EDITOR_WORKSPACE_COPY.SERVICES_TAB.FOCUS_EDITOR;
  const indexLabel = displayNumber < 10 ? `0${displayNumber}` : `${displayNumber}`;
  const gridCols =
    tabs.length === 2 ? 'grid-cols-2' : tabs.length === 3 ? 'grid-cols-3' : 'grid-cols-4';

  return (
    <div className="sticky top-0 z-20 bg-zinc-950/95 backdrop-blur-md border-b border-zinc-800/90 p-3 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-[10px] font-bold uppercase tracking-wider text-zinc-300 hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3 h-3" />
          <span>
            {copy.ALL_PREFIX} {backLabel}
          </span>
        </button>

        <div className="flex items-center gap-1">
          {totalPackages > 1 && (
            <div className="flex items-center bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden">
              <button
                type="button"
                onClick={onPrev}
                disabled={!onPrev}
                className="p-1 text-zinc-400 hover:text-white hover:bg-zinc-800 disabled:opacity-25 cursor-pointer"
                title={copy.PREV_TITLE}
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="px-1.5 text-[9px] font-mono text-zinc-400">
                {displayNumber}/{totalPackages}
              </span>
              <button
                type="button"
                onClick={onNext}
                disabled={!onNext}
                className="p-1 text-zinc-400 hover:text-white hover:bg-zinc-800 disabled:opacity-25 cursor-pointer"
                title={copy.NEXT_TITLE}
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {!isClientPortal && (
            <button
              type="button"
              onClick={onRemove}
              className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
              title={copy.DELETE_TITLE}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 min-w-0">
        <span className="px-2 py-0.5 rounded-md bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 font-mono text-[10px] font-bold shrink-0">
          {indexLabel}
        </span>
        <h3 className="text-sm font-black text-white truncate">
          {title?.trim() || copy.UNTITLED}
        </h3>
      </div>

      <div className={`grid gap-1 p-1 rounded-lg bg-black/60 border border-zinc-800/80 ${gridCols}`}>
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              className={`flex flex-col items-center justify-center gap-1 py-1.5 px-1 rounded-md text-[9px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                isActive
                  ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 shadow-sm'
                  : 'text-zinc-500 hover:text-zinc-300 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-1">
                <Icon className="w-3 h-3 shrink-0" />
                {typeof tab.count === 'number' && tab.count > 0 && (
                  <span className="font-mono text-[9px] opacity-80">{tab.count}</span>
                )}
              </div>
              <span className="truncate max-w-full">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
