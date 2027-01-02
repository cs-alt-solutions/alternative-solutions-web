/* eslint-disable @next/next/no-img-element */
/* src/components/dashboard/storefronts/editor/vault/FolderAssetCard.tsx */
'use client';

import React, { useState } from 'react';
import {
  Crop,
  Eye,
  EyeOff,
  Trash2,
  Star,
  Layers,
  Columns2,
  Sparkles,
  SlidersHorizontal,
} from 'lucide-react';

interface FolderAssetCardProps {
  img: any;
  index: number;
  isGroupCover?: boolean;
  isUsedAsBefore?: boolean;
  canEnableSpotlight?: boolean;
  showGroupTag?: boolean;
  copy: any;
  onOpenDetails: () => void;
  onOpenFraming: () => void;
  onOpenBeforeAfter: () => void;
  onPatch: (patch: Record<string, any>) => void;
  onRemove: () => void;
}

export default function FolderAssetCard({
  img,
  index,
  isGroupCover = false,
  isUsedAsBefore = false,
  canEnableSpotlight = true,
  showGroupTag = false,
  copy,
  onOpenDetails,
  onOpenFraming,
  onOpenBeforeAfter,
  onPatch,
  onRemove,
}: FolderAssetCardProps) {
  const [isLoaded, setIsLoaded] = useState(false);

  const isCover = index === 0;
  const isVisible = img.isVisible !== false;
  const isContain = img.imageFit === 'contain';
  const fx = img.focalPoint?.x ?? 50;
  const fy = img.focalPoint?.y ?? 50;
  const zoom = img.imageZoom ?? 1;
  const hasCustomFrame = isContain || fx !== 50 || fy !== 50 || zoom > 1;
  const hasBeforeAfter = Boolean(img.beforeImageUrl?.trim());
  const isSpotlight = hasBeforeAfter && img.isSpotlight === true;
  const spotlightDisabled = !isSpotlight && !canEnableSpotlight;
  const currentCollection = (img.collection || '').trim();
  const displayTitle = img.title?.trim() || (showGroupTag && currentCollection) || copy.UNTITLED_PHOTO;

  return (
    <div
      className={`rounded-xl overflow-hidden flex flex-col border transition-all ${
        isVisible
          ? isSpotlight
            ? 'bg-zinc-900/80 border-amber-500/50'
            : isCover
              ? 'bg-zinc-900/75 border-amber-500/35'
              : 'bg-zinc-900/60 border-zinc-800 hover:border-zinc-600'
          : 'bg-zinc-950/60 border-dashed border-zinc-700 opacity-65'
      }`}
    >
      {/* Clickable 16:10 Contact-Sheet Thumbnail */}
      <button
        type="button"
        onClick={onOpenDetails}
        className="relative aspect-16/10 w-full bg-zinc-950 overflow-hidden border-b border-zinc-800/80 group cursor-pointer block text-left"
        title={copy.BTN_EDIT_DETAILS}
      >
        {!isLoaded && <div className="absolute inset-0 bg-zinc-900 animate-pulse pointer-events-none" />}

        {isContain ? (
          <>
            <img
              src={img.imageUrl}
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-40 pointer-events-none"
            />
            <img
              src={img.imageUrl}
              alt={displayTitle}
              loading="lazy"
              decoding="async"
              onLoad={() => setIsLoaded(true)}
              className={`relative z-10 w-full h-full object-contain transition-opacity duration-300 ${
                isLoaded ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </>
        ) : (
          <img
            src={img.imageUrl}
            alt={displayTitle}
            loading="lazy"
            decoding="async"
            onLoad={() => setIsLoaded(true)}
            className={`w-full h-full object-cover group-hover:scale-105 transition-all duration-300 ${
              isLoaded ? 'opacity-100' : 'opacity-0'
            }`}
            style={{
              objectPosition: `${fx}% ${fy}%`,
              transform: zoom > 1 ? `scale(${zoom})` : undefined,
              transformOrigin: `${fx}% ${fy}%`,
            }}
          />
        )}

        {/* Top Left Active Cover Indicators */}
        <div className="absolute top-1.5 left-1.5 z-20 flex flex-wrap items-center gap-1 pointer-events-none">
          {isCover && (
            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-500 text-black text-[8px] font-mono font-black uppercase tracking-wider shadow-sm">
              <Star size={8} className="fill-black" />
              <span>{copy.BADGE_COVER}</span>
            </span>
          )}
          {isGroupCover && currentCollection && (
            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-cyan-400 text-zinc-950 text-[8px] font-mono font-black uppercase tracking-wider shadow-sm">
              <Layers size={8} />
              <span>{copy.BADGE_GROUP_COVER}</span>
            </span>
          )}
        </div>

        {/* Top Right Hidden Indicator */}
        {!isVisible && (
          <span className="absolute top-1.5 right-1.5 z-20 px-1.5 py-0.5 rounded bg-black/80 border border-amber-500/40 text-amber-300 text-[8px] font-mono font-bold uppercase tracking-wider">
            {copy.BADGE_HIDDEN}
          </span>
        )}

        {/* Bottom Status Pills */}
        <div className="absolute bottom-1.5 inset-x-1.5 z-20 flex items-center justify-between gap-1 pointer-events-none">
          {showGroupTag && currentCollection ? (
            <span className="px-1.5 py-0.5 rounded bg-black/80 border border-cyan-400/30 text-cyan-300 text-[8px] font-mono font-bold uppercase tracking-wider max-w-28 truncate">
              {currentCollection}
            </span>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-1">
            {hasBeforeAfter && (
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-500/95 text-zinc-950 text-[8px] font-mono font-black uppercase tracking-wider">
                <Columns2 size={8} />
                <span>{copy.BADGE_PAIRED}</span>
              </span>
            )}
            {isSpotlight && (
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-400 text-zinc-950 text-[8px] font-mono font-black uppercase tracking-wider">
                <Sparkles size={8} />
                <span>{copy.BADGE_SPOTLIGHT}</span>
              </span>
            )}
            {!hasBeforeAfter && isUsedAsBefore && (
              <span className="px-1.5 py-0.5 rounded bg-zinc-950/85 border border-white/15 text-zinc-300 text-[8px] font-mono font-bold uppercase tracking-wider">
                {copy.BADGE_USED_AS_BEFORE}
              </span>
            )}
          </div>
        </div>
      </button>

      {/* Compact Title Strip */}
      <div className="px-2.5 pt-2 pb-1">
        <p
          className={`text-[11px] font-semibold truncate ${
            img.title?.trim() ? 'text-zinc-200' : 'text-zinc-500 italic'
          }`}
          title={displayTitle}
        >
          {displayTitle}
        </p>
      </div>

      {/* Slim Action Toolbar */}
      <div className="px-2 pb-2 pt-1 flex items-center justify-between gap-1">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onOpenDetails}
            className="p-1.5 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-600 transition-colors cursor-pointer"
            title={copy.BTN_EDIT_DETAILS}
          >
            <SlidersHorizontal size={12} />
          </button>

          <button
            type="button"
            onClick={onOpenFraming}
            className={`p-1.5 rounded-md border transition-colors cursor-pointer ${
              hasCustomFrame
                ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300 hover:bg-emerald-500/25'
                : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-600'
            }`}
            title={copy.BTN_FRAME}
          >
            <Crop size={12} />
          </button>

          <button
            type="button"
            onClick={onOpenBeforeAfter}
            className={`p-1.5 rounded-md border transition-colors cursor-pointer ${
              hasBeforeAfter
                ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300 hover:bg-emerald-500/25'
                : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-600'
            }`}
            title={hasBeforeAfter ? copy.BTN_EDIT_PAIR : copy.BTN_BEFORE_AFTER}
          >
            <Columns2 size={12} />
          </button>

          {hasBeforeAfter && (
            <button
              type="button"
              disabled={spotlightDisabled}
              onClick={() => onPatch({ isSpotlight: !isSpotlight })}
              className={`p-1.5 rounded-md border transition-colors ${
                spotlightDisabled
                  ? 'bg-zinc-950 border-zinc-800 text-zinc-600 opacity-45 cursor-not-allowed'
                  : isSpotlight
                    ? 'bg-amber-500 text-zinc-950 border-amber-400 hover:bg-amber-400 cursor-pointer'
                    : 'bg-zinc-950 border-zinc-800 text-amber-300/80 hover:border-amber-500/40 cursor-pointer'
              }`}
              title={
                spotlightDisabled
                  ? copy.SPOTLIGHT_LIMIT_TITLE
                  : isSpotlight
                    ? copy.SPOTLIGHT_TITLE_ON
                    : copy.SPOTLIGHT_TITLE_OFF
              }
            >
              <Sparkles size={12} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onPatch({ isVisible: !isVisible })}
            className={`p-1.5 rounded-md border transition-colors cursor-pointer ${
              isVisible
                ? 'bg-zinc-950 border-zinc-800 text-emerald-400 hover:border-emerald-500/40'
                : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
            }`}
            title={isVisible ? 'Visible in gallery (click to hide)' : 'Hidden from gallery (click to show)'}
          >
            {isVisible ? <Eye size={12} /> : <EyeOff size={12} />}
          </button>

          <button
            type="button"
            onClick={onRemove}
            className="p-1.5 rounded-md bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500 hover:text-white transition-colors cursor-pointer"
            title={copy.BTN_REMOVE_IMAGE}
          >
            <Trash2 size={12} />
          </button>
        </div>
      </div>
    </div>
  );
}