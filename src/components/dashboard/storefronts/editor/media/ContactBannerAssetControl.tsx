/* eslint-disable @next/next/no-img-element */
/* src/components/dashboard/storefronts/editor/media/ContactBannerAssetControl.tsx */
'use client';

import React, { useState } from 'react';
import { Image as ImageIcon, Loader2, Upload, Trash2, LayoutPanelLeft } from 'lucide-react';
import { CORE_TAB_COPY } from '@/config/dashboard/editor/contentCopy';
import EditorAccordion from '../shared/EditorAccordion';

interface ContactBannerAssetControlProps {
  imageSrc: string;
  activeLayout: string;
  isSyncing: boolean;
  isClientPortal: boolean;
  onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onClear: () => void;
  onChangeLayout: (layout: string) => void;
}

export default function ContactBannerAssetControl({
  imageSrc,
  activeLayout,
  isSyncing,
  isClientPortal,
  onUpload,
  onClear,
  onChangeLayout,
}: ContactBannerAssetControlProps) {
  const [isStyleOpen, setIsStyleOpen] = useState(false);
  const copy = CORE_TAB_COPY;
  const activeStyleName =
    copy.CTA_LAYOUTS.find((opt) => opt.id === activeLayout)?.label || copy.CTA_LAYOUTS[0].label;

  return (
    <div className="pt-3 border-t border-zinc-800/60 space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest">
          {copy.CTA_IMG_LABEL}
        </span>
        {isSyncing && (
          <span className="text-[9px] font-mono text-amber-400 flex items-center gap-1">
            <Loader2 size={10} className="animate-spin" /> {copy.SYNCING_LABEL}
          </span>
        )}
      </div>

      <div className="flex items-center gap-2.5">
        <div className="w-12 h-12 rounded-lg overflow-hidden border border-zinc-800 bg-zinc-950 shrink-0 flex items-center justify-center">
          {imageSrc ? (
            <img
              src={imageSrc}
              alt={copy.CTA_IMG_LABEL}
              className="w-full h-full object-cover"
            />
          ) : (
            <ImageIcon size={16} className="text-zinc-700" />
          )}
        </div>

        <label className="flex-1 flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 text-[10px] font-bold uppercase tracking-wider text-zinc-200 cursor-pointer transition-colors">
          <Upload size={11} className="text-amber-400" />
          <span>{imageSrc ? copy.CTA_REPLACE_BTN : copy.CTA_UPLOAD_BTN}</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
            className="hidden"
            disabled={isSyncing}
            onChange={onUpload}
          />
        </label>

        {imageSrc && (
          <button
            type="button"
            disabled={isSyncing}
            onClick={onClear}
            title={copy.CTA_CLEAR_BTN}
            aria-label={copy.CTA_CLEAR_BTN}
            className="p-2 rounded-md bg-rose-500/10 border border-rose-500/25 text-rose-400 hover:bg-rose-500 hover:text-white transition-colors cursor-pointer shrink-0 disabled:opacity-40"
          >
            <Trash2 size={12} />
          </button>
        )}
      </div>

      {imageSrc && !isClientPortal && (
        <EditorAccordion
          title={`${copy.CTA_LAYOUT_LABEL} · ${activeStyleName}`}
          icon={LayoutPanelLeft}
          accentColor="amber"
          hidePercentage={true}
          isOpen={isStyleOpen}
          onToggle={() => setIsStyleOpen((prev) => !prev)}
        >
          <div className="grid grid-cols-2 gap-1.5">
            {copy.CTA_LAYOUTS.map((opt) => {
              const isSelected = activeLayout === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={isSyncing}
                  onClick={() => onChangeLayout(opt.id)}
                  className={`px-2 py-1.5 rounded-md border text-[9px] font-mono font-bold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50 ${
                    isSelected
                      ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </EditorAccordion>
      )}
    </div>
  );
}