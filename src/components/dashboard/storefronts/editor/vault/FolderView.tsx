/* src/components/dashboard/storefronts/editor/vault/FolderView.tsx */
'use client';

import React, { useState, useMemo } from 'react';
import {
  ChevronLeft,
  Edit2,
  Trash2,
  Loader2,
  Upload,
  FolderDown,
  LayoutGrid,
  FolderKanban,
} from 'lucide-react';
import { VAULT_COPY } from '@/config/dashboard/vault';
import FolderAssetCard from './FolderAssetCard';
import ProjectFoldersGrid, { ProjectFolderSummary } from './ProjectFoldersGrid';
import AssetDetailsModal from './AssetDetailsModal';
import ImageFramingModal from './ImageFramingModal';
import BeforeAfterPickerModal from './BeforeAfterPickerModal';
import { HeroOverlayGuide } from './FramingStagePreview';
import { SaveBeforeAfterPayload } from './useVaultActions';

interface FolderViewProps {
  activeFolder: string;
  setActiveFolder: (f: string | null) => void;
  galleryItems: any[];
  availableCategories: string[];
  definedGroups?: string[];
  activeCtaBackdropUrl?: string;
  activeCtaLayout?: string;
  heroOverlay?: HeroOverlayGuide;
  legacyCoverUrl?: string;
  onImportLegacyCover?: () => void;
  isUploading: boolean;
  handleVaultUpload: (
    e: React.ChangeEvent<HTMLInputElement>,
    targetFolder?: string,
    targetCollection?: string
  ) => void;
  uploadBeforeAsset: (file: File) => Promise<{ url?: string; error?: string }>;
  saveBeforeAfterPair: (payload: SaveBeforeAfterPayload) => void;
  setCtaBackdropPhoto: (imageUrl: string, layout?: string) => void;
  setCtaBackdropLayout: (layout: string) => void;
  handleRenameFolder: (oldName: string) => void;
  handleDeleteFolder: (folderName: string) => void;
  removeImageFromFolder: (id: string) => void;
  updateFolderItem?: (id: string, field: string, value: string) => void;
  patchFolderItem: (id: string, patch: Record<string, any>) => void;
  setCoverPhoto: (id: string, folderName: string) => void;
  setCollectionCover: (id: string, folderName: string, collectionName: string) => void;
  reorderFolderItem: (id: string, folderName: string, direction: 'left' | 'right') => void;
}

