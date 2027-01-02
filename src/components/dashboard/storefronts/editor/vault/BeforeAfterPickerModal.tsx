/* eslint-disable @next/next/no-img-element */
/* src/components/dashboard/storefronts/editor/vault/BeforeAfterPickerModal.tsx */
'use client';

import React, { useState, useMemo } from 'react';
import {
  X,
  Columns2,
  Upload,
  Loader2,
  Sparkles,
  Check,
  Trash2,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import { VAULT_COPY } from '@/config/dashboard/vault';
import { SaveBeforeAfterPayload } from './useVaultActions';

const INITIAL_UNGROUPED_LIMIT = 12;

interface BeforeAfterPickerModalProps {
  targetItem: any;
  folderImages: any[];
  serviceName: string;
  hasOtherServiceSpotlight: boolean;
  onUploadBefore: (file: File) => Promise<{ url?: string; error?: string }>;
  onSave: (payload: SaveBeforeAfterPayload) => void;
  onClose: () => void;
}

export default function BeforeAfterPickerModal({
  targetItem,
  folderImages,
  serviceName,
  hasOtherServiceSpotlight,
  onUploadBefore,
  onSave,
  onClose,
}: BeforeAfterPickerModalProps) {
  const copy = VAULT_COPY.BEFORE_AFTER;

  const [targetRole, setTargetRole] = useState<'after' | 'before'>('after');
  const [companionUrl, setCompanionUrl] = useState<string>(targetItem.beforeImageUrl || '');
  const [beforeLabel, setBeforeLabel] = useState<string>(targetItem.beforeLabel || copy.BEFORE_PLACEHOLDER);
  const [afterLabel, setAfterLabel] = useState<string>(targetItem.afterLabel || copy.AFTER_PLACEHOLDER);
  const [isSpotlight, setIsSpotlight] = useState<boolean>(Boolean(targetItem.isSpotlight));
  const [previewSplit, setPreviewSplit] = useState<number>(50);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [showOtherFolder, setShowOtherFolder] = useState<boolean>(false);
  const [visibleLimit, setVisibleLimit] = useState<number>(INITIAL_UNGROUPED_LIMIT);

  const beforeUrl = targetRole === 'after' ? companionUrl : targetItem.imageUrl;
  const afterUrl = targetRole === 'after' ? targetItem.imageUrl : companionUrl;
  const isPairComplete = Boolean(beforeUrl?.trim() && afterUrl?.trim());
  const targetColKey = (targetItem.collection || '').trim().toLowerCase();

  const { primaryCandidates, otherFolderCandidates } = useMemo(() => {
    const others = folderImages.filter(
      (img) => img.id !== targetItem.id && img.imageUrl?.trim() && img.imageUrl !== targetItem.imageUrl
    );
    if (!targetColKey) {
      return { primaryCandidates: others, otherFolderCandidates: [] as any[] };
    }
    return {
      primaryCandidates: others.filter((img) => (img.collection || '').trim().toLowerCase() === targetColKey),
      otherFolderCandidates: others.filter((img) => (img.collection || '').trim().toLowerCase() !== targetColKey),
    };
  }, [folderImages, targetItem.id, targetItem.imageUrl, targetColKey]);

  const displayedPrimary = targetColKey
    ? primaryCandidates
    : primaryCandidates.slice(0, visibleLimit);

  const handleDirectUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setIsUploading(true);
    const result = await onUploadBefore(file);
    setIsUploading(false);
    e.target.value = '';
    if (result.error) {
      setUploadError(result.error);
      return;
    }
    if (result.url) {
      setCompanionUrl(result.url);
    }
  };

  const handleUnpair = () => {
    onSave({
      targetId: targetItem.id,
      beforeImageUrl: '',
      afterImageUrl: targetItem.imageUrl,
      beforeLabel: '',
      afterLabel: '',
      isSpotlight: false,
    });
    onClose();
  };

  const handleConfirm = () => {
    if (!isPairComplete) return;
    onSave({
      targetId: targetItem.id,
      beforeImageUrl: beforeUrl.trim(),
      afterImageUrl: afterUrl.trim(),
      beforeLabel: beforeLabel.trim() || copy.BEFORE_PLACEHOLDER,
      afterLabel: afterLabel.trim() || copy.AFTER_PLACEHOLDER,
      isSpotlight,
    });
    onClose();
  };

  const renderCandidateGrid = (items: any[]) => (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
      {items.map((item) => {
        const isSelected = companionUrl === item.imageUrl;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => setCompanionUrl(item.imageUrl)}
            className={`relative aspect-16/10 rounded-lg overflow-hidden border-2 bg-zinc-900 transition-colors cursor-pointer ${
              isSelected
                ? 'border-emerald-400 ring-2 ring-emerald-500/30'
                : 'border-zinc-800 hover:border-zinc-500'
            }`}
            title={item.title || item.collection || VAULT_COPY.FOLDER_VIEW.PORTFOLIO_ALT}
          >
            <img
              src={item.imageUrl}
              alt={item.title || VAULT_COPY.FOLDER_VIEW.PORTFOLIO_ALT}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover"
            />
            {isSelected && (
              <div className="absolute inset-0 bg-emerald-500/20 flex items-center justify-center">
                <span className="w-6 h-6 rounded-full bg-emerald-400 text-zinc-950 flex items-center justify-center shadow-lg">
                  <Check size={14} strokeWidth={3} />
                </span>
              </div>
            )}
          </button>
        );
      })}
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-100 flex items-center justify-center bg-black/80 p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[92vh] bg-zinc-950 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-zinc-800 bg-zinc-900/60 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 shrink-0">
              <Columns2 size={16} />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-black text-white uppercase tracking-widest truncate">
                {copy.MODAL_TITLE}
              </h3>
              <p className="text-[11px] text-zinc-400 truncate">{copy.MODAL_SUBTITLE}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white cursor-pointer shrink-0"
          >
            <X size={16} />
          </button>
        </div>

        {/* 2-Column Body */}
        <div className="p-5 overflow-y-auto flex-1 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* LEFT COLUMN */}
          <div className="lg:col-span-7 space-y-4">
            {/* Single Clean Role Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-400">
                  {copy.STARTING_ROLE_LABEL}
                </span>
                <div className="inline-flex p-0.5 rounded-lg bg-zinc-900 border border-zinc-800">
                  <button
                    type="button"
                    onClick={() => setTargetRole('before')}
                    className={`px-3 py-1 rounded-md text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer ${
                      targetRole === 'before'
                        ? 'bg-cyan-500 text-zinc-950'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {copy.ROLE_BEFORE}
                  </button>
                  <button
                    type="button"
                    onClick={() => setTargetRole('after')}
                    className={`px-3 py-1 rounded-md text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer ${
                      targetRole === 'after'
                        ? 'bg-emerald-500 text-zinc-950'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {copy.ROLE_AFTER}
                  </button>
                </div>
              </div>

              {isPairComplete && (
                <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-500">
                  {copy.PREVIEW_HINT}
                </span>
              )}
            </div>

            {/* Always-Visible Stage */}
            <div className="relative aspect-16/10 w-full rounded-xl overflow-hidden border border-zinc-800 bg-black select-none">
              {isPairComplete ? (
                <>
                  <img
                    src={afterUrl}
                    alt={afterLabel}
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{ clipPath: `inset(0 ${100 - previewSplit}% 0 0)` }}
                  >
                    <img
                      src={beforeUrl}
                      alt={beforeLabel}
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="absolute bottom-2.5 left-2.5 px-2.5 py-0.5 rounded bg-black/80 border border-white/15 text-[10px] font-mono font-bold uppercase tracking-wider text-white pointer-events-none">
                    {beforeLabel || copy.BEFORE_PLACEHOLDER}
                  </span>
                  <span className="absolute bottom-2.5 right-2.5 px-2.5 py-0.5 rounded bg-emerald-400 text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-950 pointer-events-none">
                    {afterLabel || copy.AFTER_PLACEHOLDER}
                  </span>
                  <div
                    className="absolute inset-y-0 w-0.5 bg-white/90 pointer-events-none"
                    style={{ left: `${previewSplit}%` }}
                  />
                  <input
                    type="range"
                    min={5}
                    max={95}
                    value={previewSplit}
                    onChange={(e) => setPreviewSplit(Number(e.target.value))}
                    aria-label={copy.PREVIEW_HEADING}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
                  />
                </>
              ) : (
                <div className="grid grid-cols-2 w-full h-full divide-x divide-zinc-800">
                  <div className="relative bg-zinc-950 flex items-center justify-center p-4 text-center">
                    {beforeUrl ? (
                      <img src={beforeUrl} alt={beforeLabel} className="absolute inset-0 w-full h-full object-cover" />
                    ) : (
                      <span className="text-xs font-mono text-zinc-500 max-w-44">
                        {copy.EMPTY_SLOT_BEFORE}
                      </span>
                    )}
                    <span className="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded bg-black/80 border border-white/15 text-[10px] font-mono font-bold uppercase tracking-wider text-white">
                      {beforeLabel || copy.BEFORE_PLACEHOLDER}
                    </span>
                  </div>

                  <div className="relative bg-zinc-950 flex items-center justify-center p-4 text-center">
                    {afterUrl ? (
                      <img src={afterUrl} alt={afterLabel} className="absolute inset-0 w-full h-full object-cover" />
                    ) : (
                      <span className="text-xs font-mono text-zinc-500 max-w-44">
                        {copy.EMPTY_SLOT_AFTER}
                      </span>
                    )}
                    <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded bg-emerald-400 text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-950">
                      {afterLabel || copy.AFTER_PLACEHOLDER}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Compact Labels & Presets */}
            <div className="p-3.5 rounded-xl bg-zinc-900/50 border border-zinc-800 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-zinc-400">
                  {copy.LABELS_HEADING}
                </span>
                <div className="flex flex-wrap gap-1">
                  {copy.PRESETS.map((preset) => {
                    const isActive =
                      beforeLabel.toLowerCase() === preset.before.toLowerCase() &&
                      afterLabel.toLowerCase() === preset.after.toLowerCase();
                    return (
                      <button
                        key={`${preset.before}-${preset.after}`}
                        type="button"
                        onClick={() => {
                          setBeforeLabel(preset.before);
                          setAfterLabel(preset.after);
                        }}
                        className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wider border transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                            : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-white'
                        }`}
                      >
                        {preset.before} / {preset.after}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={beforeLabel}
                  onChange={(e) => setBeforeLabel(e.target.value)}
                  placeholder={copy.BEFORE_PLACEHOLDER}
                  aria-label={copy.BEFORE_LABEL_INPUT}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
                <input
                  type="text"
                  value={afterLabel}
                  onChange={(e) => setAfterLabel(e.target.value)}
                  placeholder={copy.AFTER_PLACEHOLDER}
                  aria-label={copy.AFTER_LABEL_INPUT}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Service Spotlight Toggle (Auto-swaps 1 per Service) */}
            <button
              type="button"
              disabled={!isPairComplete}
              onClick={() => setIsSpotlight((prev) => !prev)}
              className={`w-full p-3.5 rounded-xl border text-left flex items-center justify-between gap-4 transition-colors ${
                !isPairComplete
                  ? 'opacity-45 cursor-not-allowed bg-zinc-900/40 border-zinc-800'
                  : isSpotlight
                    ? 'bg-amber-500/10 border-amber-500/45 cursor-pointer'
                    : 'bg-zinc-900/60 border-zinc-800 hover:border-zinc-700 cursor-pointer'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <Sparkles
                  size={15}
                  className={`mt-0.5 shrink-0 ${isSpotlight && isPairComplete ? 'text-amber-400' : 'text-zinc-500'}`}
                />
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold text-white">{copy.SPOTLIGHT_LABEL}</span>
                    <span className="text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded bg-zinc-950 border border-zinc-800 text-zinc-400">
                      {copy.SPOTLIGHT_SERVICE_BADGE}
                    </span>
                  </div>
                  <span className="text-[11px] text-zinc-400 block">
                    {hasOtherServiceSpotlight && isSpotlight
                      ? `${copy.SPOTLIGHT_REPLACE_PREFIX} "${serviceName}".`
                      : copy.SPOTLIGHT_DESC}
                  </span>
                </div>
              </div>
              <span
                className={`w-10 h-5 rounded-full p-0.5 transition-colors shrink-0 flex items-center ${
                  isSpotlight && isPairComplete ? 'bg-amber-500 justify-end' : 'bg-zinc-700 justify-start'
                }`}
              >
                <span className="w-4 h-4 rounded-full bg-white shadow-sm" />
              </span>
            </button>
          </div>

          {/* RIGHT COLUMN: Fast Project-Scoped Picker */}
          <div className="lg:col-span-5 space-y-3.5 lg:border-l lg:border-zinc-800/80 lg:pl-5">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs font-black text-white uppercase tracking-widest">
                {targetRole === 'after' ? copy.PICK_BEFORE_HEADING : copy.PICK_AFTER_HEADING}
              </h4>
              <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-[10px] font-bold uppercase tracking-wider text-emerald-400 cursor-pointer transition-colors shrink-0">
                {isUploading ? <Loader2 size={12} className="animate-spin" /> : <Upload size={12} />}
                <span>{isUploading ? copy.UPLOADING_BEFORE : copy.BTN_UPLOAD_COMPANION}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                  className="hidden"
                  onChange={handleDirectUpload}
                  disabled={isUploading}
                />
              </label>
            </div>

            {uploadError && (
              <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/25 rounded-lg px-3 py-2">
                {uploadError}
              </p>
            )}

            {displayedPrimary.length === 0 ? (
              <p className="text-xs text-zinc-500 bg-zinc-900/40 border border-dashed border-zinc-800 rounded-xl p-4 text-center">
                {copy.NO_CANDIDATES}
              </p>
            ) : (
              <div className="space-y-2">
                {targetColKey && (
                  <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-400 block">
                    {copy.SAME_GROUP_HEADING}: {targetItem.collection} ({primaryCandidates.length})
                  </span>
                )}
                {renderCandidateGrid(displayedPrimary)}

                {!targetColKey && primaryCandidates.length > visibleLimit && (
                  <button
                    type="button"
                    onClick={() => setVisibleLimit((n) => n + INITIAL_UNGROUPED_LIMIT)}
                    className="w-full py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-[10px] font-mono uppercase tracking-widest text-zinc-300 hover:text-white cursor-pointer"
                  >
                    {copy.SHOW_MORE_PHOTOS} ({primaryCandidates.length - visibleLimit})
                  </button>
                )}
              </div>
            )}

            {/* Collapsed by Default */}
            {otherFolderCandidates.length > 0 && (
              <div className="pt-2 border-t border-zinc-800/80 space-y-2.5">
                <button
                  type="button"
                  onClick={() => setShowOtherFolder((v) => !v)}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-zinc-900/70 hover:bg-zinc-900 border border-zinc-800 text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400 hover:text-zinc-200 cursor-pointer"
                >
                  <span>
                    {showOtherFolder ? copy.HIDE_OTHER_FOLDER : copy.SHOW_OTHER_FOLDER} ({otherFolderCandidates.length})
                  </span>
                  {showOtherFolder ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                </button>

                {showOtherFolder && (
                  <div className="max-h-64 overflow-y-auto pr-1">
                    {renderCandidateGrid(otherFolderCandidates)}
                  </div>
                )}
              </div>
            )}

            <p className="text-[11px] text-zinc-500 leading-relaxed">{copy.AUTO_DEDUPE_NOTE}</p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-zinc-800 bg-zinc-900/60 flex items-center justify-between gap-3 shrink-0">
          <div>
            {targetItem.beforeImageUrl && (
              <button
                type="button"
                onClick={handleUnpair}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-rose-500/10 border border-rose-500/25 text-rose-400 hover:bg-rose-500 hover:text-white text-[10px] font-black uppercase tracking-widest transition-colors cursor-pointer"
              >
                <Trash2 size={12} />
                <span>{copy.BTN_UNPAIR}</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-300 hover:text-white text-[10px] font-black uppercase tracking-widest cursor-pointer"
            >
              {copy.BTN_CANCEL}
            </button>
            <button
              type="button"
              disabled={!isPairComplete}
              onClick={handleConfirm}
              className="px-5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-35 disabled:cursor-not-allowed text-zinc-950 text-[10px] font-black uppercase tracking-widest transition-colors cursor-pointer"
            >
              {copy.BTN_SAVE}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}