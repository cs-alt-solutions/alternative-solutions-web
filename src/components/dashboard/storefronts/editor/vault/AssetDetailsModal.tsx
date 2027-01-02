/* eslint-disable @next/next/no-img-element */
/* src/components/dashboard/storefronts/editor/vault/AssetDetailsModal.tsx */
'use client';

import React, { useState } from 'react';
import {
  X,
  Star,
  Layers,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Trash2,
  Check,
  Image as ImageIcon,
} from 'lucide-react';
import { VAULT_COPY } from '@/config/dashboard/vault';

interface AssetDetailsModalProps {
  item: any;
  index: number;
  totalCount: number;
  isGroupCover: boolean;
  isCtaBackdrop: boolean;
  activeCtaLayout: string;
  availableCategories: string[];
  availableCollections: string[];
  onSave: (patch: Record<string, any>) => void;
  onSetCover: () => void;
  onSetGroupCover: (collectionName: string) => void;
  onToggleCtaBackdrop: () => void;
  onChangeCtaLayout: (layout: string) => void;
  onReorder: (direction: 'left' | 'right') => void;
  onRemove: () => void;
  onClose: () => void;
}

export default function AssetDetailsModal({
  item,
  index,
  totalCount,
  isGroupCover,
  isCtaBackdrop,
  activeCtaLayout,
  availableCategories,
  availableCollections,
  onSave,
  onSetCover,
  onSetGroupCover,
  onToggleCtaBackdrop,
  onChangeCtaLayout,
  onReorder,
  onRemove,
  onClose,
}: AssetDetailsModalProps) {
  const copy = VAULT_COPY.ASSET_DETAILS;
  const folderCopy = VAULT_COPY.FOLDER_VIEW;

  const [title, setTitle] = useState<string>(item.title || '');
  const [description, setDescription] = useState<string>(item.description || '');
  const [category, setCategory] = useState<string>(item.category || '');
  const [collection, setCollection] = useState<string>(item.collection || '');
  const [isVisible, setIsVisible] = useState<boolean>(item.isVisible !== false);
  const [isCustomGroup, setIsCustomGroup] = useState<boolean>(false);

  const isCover = index === 0;
  const isStandalone = !category.trim();
  const cleanCollection = collection.trim();
  const hasGroupList = availableCollections.length > 0;
  const matchedOption =
    availableCollections.find((n) => n.toLowerCase() === cleanCollection.toLowerCase()) ||
    cleanCollection;

  const handleSave = () => {
    const categoryChanged = category !== (item.category || '');
    onSave({
      title: title.trim(),
      description: description.trim(),
      category: category.trim(),
      collection: categoryChanged || isStandalone ? '' : cleanCollection,
      isCollectionCover: categoryChanged || isStandalone ? false : item.isCollectionCover,
      isVisible,
    });
    onClose();
  };

  const handleDelete = () => {
    onRemove();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-100 flex items-center justify-center bg-black/80 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] bg-zinc-950 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-zinc-800 bg-zinc-900/50 flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h3 className="text-sm font-black text-white uppercase tracking-widest truncate">
              {copy.MODAL_TITLE}
            </h3>
            <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mt-0.5">
              #{index + 1} / {totalCount}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white cursor-pointer"
          >
            <X size={15} />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-5 flex-1">
          {/* Compact Preview + Quick Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
            <div className="sm:col-span-5 aspect-16/10 rounded-xl overflow-hidden border border-zinc-800 bg-black">
              <img
                src={item.imageUrl}
                alt={title || folderCopy.PORTFOLIO_ALT}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="sm:col-span-7 space-y-2.5">
              <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-500 block">
                {copy.PRIORITY_HEADING}
              </span>

              <div className="flex flex-wrap gap-2">
                {!isStandalone && (
                  <button
                    type="button"
                    onClick={onSetCover}
                    disabled={isCover}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[10px] font-bold uppercase tracking-wider transition-colors ${
                      isCover
                        ? 'bg-amber-500 text-black border-amber-400 cursor-default'
                        : 'bg-zinc-900 text-zinc-300 border-zinc-700 hover:border-amber-400 hover:text-amber-300 cursor-pointer'
                    }`}
                  >
                    <Star size={11} className={isCover ? 'fill-black' : ''} />
                    <span>{isCover ? copy.BTN_IS_DEPT_COVER : copy.BTN_SET_DEPT_COVER}</span>
                  </button>
                )}

                {!isStandalone && cleanCollection && (
                  <button
                    type="button"
                    onClick={() => onSetGroupCover(cleanCollection)}
                    disabled={isGroupCover}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[10px] font-bold uppercase tracking-wider transition-colors ${
                      isGroupCover
                        ? 'bg-cyan-400 text-zinc-950 border-cyan-300 cursor-default'
                        : 'bg-zinc-900 text-cyan-300 border-zinc-700 hover:border-cyan-400 cursor-pointer'
                    }`}
                  >
                    <Layers size={11} />
                    <span>{isGroupCover ? copy.BTN_IS_GROUP_COVER : copy.BTN_SET_GROUP_COVER}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onToggleCtaBackdrop}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                    isCtaBackdrop
                      ? 'bg-emerald-500 text-zinc-950 border-emerald-400 hover:bg-emerald-400'
                      : 'bg-zinc-900 text-emerald-300 border-zinc-700 hover:border-emerald-400'
                  }`}
                >
                  <ImageIcon size={11} />
                  <span>{isCtaBackdrop ? copy.BTN_ACTIVE_CTA_BANNER : copy.BTN_SET_CTA_BANNER}</span>
                </button>
              </div>

              {isCtaBackdrop && (
                <div className="pt-1 space-y-1.5">
                  <span className="text-[9px] font-mono uppercase tracking-widest text-emerald-400/90 block">
                    {copy.CTA_LAYOUT_LABEL}
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {copy.CTA_LAYOUTS.map((opt) => {
                      const isActive = activeCtaLayout === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => onChangeCtaLayout(opt.id)}
                          className={`px-2 py-1.5 rounded-md border text-[9px] font-mono font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                            isActive
                              ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                              : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onReorder('left')}
                  disabled={index === 0}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-[10px] font-bold uppercase text-zinc-300 hover:text-white disabled:opacity-30 cursor-pointer"
                >
                  <ChevronLeft size={12} /> {copy.BTN_MOVE_EARLIER}
                </button>
                <button
                  type="button"
                  onClick={() => onReorder('right')}
                  disabled={index === totalCount - 1}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-[10px] font-bold uppercase text-zinc-300 hover:text-white disabled:opacity-30 cursor-pointer"
                >
                  {copy.BTN_MOVE_LATER} <ChevronRight size={12} />
                </button>
                <button
                  type="button"
                  onClick={() => setIsVisible((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[10px] font-bold uppercase cursor-pointer ${
                    isVisible
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                      : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                  }`}
                >
                  {isVisible ? <Eye size={11} /> : <EyeOff size={11} />}
                  <span>{isVisible ? copy.BTN_VISIBLE : copy.BTN_HIDDEN}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Caption Fields */}
          <div className="space-y-3 pt-3 border-t border-zinc-800/80">
            <div>
              <label className="text-[10px] font-mono uppercase tracking-widest text-zinc-400 block mb-1">
                {copy.TITLE_LABEL}
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={folderCopy.PLACEHOLDER_TITLE}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs font-bold text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="text-[10px] font-mono uppercase tracking-widest text-zinc-400 block mb-1">
                {copy.DESC_LABEL}
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={folderCopy.PLACEHOLDER_DESC}
                rows={3}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-300 focus:outline-none focus:border-emerald-500 resize-none"
              />
            </div>
          </div>

          {/* Folder & Project Group Assignment */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-zinc-800/80">
            <div>
              <label className="text-[10px] font-mono uppercase tracking-widest text-zinc-400 block mb-1">
                {copy.FOLDER_LABEL}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
              >
                <option value="">{copy.FOLDER_STANDALONE}</option>
                {availableCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-mono uppercase tracking-widest text-zinc-400 block mb-1">
                {copy.GROUP_LABEL}
              </label>
              {isStandalone ? (
                <div className="w-full bg-zinc-900/50 border border-zinc-800/80 rounded-lg px-3 py-2 text-xs text-zinc-500">
                  {copy.GROUP_NONE}
                </div>
              ) : hasGroupList && !isCustomGroup ? (
                <select
                  value={matchedOption}
                  onChange={(e) => {
                    if (e.target.value === '__CUSTOM__') {
                      setIsCustomGroup(true);
                      return;
                    }
                    setCollection(e.target.value);
                  }}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-cyan-200 focus:outline-none focus:border-cyan-500 cursor-pointer"
                >
                  <option value="">{copy.GROUP_NONE}</option>
                  {availableCollections.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                  <option value="__CUSTOM__">{copy.GROUP_CUSTOM_OPT}</option>
                </select>
              ) : (
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={collection}
                    onChange={(e) => setCollection(e.target.value)}
                    placeholder={copy.GROUP_PLACEHOLDER}
                    className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-cyan-200 focus:outline-none focus:border-cyan-500"
                  />
                  {hasGroupList && (
                    <button
                      type="button"
                      onClick={() => setIsCustomGroup(false)}
                      className="px-2.5 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-[10px] font-mono text-zinc-400 hover:text-white cursor-pointer"
                    >
                      {copy.BTN_GROUP_LIST}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          <p className="text-[11px] text-zinc-500">{copy.REMOVE_NOTE}</p>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-zinc-800 bg-zinc-900/50 flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={handleDelete}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-rose-500/10 border border-rose-500/25 text-rose-400 hover:bg-rose-500 hover:text-white text-[10px] font-black uppercase tracking-widest transition-colors cursor-pointer"
          >
            <Trash2 size={12} />
            <span>{copy.BTN_DELETE}</span>
          </button>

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
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-[10px] font-black uppercase tracking-widest transition-colors cursor-pointer"
            >
              <Check size={13} />
              <span>{copy.BTN_SAVE}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}