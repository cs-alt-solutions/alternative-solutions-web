/* src/components/dashboard/storefronts/editor/media/HubCommerceSettings.tsx */
'use client';

import React from 'react';
import { ShoppingBag, ExternalLink } from 'lucide-react';
import { EDITOR_WORKSPACE_COPY } from '@/config/dashboard/editor';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';

interface HubCommerceSettingsProps {
  formData: any;
  setFormData: any;
}

export default function HubCommerceSettings({
  formData,
  setFormData,
}: HubCommerceSettingsProps) {
  if (formData?.engine_mode !== 'hub') return null;

  const copy = EDITOR_WORKSPACE_COPY.CORE_TAB;
  const socialLinks = formData?.social_links || {};
  const isBagEnabled = socialLinks.hub_request_bag === true;
  const isCardCheckoutEnabled = socialLinks.hub_card_checkout_links === true;
  const bagDisclaimer =
    typeof socialLinks.hub_request_bag_disclaimer === 'string'
      ? socialLinks.hub_request_bag_disclaimer
      : '';

  const patchSocial = (patch: Record<string, unknown>) => {
    setFormData((prev: any) => ({
      ...prev,
      social_links: {
        ...(prev.social_links || {}),
        ...patch,
      },
    }));
  };

  return (
    <div className="pt-3 border-t border-zinc-800/80 space-y-3">
      <span className="text-[9px] font-black uppercase tracking-widest text-emerald-400 block">
        {copy.HUB_COMMERCE_HEADING}
      </span>

      <div className="p-2.5 rounded-lg bg-zinc-950 border border-zinc-800 space-y-2">
        <label className="flex items-start justify-between gap-3 cursor-pointer">
          <div className="space-y-0.5 min-w-0">
            <span className="text-[11px] font-bold text-white flex items-center gap-1.5">
              <ShoppingBag size={12} className="text-emerald-400 shrink-0" />
              {copy.HUB_REQUEST_BAG_LABEL}
            </span>
            <p className="text-[10px] text-zinc-500 leading-relaxed">
              {copy.HUB_REQUEST_BAG_HELPER}
            </p>
          </div>
          <input
            type="checkbox"
            checked={isBagEnabled}
            onChange={(e) => patchSocial({ hub_request_bag: e.target.checked })}
            className="mt-0.5 h-4 w-4 accent-emerald-500 cursor-pointer shrink-0"
          />
        </label>

        {isBagEnabled && (
          <div className="pt-2 border-t border-zinc-800/80 space-y-1 animate-in fade-in duration-150">
            <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest block">
              {copy.HUB_BAG_DISCLAIMER_LABEL}
            </label>
            <textarea
              rows={2}
              value={bagDisclaimer}
              onChange={(e) => patchSocial({ hub_request_bag_disclaimer: e.target.value })}
              placeholder={copy.HUB_BAG_DISCLAIMER_PLACEHOLDER}
              className={`${DASHBOARD_UI.EDITOR.INPUT} focus:border-emerald-500 resize-none`}
            />
          </div>
        )}
      </div>

      <label className="p-2.5 rounded-lg bg-zinc-950 border border-zinc-800 flex items-start justify-between gap-3 cursor-pointer">
        <div className="space-y-0.5 min-w-0">
          <span className="text-[11px] font-bold text-white flex items-center gap-1.5">
            <ExternalLink size={12} className="text-cyan-400 shrink-0" />
            {copy.HUB_CARD_CHECKOUT_LABEL}
          </span>
          <p className="text-[10px] text-zinc-500 leading-relaxed">
            {copy.HUB_CARD_CHECKOUT_HELPER}
          </p>
        </div>
        <input
          type="checkbox"
          checked={isCardCheckoutEnabled}
          onChange={(e) => patchSocial({ hub_card_checkout_links: e.target.checked })}
          className="mt-0.5 h-4 w-4 accent-cyan-500 cursor-pointer shrink-0"
        />
      </label>
    </div>
  );
}