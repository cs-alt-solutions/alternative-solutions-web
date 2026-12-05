/* src/components/dashboard/storefronts/editor/core/VisualArchitecture/layouts/ContentLayoutSelector.tsx */
import React, { useState } from 'react';
import { Smartphone } from 'lucide-react';
import { VISUAL_ARCH_COPY, ALL_CONTENTS } from '@/config/dashboard/editor';
import { AdvancedToggle, LayoutOptionCard } from './LayoutCardPrimitives';

const ADVANCED_CONTENT_IDS = ['accordion', 'menu', 'lookbook', 'hub'];

type HubMobileNavMode = 'vertical' | 'wrapped' | 'swipe';

const HUB_MOBILE_OPTIONS: { id: HubMobileNavMode; label: string; hint: string }[] = [
  {
    id: 'vertical',
    label: 'Vertical Stack',
    hint: 'All departments stack cleanly down the page on phones (no side-scroll).',
  },
  {
    id: 'wrapped',
    label: 'Wrapped Tabs',
    hint: 'All department buttons wrap into rows above the active card (no side-scroll).',
  },
  {
    id: 'swipe',
    label: 'Swipe + Menu',
    hint: 'Compact single-row swipe bar with a 3-bar Menu drawer (best for 6+ departments).',
  },
];