export default function FolderView({
  activeFolder,
  setActiveFolder,
  galleryItems,
  availableCategories,
  definedGroups = [],
  activeCtaBackdropUrl = '',
  activeCtaLayout = 'shadow',
  heroOverlay,
  legacyCoverUrl,
  onImportLegacyCover,
  isUploading,
  handleVaultUpload,
  uploadBeforeAsset,
  saveBeforeAfterPair,
  setCtaBackdropPhoto,
  setCtaBackdropLayout,
  handleRenameFolder,
  handleDeleteFolder,
  removeImageFromFolder,
  patchFolderItem,
  setCoverPhoto,
  setCollectionCover,
  reorderFolderItem,
}: FolderViewProps) {
  const [selectedScope, setSelectedScope] = useState<string>('PROJECTS');
  const [detailsItemId, setDetailsItemId] = useState<string | null>(null);
  const [framingItemId, setFramingItemId] = useState<string | null>(null);
  const [beforeAfterItemId, setBeforeAfterItemId] = useState<string | null>(null);
  const copy = VAULT_COPY.FOLDER_VIEW;
  const isStandalone = activeFolder === copy.STANDALONE_FOLDER_LABEL;

  const folderImages = useMemo(
    () =>
      galleryItems.filter((i: any) => {
        if (!i.imageUrl || i.imageUrl.trim() === '') return false;
        if (isStandalone) return !i.category || i.category.trim() === '';
        return i.category?.trim().toLowerCase() === activeFolder.trim().toLowerCase();
      }),
    [galleryItems, activeFolder, isStandalone]
  );

  const pairedBeforeUrls = useMemo(
    () =>
      new Set(
        folderImages
          .map((item: any) => item.beforeImageUrl?.trim())
          .filter((url: string | undefined): url is string => Boolean(url))
      ),
    [folderImages]
  );

  const activeCollectionCoverIds = useMemo(() => {
    const coverByGroup = new Map<string, string>();
    for (const item of folderImages) {
      const colKey = item.collection?.trim().toLowerCase();
      if (!colKey) continue;
      if (item.isCollectionCover) {
        coverByGroup.set(colKey, item.id);
      } else if (!coverByGroup.has(colKey)) {
        coverByGroup.set(colKey, item.id);
      }
    }
    return new Set(coverByGroup.values());
  }, [folderImages]);

  const { projectSummaries, groupNames, hasProjects } = useMemo(() => {
    if (isStandalone) {
      return { projectSummaries: [] as ProjectFolderSummary[], groupNames: [] as string[], hasProjects: false };
    }

    const map = new Map<string, ProjectFolderSummary>();
    const untaggedItems: any[] = [];

    for (const rawName of definedGroups) {
      const clean = rawName?.trim();
      if (!clean) continue;
      const key = clean.toLowerCase();
      if (!map.has(key)) {
        map.set(key, {
          name: clean,
          count: 0,
          coverUrl: '',
          beforeAfterCount: 0,
          hasSpotlight: false,
        });
      }
    }

    for (const item of folderImages) {
      const raw = item.collection?.trim();
      if (!raw) {
        untaggedItems.push(item);
        continue;
      }
      const key = raw.toLowerCase();
      const hasBA = Boolean(item.beforeImageUrl?.trim());
      const existing = map.get(key);
      if (existing) {
        existing.count += 1;
        if (!existing.coverUrl || item.isCollectionCover) existing.coverUrl = item.imageUrl;
        if (hasBA) existing.beforeAfterCount += 1;
        if (hasBA && item.isSpotlight) existing.hasSpotlight = true;
      } else {
        map.set(key, {
          name: raw,
          count: 1,
          coverUrl: item.imageUrl,
          beforeAfterCount: hasBA ? 1 : 0,
          hasSpotlight: hasBA && item.isSpotlight === true,
        });
      }
    }

    const namedGroups = Array.from(map.values());
    const summaries = [...namedGroups];

    if (untaggedItems.length > 0 && namedGroups.length > 0) {
      const baCount = untaggedItems.filter((i) => Boolean(i.beforeImageUrl?.trim())).length;
      const hasSpot = untaggedItems.some((i) => Boolean(i.beforeImageUrl?.trim()) && i.isSpotlight);
      summaries.push({
        name: copy.UNTAGGED_FOLDER_NAME,
        count: untaggedItems.length,
        coverUrl: untaggedItems[0]?.imageUrl || '',
        beforeAfterCount: baCount,
        hasSpotlight: hasSpot,
        isUntagged: true,
      });
    }

    return {
      projectSummaries: summaries,
      groupNames: namedGroups.map((g) => g.name),
      hasProjects: namedGroups.length > 0,
    };
  }, [folderImages, definedGroups, copy.UNTAGGED_FOLDER_NAME, isStandalone]);

  const effectiveScope = useMemo(() => {
    if (!hasProjects) return 'ALL';
    if (selectedScope === 'PROJECTS' || selectedScope === 'ALL') return selectedScope;
    if (selectedScope === '__UNTAGGED__') {
      return projectSummaries.some((p) => p.isUntagged) ? '__UNTAGGED__' : 'PROJECTS';
    }
    const matched = groupNames.find((n) => n.toLowerCase() === selectedScope.toLowerCase());
    return matched || 'PROJECTS';
  }, [hasProjects, selectedScope, projectSummaries, groupNames]);

  const isViewingProjectGrid = effectiveScope === 'PROJECTS';
  const activeProjectName =
    effectiveScope !== 'PROJECTS' && effectiveScope !== 'ALL' && effectiveScope !== '__UNTAGGED__'
      ? effectiveScope
      : undefined;

  const visibleEntries = useMemo(() => {
    if (isViewingProjectGrid) return [];
    return folderImages
      .map((img: any, trueIndex: number) => ({ img, trueIndex }))
      .filter(({ img }) => {
        if (effectiveScope === 'ALL') return true;
        if (effectiveScope === '__UNTAGGED__') return !img.collection?.trim();
        return img.collection?.trim().toLowerCase() === effectiveScope.toLowerCase();
      });
  }, [folderImages, effectiveScope, isViewingProjectGrid]);

  const detailsIndex = folderImages.findIndex((i: any) => i.id === detailsItemId);
  const detailsItem = detailsIndex !== -1 ? folderImages[detailsIndex] : null;
  const framingIndex = folderImages.findIndex((i: any) => i.id === framingItemId);
  const framingItem = framingIndex !== -1 ? folderImages[framingIndex] : null;
  const beforeAfterItem = folderImages.find((i: any) => i.id === beforeAfterItemId) || null;

  const hasOtherServiceSpotlight = Boolean(
    beforeAfterItem &&
      folderImages.some(
        (img: any) =>
          img.id !== beforeAfterItem.id &&
          img.isSpotlight === true &&
          Boolean(img.beforeImageUrl?.trim())
      )
  );

  return (
    <div className="w-full p-4 sm:p-6 lg:p-8 space-y-6 animate-in slide-in-from-right-8 duration-300 pb-24">
      {/* Breadcrumb Back Action */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        {hasProjects && !isViewingProjectGrid ? (
          <button
            type="button"
            onClick={() => setSelectedScope('PROJECTS')}
            className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300 transition-colors text-xs font-black uppercase tracking-widest cursor-pointer"
          >
            <ChevronLeft size={16} /> {copy.BTN_BACK_TO_PROJECTS} ({activeFolder})
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setActiveFolder(null)}
            className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors text-xs font-black uppercase tracking-widest cursor-pointer"
          >
            <ChevronLeft size={16} /> {copy.BTN_BACK}
          </button>
        )}

        {hasProjects && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedScope('PROJECTS')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                isViewingProjectGrid
                  ? 'bg-cyan-500 text-zinc-950 border-cyan-400'
                  : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-white'
              }`}
            >
              <FolderKanban size={12} />
              <span>
                {copy.BTN_VIEW_PROJECTS} ({projectSummaries.length})
              </span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedScope('ALL')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                effectiveScope === 'ALL'
                  ? 'bg-emerald-500 text-zinc-950 border-emerald-400'
                  : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-white'
              }`}
            >
              <LayoutGrid size={12} />
              <span>
                {copy.BTN_VIEW_ALL_PHOTOS} ({folderImages.length})
              </span>
            </button>
          </div>
        )}
      </div>

      {/* Folder Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-zinc-800 pb-5 gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-xl sm:text-2xl font-black text-white uppercase tracking-widest truncate">
              {activeProjectName
                ? activeProjectName
                : effectiveScope === '__UNTAGGED__'
                  ? copy.UNTAGGED_FOLDER_NAME
                  : activeFolder}
            </h2>

            {!isStandalone && !activeProjectName && effectiveScope !== '__UNTAGGED__' && (
              <>
                <button
                  type="button"
                  onClick={() => handleRenameFolder(activeFolder)}
                  className="p-1.5 bg-zinc-900 border border-zinc-700 rounded text-zinc-400 hover:text-white transition-colors cursor-pointer"
                  title={copy.BTN_RENAME_FOLDER}
                >
                  <Edit2 size={12} />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteFolder(activeFolder)}
                  className="p-1.5 bg-rose-500/10 border border-rose-500/30 rounded text-rose-400 hover:bg-rose-500 hover:text-white transition-colors cursor-pointer"
                  title={copy.BTN_DELETE_FOLDER}
                >
                  <Trash2 size={12} />
                </button>
              </>
            )}
          </div>

          <p className="text-xs text-zinc-500 font-mono uppercase tracking-widest mt-1">
            {isStandalone
              ? `${folderImages.length} ${copy.IMAGES_IN_PORTFOLIO} · ${copy.STANDALONE_SUBTITLE}`
              : isViewingProjectGrid
                ? `${projectSummaries.length} Projects · ${folderImages.length} ${copy.IMAGES_IN_PORTFOLIO} · ${copy.PROJECTS_SUBTITLE}`
                : `${visibleEntries.length} ${copy.IMAGES_IN_PORTFOLIO} · ${copy.CONTACT_SHEET_SUBTITLE}`}
          </p>
        </div>

        <label className="bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500 hover:text-black border border-emerald-500/30 transition-all px-4 py-2.5 rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center gap-2 cursor-pointer shrink-0">
          {isUploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
          <span className="max-w-52 truncate">
            {activeProjectName ? `Upload to ${activeProjectName}` : copy.BTN_UPLOAD_DIRECT}
          </span>
          <input
            type="file"
            multiple
            className="hidden"
            onChange={(e) => handleVaultUpload(e, activeFolder, activeProjectName)}
            disabled={isUploading}
          />
        </label>
      </div>

      {!isStandalone && legacyCoverUrl && onImportLegacyCover && (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-xs font-bold text-amber-300 uppercase tracking-wider">
              Legacy Cover Photo Detected
            </p>
            <p className="text-[11px] text-zinc-400">
              Pull this department&apos;s existing cover photo into Drop Vault so you can frame, align, and caption it.
            </p>
          </div>
          <button
            type="button"
            onClick={onImportLegacyCover}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-black text-[10px] font-black uppercase tracking-widest cursor-pointer shrink-0"
          >
            <FolderDown size={13} /> Import Cover to Folder
          </button>
        </div>
      )}

      {/* Level 1: Project Sub-Folders OR Level 2: Compact Contact Sheet */}
      {isViewingProjectGrid ? (
        <ProjectFoldersGrid
          projects={projectSummaries}
          onSelectProject={(key) => setSelectedScope(key)}
        />
      ) : visibleEntries.length === 0 ? (
        <div className="py-12 px-6 border-2 border-dashed border-zinc-800/80 rounded-2xl bg-black/20 text-center space-y-4">
          <p className="text-xs text-zinc-400 font-mono uppercase tracking-widest">
            {activeProjectName
              ? `No photos assigned to "${activeProjectName}" yet.`
              : copy.EMPTY_STATE}
          </p>
          {activeProjectName && (
            <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500 text-cyan-300 hover:text-zinc-950 border border-cyan-500/30 text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer">
              {isUploading ? <Loader2 size={13} className="animate-spin" /> : <Upload size={13} />}
              Upload Directly to {activeProjectName}
              <input
                type="file"
                multiple
                className="hidden"
                onChange={(e) => handleVaultUpload(e, activeFolder, activeProjectName)}
                disabled={isUploading}
              />
            </label>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5">
          {visibleEntries.map(({ img, trueIndex }) => (
            <FolderAssetCard
              key={img.id}
              img={img}
              index={trueIndex}
              isGroupCover={activeCollectionCoverIds.has(img.id)}
              isUsedAsBefore={pairedBeforeUrls.has(img.imageUrl.trim())}
              canEnableSpotlight={true}
              showGroupTag={effectiveScope === 'ALL'}
              copy={copy}
              onOpenDetails={() => setDetailsItemId(img.id)}
              onOpenFraming={() => setFramingItemId(img.id)}
              onOpenBeforeAfter={() => setBeforeAfterItemId(img.id)}
              onPatch={(patch) => patchFolderItem(img.id, patch)}
              onRemove={() => removeImageFromFolder(img.id)}
            />
          ))}
        </div>
      )}

      {/* Photo Details Editor Modal */}
      {detailsItem && (
        <AssetDetailsModal
          item={detailsItem}
          index={detailsIndex}
          totalCount={folderImages.length}
          isGroupCover={activeCollectionCoverIds.has(detailsItem.id)}
          isCtaBackdrop={
            Boolean(activeCtaBackdropUrl) &&
            activeCtaBackdropUrl.trim() === (detailsItem.imageUrl || '').trim()
          }
          activeCtaLayout={activeCtaLayout}
          availableCategories={availableCategories}
          availableCollections={groupNames}
          onSave={(patch) => patchFolderItem(detailsItem.id, patch)}
          onSetCover={() => setCoverPhoto(detailsItem.id, activeFolder)}
          onSetGroupCover={(colName) => setCollectionCover(detailsItem.id, activeFolder, colName)}
          onToggleCtaBackdrop={() => {
            const isActive =
              Boolean(activeCtaBackdropUrl) &&
              activeCtaBackdropUrl.trim() === (detailsItem.imageUrl || '').trim();
            setCtaBackdropPhoto(isActive ? '' : detailsItem.imageUrl);
          }}
          onChangeCtaLayout={(layout) => setCtaBackdropLayout(layout)}
          onReorder={(dir) => reorderFolderItem(detailsItem.id, activeFolder, dir)}
          onRemove={() => removeImageFromFolder(detailsItem.id)}
          onClose={() => setDetailsItemId(null)}
        />
      )}

      {/* Image Framing Modal */}
      {framingItem && (
        <ImageFramingModal
          imageUrl={framingItem.imageUrl}
          title={framingItem.title}
          isCover={!isStandalone && framingIndex === 0}
          heroOverlay={heroOverlay}
          initialValue={{
            focalPoint: framingItem.focalPoint || { x: 50, y: 50 },
            imageFit: framingItem.imageFit || 'cover',
            imageZoom: framingItem.imageZoom || 1,
            heroFocalPoint: framingItem.heroFocalPoint,
            heroImageFit: framingItem.heroImageFit,
            heroImageZoom: framingItem.heroImageZoom,
            heroFitAlign: framingItem.heroFitAlign,
            heroFitScale: framingItem.heroFitScale,
          }}
          onSave={(val) => patchFolderItem(framingItem.id, val)}
          onClose={() => setFramingItemId(null)}
        />
      )}

      {/* Before / After Pairing Modal */}
      {beforeAfterItem && (
        <BeforeAfterPickerModal
          targetItem={beforeAfterItem}
          folderImages={folderImages}
          serviceName={activeFolder}
          hasOtherServiceSpotlight={hasOtherServiceSpotlight}
          onUploadBefore={uploadBeforeAsset}
          onSave={saveBeforeAfterPair}
          onClose={() => setBeforeAfterItemId(null)}
        />
      )}
    </div>
  );
}