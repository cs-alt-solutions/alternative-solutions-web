/* src/components/dashboard/storefronts/editor/capabilities/CategoryAccordion.tsx */
/* Architecture Note: Drill-In Focus Editor for a single Department / Service / Menu Category */
'use client';

import React, { useState } from 'react';
import {
  ChevronDown,
  Plus,
  Send,
  FileText,
  Sparkles,
  SlidersHorizontal,
  Image as ImageIcon,
  UtensilsCrossed,
} from 'lucide-react';
import MenuCardEditor from './MenuCardEditor';
import LinkedPoliciesBar from './category/LinkedPoliciesBar';
import StandardCategoryFields from './category/StandardCategoryFields';
import CategoryFocusHeader, { FocusTab, FocusTabItem } from './category/CategoryFocusHeader';
import DepartmentModePicker, { DepartmentDisplayMode } from './category/DepartmentModePicker';
import { EDITOR_WORKSPACE_COPY, getActiveBlueprint } from '@/config/dashboard/editor';

export default function CategoryAccordion({
  cap,
  index,
  displayNumber = index + 1,
  totalPackages = 1,
  onBack,
  onPrev,
  onNext,
  onRemove,
  onRequestAddition,
  isClientPortal = false,
  localCaps,
  formData,
  setFormData,
  onReload,
}: any) {
  const [focusTab, setFocusTab] = useState<FocusTab>('pitch');

  const copy = EDITOR_WORKSPACE_COPY.SERVICES_TAB;
  const fCopy = copy.FOCUS_EDITOR;
  const isHub = formData?.engine_mode === 'hub';
  const blueprint = getActiveBlueprint(
    formData?.industry_tag,
    isHub ? 'hub' : formData?.engine_mode
  );
  const isGlobalMenu = !isHub && formData?.content_layout === 'menu';
  const deptDisplayMode: DepartmentDisplayMode =
    isHub && (cap.displayMode === 'catalog' || cap.displayMode === 'gallery')
      ? cap.displayMode
      : 'spotlight';
  const isCatalogDept = isHub && deptDisplayMode === 'catalog';
  const isGalleryDept = isHub && deptDisplayMode === 'gallery';
  const isCardEditorMode = isGlobalMenu || isCatalogDept;
  const isAlaCarte = !!cap.isAlaCarte;

  const liveGallery = (formData.gallery_items || []).map((item: any, i: number) =>
    typeof item === 'string'
      ? { id: `gal-${i}`, imageUrl: item, title: '', description: '', category: '', price: '', isVisible: true }
      : { ...item, id: item.id || `gal-${i}`, isVisible: item.isVisible !== false }
  );

  const titleKey = (cap.title || '').trim().toLowerCase();
  const categoryImages = titleKey
    ? liveGallery.filter((img: any) => (img.category || '').trim().toLowerCase() === titleKey)
    : [];

  const bulletsCount = Array.isArray(cap.bullets)
    ? cap.bullets.filter((b: string) => b?.trim()).length
    : 0;
  const profilesCount = Array.isArray(cap.collectionProfiles)
    ? cap.collectionProfiles.filter((p: any) => p?.name?.trim()).length
    : 0;
  const addonsCount = Array.isArray(cap.addons) ? cap.addons.length : 0;
  const isTimingActive = cap.timeframeMode ? cap.timeframeMode !== 'off' : cap.askTimeframe === true;
  const hasCustomAction = Boolean(
    cap.ctaLabel?.trim() || cap.detailsLabel?.trim() || cap.bookingUrl?.trim()
  );
  const inquiryBadgeCount = addonsCount + (isTimingActive ? 1 : 0) + (hasCustomAction ? 1 : 0);

  const tabs: FocusTabItem[] = isGlobalMenu
    ? [
        { id: 'pitch', label: fCopy.TAB_DETAILS, icon: FileText },
        { id: 'cards', label: copy.MENU_CARDS_LABEL, icon: UtensilsCrossed, count: categoryImages.length },
      ]
    : isCatalogDept
      ? [
          { id: 'pitch', label: fCopy.TAB_PITCH, icon: FileText },
          { id: 'cards', label: fCopy.TAB_CARDS, icon: UtensilsCrossed, count: categoryImages.length },
          { id: 'inquiry', label: fCopy.TAB_INQUIRY, icon: SlidersHorizontal, count: inquiryBadgeCount },
        ]
      : isGalleryDept
        ? [
            { id: 'pitch', label: fCopy.TAB_PITCH, icon: FileText },
            { id: 'photos', label: fCopy.TAB_PHOTOS, icon: ImageIcon, count: categoryImages.length },
            { id: 'inquiry', label: fCopy.TAB_INQUIRY, icon: SlidersHorizontal, count: inquiryBadgeCount },
          ]
        : [
            { id: 'pitch', label: fCopy.TAB_PITCH, icon: FileText },
            { id: 'highlights', label: fCopy.TAB_HIGHLIGHTS, icon: Sparkles, count: bulletsCount + profilesCount },
            { id: 'inquiry', label: fCopy.TAB_INQUIRY, icon: SlidersHorizontal, count: inquiryBadgeCount },
            { id: 'photos', label: fCopy.TAB_PHOTOS, icon: ImageIcon, count: categoryImages.length },
          ];

  const effectiveTab: FocusTab = tabs.some((t) => t.id === focusTab) ? focusTab : tabs[0].id;

  const updateTitle = (newTitle: string) => {
    const oldTitle = localCaps[index]?.title;
    setFormData((prev: any) => ({
      ...prev,
      capabilities: (prev.capabilities || []).map((item: any, i: number) =>
        i === index ? { ...item, title: newTitle } : item
      ),
      gallery_items: (prev.gallery_items || []).map((item: any) =>
        oldTitle !== undefined && item.category === oldTitle ? { ...item, category: newTitle } : item
      ),
      operational_terms: Array.isArray(prev.operational_terms)
        ? prev.operational_terms.map((term: any) =>
            oldTitle && term.appliesTo === oldTitle ? { ...term, appliesTo: newTitle } : term
          )
        : prev.operational_terms,
    }));
  };

  const updateField = (field: string, value: any) => {
    const updated = localCaps.map((item: any, i: number) =>
      i === index ? { ...item, [field]: value } : item
    );
    setFormData((prev: any) => ({ ...prev, capabilities: updated }));
  };

  const addBlankCard = () => {
    if (isClientPortal) {
      onRequestAddition?.(isCatalogDept ? 'Catalog Item' : 'Menu Item', cap.title || '');
      return;
    }
    setFormData((prev: any) => ({
      ...prev,
      gallery_items: [
        {
          id: `card-${Date.now()}`,
          imageUrl: '',
          title: '',
          description: '',
          price: '',
          category: cap.title,
          isVisible: true,
        },
        ...(prev.gallery_items || []),
      ],
    }));
  };

  const currentAvailability = isGlobalMenu
    ? cap.price || copy.DIRECTORY.ALL_DAY_DEFAULT
    : cap.price || '';

  return (
    <div className="flex flex-col rounded-xl bg-zinc-950 border border-zinc-800/90 overflow-hidden shadow-lg">
      <CategoryFocusHeader
        title={cap.title || ''}
        displayNumber={displayNumber}
        totalPackages={totalPackages}
        backLabel={blueprint.primaryToggleLabel}
        tabs={tabs}
        activeTab={effectiveTab}
        isClientPortal={isClientPortal}
        onSelectTab={setFocusTab}
        onBack={onBack}
        onPrev={onPrev}
        onNext={onNext}
        onRemove={isClientPortal ? () => {} : onRemove}
      />

      <div className="p-4 space-y-4">
        {effectiveTab === 'pitch' && (
          <div className="space-y-4 animate-in fade-in duration-150">
            {!isClientPortal && isHub && !isAlaCarte && (
              <DepartmentModePicker
                value={deptDisplayMode}
                onChange={(mode) => updateField('displayMode', mode)}
              />
            )}

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block">
                {isHub
                  ? fCopy.DEPT_NAME_LABEL
                  : isGlobalMenu
                    ? fCopy.CATEGORY_NAME_LABEL
                    : fCopy.SERVICE_NAME_LABEL}
              </label>
              <input
                type="text"
                value={cap.title || ''}
                onChange={(e) => updateTitle(e.target.value)}
                placeholder={isAlaCarte ? copy.ADDON_NAME_PLACEHOLDER : blueprint.titlePlaceholder}
                className="w-full bg-zinc-900/70 border border-zinc-800 rounded-lg px-3 py-2.5 text-xs text-white font-bold outline-none focus:border-cyan-500 transition-colors"
              />
            </div>

            {isGlobalMenu ? (
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block">
                  {fCopy.AVAILABILITY_LABEL}
                </label>
                <div className="relative">
                  <select
                    value={currentAvailability}
                    onChange={(e) => updateField('price', e.target.value)}
                    className="w-full bg-zinc-900/70 border border-zinc-800 rounded-lg pl-3 pr-8 py-2.5 text-xs font-bold text-emerald-400 outline-none focus:border-emerald-500 transition-colors appearance-none cursor-pointer"
                  >
                    {copy.AVAILABILITY_OPTIONS.map((opt: string) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={13}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-emerald-500/60 pointer-events-none"
                  />
                </div>
              </div>
            ) : !isHub ? (
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block">
                  {fCopy.PRICE_LABEL}
                </label>
                <input
                  type="text"
                  value={cap.price === copy.DIRECTORY.ALL_DAY_DEFAULT ? '' : cap.price || ''}
                  onChange={(e) => updateField('price', e.target.value)}
                  placeholder={blueprint.pricePlaceholder}
                  className="w-full bg-zinc-900/70 border border-zinc-800 rounded-lg px-3 py-2.5 text-xs text-fuchsia-400 font-bold outline-none focus:border-fuchsia-500 transition-colors"
                />
              </div>
            ) : null}

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block">
                {fCopy.OVERVIEW_LABEL}
              </label>
              <textarea
                value={cap.description || ''}
                onChange={(e) => updateField('description', e.target.value)}
                placeholder={copy.SHORT_DESC_PLACEHOLDER}
                rows={4}
                className="w-full bg-zinc-900/70 border border-zinc-800 rounded-lg px-3 py-2.5 text-xs text-zinc-200 leading-relaxed outline-none focus:border-cyan-500 transition-colors resize-none"
              />
            </div>

            {!isAlaCarte && (
              <LinkedPoliciesBar
                categoryTitle={cap.title}
                operationalTerms={formData.operational_terms}
              />
            )}
          </div>
        )}

        {effectiveTab === 'cards' && isCardEditorMode && (
          <div className="space-y-3 animate-in fade-in duration-150">
            <div className="flex items-center justify-between">
              <label className="text-[10px] font-bold text-fuchsia-400 uppercase tracking-widest flex items-center gap-1.5">
                <ImageIcon size={12} />{' '}
                {isCatalogDept ? fCopy.CATALOG_ITEMS_LABEL : copy.MENU_CARDS_LABEL} (
                {categoryImages.length})
              </label>
              <button
                type="button"
                onClick={addBlankCard}
                className="text-[10px] font-bold text-zinc-300 hover:text-fuchsia-300 bg-fuchsia-500/10 border border-fuchsia-500/25 px-2.5 py-1 rounded-lg uppercase tracking-wider flex items-center gap-1 transition-colors cursor-pointer"
              >
                {isClientPortal ? <Send size={11} /> : <Plus size={11} />}
                {isClientPortal
                  ? 'Request Item'
                  : isCatalogDept
                    ? fCopy.ADD_ITEM_BTN
                    : copy.ADD_BLANK_CARD_BTN}
              </button>
            </div>

            {categoryImages.length === 0 ? (
              <p className="text-xs text-zinc-500 italic py-4 text-center border border-dashed border-zinc-800 rounded-xl">
                {isCatalogDept ? fCopy.EMPTY_CATALOG_ITEMS : copy.EMPTY_MENU_CARDS}
              </p>
            ) : (
              <div className="space-y-2.5">
                {categoryImages.map((img: any, i: number) => (
                  <MenuCardEditor
                    key={img.id || `gal-${i}`}
                    img={img}
                    index={i}
                    categoryImagesCount={categoryImages.length}
                    localCaps={localCaps}
                    isMenuMode={true}
                    isClientPortal={isClientPortal}
                    formData={formData}
                    setFormData={setFormData}
                    onReload={onReload}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {!isGlobalMenu &&
          !isAlaCarte &&
          (effectiveTab === 'highlights' ||
            effectiveTab === 'inquiry' ||
            effectiveTab === 'photos') && (
            <StandardCategoryFields
              cap={cap}
              storefrontId={formData.id}
              galleryItems={formData.gallery_items || []}
              isClientPortal={isClientPortal}
              onRequestAddition={onRequestAddition}
              setFormData={setFormData}
              blueprint={blueprint}
              onUpdateField={updateField}
              activeSection={effectiveTab}
            />
          )}
      </div>
    </div>
  );
}
