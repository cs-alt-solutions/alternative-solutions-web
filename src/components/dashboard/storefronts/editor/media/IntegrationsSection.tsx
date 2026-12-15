/* src/components/dashboard/storefronts/editor/media/IntegrationsSection.tsx */
'use client';

import React from 'react';
import { Unplug, MapPin, Utensils } from 'lucide-react';
import { EDITOR_WORKSPACE_COPY } from '@/config/dashboard/editor';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';
import EditorAccordion from '../shared/EditorAccordion';
import MediaTooltipLabel from './MediaTooltipLabel';
import SocialLinksEditor from './SocialLinksEditor';
import HubCommerceSettings from './HubCommerceSettings';

interface IntegrationsSectionProps {
  formData: any;
  setFormData: any;
  showOrderingUrl: boolean;
  isOpen: boolean;
  onToggle: () => void;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export default function IntegrationsSection({
  formData,
  setFormData,
  showOrderingUrl,
  isOpen,
  onToggle,
  onChange,
}: IntegrationsSectionProps) {
  const copy = EDITOR_WORKSPACE_COPY.CORE_TAB;

  return (
    <EditorAccordion
      title={copy.INTEGRATIONS_HEADING}
      icon={Unplug}
      accentColor="emerald"
      hidePercentage={true}
      isOpen={isOpen}
      onToggle={onToggle}
    >
      <div className="space-y-3">
        <div>
          <MediaTooltipLabel
            label={copy.MAPS_LABEL}
            icon={MapPin}
            iconColor="text-emerald-500/70"
            tooltip={copy.MAPS_TOOLTIP}
            tooltipColor="text-emerald-400"
          />
          <input
            name="map_embed_url"
            value={formData.map_embed_url || ''}
            onChange={onChange}
            className={`${DASHBOARD_UI.EDITOR.INPUT} focus:border-emerald-500`}
            placeholder={copy.MAPS_PLACEHOLDER}
          />
        </div>

        {showOrderingUrl && (
          <div className="animate-in fade-in slide-in-from-top-1 duration-200">
            <MediaTooltipLabel
              label={copy.ORDERING_LABEL}
              icon={Utensils}
              iconColor="text-emerald-500/70"
              tooltip={copy.ORDERING_TOOLTIP}
              tooltipColor="text-emerald-400"
            />
            <input
              name="ordering_url"
              value={formData.ordering_url || ''}
              onChange={onChange}
              className={`${DASHBOARD_UI.EDITOR.INPUT} focus:border-emerald-500`}
              placeholder={copy.ORDERING_PLACEHOLDER}
            />
          </div>
        )}

        <HubCommerceSettings formData={formData} setFormData={setFormData} />

        <SocialLinksEditor formData={formData} setFormData={setFormData} />
      </div>
    </EditorAccordion>
  );
}