export default function ContentLayoutSelector({ formData, setFormData, allowedLayouts }: any) {
  const [showAdvanced, setShowAdvanced] = useState(() =>
    ADVANCED_CONTENT_IDS.includes(formData?.content_layout)
  );
  const handleSelect = (val: string) =>
    setFormData((prev: any) => ({ ...prev, content_layout: val }));
  const isActive = (id: string, isDefault = false) =>
    formData.content_layout === id || (isDefault && !formData.content_layout);
  const L = VISUAL_ARCH_COPY.LAYOUTS.LABELS;

  const isHubSelected =
    formData?.content_layout === 'hub' || formData?.engine_mode === 'hub';

  const rawMobileNav = formData?.social_links?.hub_mobile_nav;
  const activeMobileNav: HubMobileNavMode =
    rawMobileNav === 'swipe' || rawMobileNav === 'wrapped' || rawMobileNav === 'vertical'
      ? rawMobileNav
      : 'vertical';

  const activeMobileMeta =
    HUB_MOBILE_OPTIONS.find((opt) => opt.id === activeMobileNav) || HUB_MOBILE_OPTIONS[0];

  const handleMobileNavSelect = (mode: HubMobileNavMode) => {
    setFormData((prev: any) => ({
      ...prev,
      social_links: {
        ...(prev.social_links || {}),
        hub_mobile_nav: mode,
      },
    }));
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <LayoutOptionCard
          active={isActive('classic', true)}
          disabled={!allowedLayouts.content.includes('classic')}
          label={L.STACKED}
          onClick={() => handleSelect('classic')}
        >
          <div className="w-full h-10 border border-zinc-700 bg-zinc-900 mb-2 flex flex-col p-1 gap-1 rounded">
            <div className="w-full h-2.5 bg-zinc-600 rounded-sm" />
            <div className="w-full h-2.5 bg-zinc-600 rounded-sm" />
          </div>
        </LayoutOptionCard>

        <LayoutOptionCard
          active={isActive('bento')}
          disabled={!allowedLayouts.content.includes('bento')}
          label={L.BENTO}
          onClick={() => handleSelect('bento')}
        >
          <div className="w-full h-10 border border-zinc-700 bg-zinc-900 mb-2 grid grid-cols-2 gap-1 p-1 rounded">
            <div className="w-full h-full bg-fuchsia-500/50 rounded-sm" />
            <div className="w-full h-full bg-zinc-600 rounded-sm" />
            <div className="w-full h-full bg-zinc-600 rounded-sm" />
            <div className="w-full h-full bg-fuchsia-500/50 rounded-sm" />
          </div>
        </LayoutOptionCard>

        <LayoutOptionCard
          active={isActive('sticky')}
          disabled={!allowedLayouts.content.includes('sticky')}
          label={L.STICKY}
          onClick={() => handleSelect('sticky')}
        >
          <div className="w-full h-10 border border-zinc-700 bg-zinc-900 mb-2 flex p-1 gap-1 rounded">
            <div className="w-1/3 h-full bg-fuchsia-500/50 rounded-sm" />
            <div className="w-2/3 h-full flex flex-col gap-0.5">
              <div className="w-full h-1/2 bg-zinc-600 rounded-sm" />
              <div className="w-full h-1/2 bg-zinc-600 rounded-sm" />
            </div>
          </div>
        </LayoutOptionCard>

        <LayoutOptionCard
          active={isActive('editorial')}
          disabled={!allowedLayouts.content.includes('editorial')}
          label={L.EDITORIAL}
          onClick={() => handleSelect('editorial')}
        >
          <div className="w-full h-10 border border-zinc-700 bg-zinc-900 mb-2 flex flex-col items-center justify-center gap-1 rounded">
            <div className="w-3/4 h-1 bg-fuchsia-500/80 rounded-sm" />
            <div className="w-1/2 h-1 bg-zinc-600 rounded-sm" />
            <div className="w-2/3 h-1 bg-zinc-600 rounded-sm" />
          </div>
        </LayoutOptionCard>
      </div>

      {showAdvanced && (
        <div className="grid grid-cols-2 gap-3 mt-3 animate-in fade-in slide-in-from-top-2 duration-200">
          <LayoutOptionCard
            active={isActive('accordion')}
            disabled={!allowedLayouts.content.includes('accordion')}
            label={L.ACCORDION}
            onClick={() => handleSelect('accordion')}
          >
            <div className="w-full h-10 border border-zinc-700 bg-zinc-900 mb-2 flex flex-col p-1 gap-0.5 rounded">
              <div className="w-full h-1.5 bg-fuchsia-500/50 rounded-sm" />
              <div className="w-full h-1 bg-zinc-600 rounded-sm" />
              <div className="w-full h-1 bg-zinc-600 rounded-sm" />
              <div className="w-full h-1 bg-zinc-600 rounded-sm" />
            </div>
          </LayoutOptionCard>

          <LayoutOptionCard
            active={isActive('menu')}
            disabled={!allowedLayouts.content.includes('menu')}
            label={L.MENU}
            onClick={() => handleSelect('menu')}
          >
            <div className="w-full h-10 border border-zinc-700 bg-zinc-900 mb-2 flex flex-col p-1 gap-1 rounded items-center justify-center">
              <div className="w-2/3 h-1.5 bg-fuchsia-500/80 rounded-sm" />
              <div className="w-full flex justify-between gap-1 px-1">
                <div className="w-1/2 h-1 bg-zinc-500 rounded-sm" />
                <div className="w-1/4 h-1 bg-zinc-400 rounded-sm" />
              </div>
              <div className="w-full flex justify-between gap-1 px-1">
                <div className="w-1/2 h-1 bg-zinc-500 rounded-sm" />
                <div className="w-1/4 h-1 bg-zinc-400 rounded-sm" />
              </div>
            </div>
          </LayoutOptionCard>

          <LayoutOptionCard
            active={isActive('lookbook')}
            disabled={!allowedLayouts.content.includes('lookbook')}
            label={L.LOOKBOOK}
            onClick={() => handleSelect('lookbook')}
          >
            <div className="w-full h-10 border border-zinc-700 bg-zinc-900 mb-2 flex p-1 gap-1 rounded items-start justify-center">
              <div className="w-1/2 flex flex-col gap-1">
                <div className="w-full h-6 bg-fuchsia-500/50 rounded-sm" />
                <div className="w-full h-3 bg-zinc-600 rounded-sm" />
              </div>
              <div className="w-1/2 flex flex-col gap-1">
                <div className="w-full h-3 bg-zinc-600 rounded-sm" />
                <div className="w-full h-6 bg-fuchsia-500/50 rounded-sm" />
              </div>
            </div>
          </LayoutOptionCard>

          <LayoutOptionCard
            active={isActive('hub')}
            disabled={!allowedLayouts.content.includes('hub')}
            label={L.HUB}
            onClick={() => handleSelect('hub')}
          >
            <div className="w-full h-10 border border-zinc-700 bg-zinc-900 mb-2 flex p-1 gap-1 rounded items-start justify-center">
              <div className="w-1/3 h-full bg-fuchsia-500/50 rounded-sm" />
              <div className="w-1/3 h-full bg-zinc-600 rounded-sm" />
              <div className="w-1/3 h-full bg-zinc-600 rounded-sm" />
            </div>
          </LayoutOptionCard>
        </div>
      )}

      <AdvancedToggle
        isOpen={showAdvanced}
        onClick={() => setShowAdvanced(!showAdvanced)}
        count={ALL_CONTENTS.length > 4 ? ALL_CONTENTS.length - 4 : 0}
      />

      {/* Department Hub Mobile Layout Selector */}
      {isHubSelected && (
        <div className="pt-3 border-t border-zinc-800/80 space-y-2 animate-in fade-in duration-200">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[9px] font-black uppercase tracking-widest text-zinc-400 flex items-center gap-1.5">
              <Smartphone size={11} className="text-emerald-400" />
              Mobile Hub Layout
            </span>
            <span className="text-[9px] font-mono text-zinc-500">Desktop stays tabbed</span>
          </div>

          <div className="grid grid-cols-3 gap-1 p-1 bg-zinc-950 border border-zinc-800 rounded-lg">
            {HUB_MOBILE_OPTIONS.map((opt) => {
              const selected = activeMobileNav === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleMobileNavSelect(opt.id)}
                  className={`py-1.5 px-1 rounded-md text-[9px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    selected
                      ? 'bg-emerald-500 text-black shadow-sm'
                      : 'text-zinc-500 hover:text-zinc-200'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <p className="text-[10px] text-zinc-500 leading-relaxed">{activeMobileMeta.hint}</p>
        </div>
      )}
    </div>
  );
}