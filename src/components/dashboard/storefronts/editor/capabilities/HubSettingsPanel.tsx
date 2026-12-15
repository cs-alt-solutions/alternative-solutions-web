/* src/components/dashboard/storefronts/editor/capabilities/HubSettingsPanel.tsx */
'use client';

import React from 'react';
import { Layers, Smartphone } from 'lucide-react';
import { EDITOR_WORKSPACE_COPY, VISUAL_ARCH_COPY } from '@/config/dashboard/editor';

type HubMobileNavMode = 'vertical' | 'wrapped' | 'swipe';

export default function HubSettingsPanel({
  formData,
  setFormData,
}: {
  formData: any;
  setFormData: any;
}) {
  const servicesCopy = EDITOR_WORKSPACE_COPY.SERVICES_TAB;
  const hubCopy = VISUAL_ARCH_COPY.HUB_SETTINGS;

  const rawMobileNav = formData?.social_links?.hub_mobile_nav;
  const activeMobileNav: HubMobileNavMode =
    rawMobileNav === 'swipe' || rawMobileNav === 'wrapped' || rawMobileNav === 'vertical'
      ? rawMobileNav
      : 'vertical';

  const activeMobileMeta =
    hubCopy.OPTIONS.find((opt) => opt.id === activeMobileNav) || hubCopy.OPTIONS[0];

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
    <div className="p-3 rounded-lg bg-indigo-500/5 border border-indigo-500/20 space-y-3">
      <div className="space-y-1">
        <div className="flex items-center gap-1.5 text-indigo-300">
          <Layers size={11} />
          <span className="text-[9px] font-black uppercase tracking-widest">
            {servicesCopy.HUB_MODE_BADGE}
          </span>
        </div>
        <p className="text-[11px] text-zinc-400 leading-relaxed">
          {servicesCopy.HUB_MODE_HELPER}
        </p>
      </div>

      <div className="pt-2.5 border-t border-indigo-500/15 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[9px] font-black uppercase tracking-widest text-zinc-400 flex items-center gap-1.5">
            <Smartphone size={11} className="text-emerald-400" />
            {hubCopy.MOBILE_TITLE}
          </span>
          <span className="text-[9px] font-mono text-zinc-500">{hubCopy.MOBILE_SUBTITLE}</span>
        </div>

        <div className="grid grid-cols-3 gap-1 p-1 bg-zinc-950 border border-zinc-800 rounded-lg">
          {hubCopy.OPTIONS.map((opt) => {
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
    </div>
  );
}