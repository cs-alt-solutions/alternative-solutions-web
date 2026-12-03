/* src/components/dashboard/storefronts/editor/core/HeroContent.tsx */
'use client';

import React, { useState } from 'react';
import { Type, LayoutTemplate, AlignLeft } from 'lucide-react';
import EditorAccordion from '../shared/EditorAccordion';
import EditorFieldLabel from '../shared/EditorFieldLabel';
import { HeroSelector } from './VisualArchitecture/LayoutSelectors';
import HeroSizingControls from './HeroSizingControls';
import { EDITOR_WORKSPACE_COPY, THEME_CONSTRAINTS } from '@/config/dashboard/editor';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';

export default function HeroContent({
  formData,
  setFormData,
  handleChange,
  allowedLayouts,
  isClientPortal = false,
  embedded = false,
}: {
  formData: any;
  setFormData?: any;
  handleChange: any;
  allowedLayouts?: any;
  isClientPortal?: boolean;
  embedded?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const copy = EDITOR_WORKSPACE_COPY.CONTENT_TAB;
  const safeLayouts =
    allowedLayouts || THEME_CONSTRAINTS[formData.theme_style || 'industrial'] || THEME_CONSTRAINTS['industrial'];

  const isHubMode = formData.engine_mode === 'hub' || formData.content_layout === 'hub';

  const trackedFields = isHubMode
    ? [formData.tagline, formData.subtext]
    : [formData.tagline, formData.subtext, formData.hero_cta];
  const filled = trackedFields.filter((f) => f && f.trim() !== '').length;
  const progress = Math.round((filled / trackedFields.length) * 100);

  const content = (
    <div className="space-y-4">
      {/* SECTION 1: LAYOUT & STYLING */}
      {!isClientPortal && setFormData && (
        <div className="space-y-2.5 pb-3.5 border-b border-zinc-800/70">
          <div className="flex items-center gap-1.5 text-amber-400">
            <LayoutTemplate size={11} />
            <span className={DASHBOARD_UI.EDITOR.SUBHEADING}>{copy.HERO_LAYOUT_SUBHEADING}</span>
          </div>
          <HeroSelector formData={formData} setFormData={setFormData} allowedLayouts={safeLayouts} />
        </div>
      )}

      {/* SECTION 2: FRAMING & SIZING */}
      {!isClientPortal && setFormData && (
        <div className="pb-3.5 border-b border-zinc-800/70">
          <HeroSizingControls formData={formData} setFormData={setFormData} />
        </div>
      )}

      {/* SECTION 3: HERO COPY & CTA */}
      <div className="space-y-3">
        <div className="flex items-center gap-1.5 text-zinc-400">
          <AlignLeft size={11} className="text-amber-400" />
          <span className={DASHBOARD_UI.EDITOR.SUBHEADING}>{copy.HERO_COPY_SUBHEADING}</span>
        </div>

        <div>
          <EditorFieldLabel
            label={copy.TAGLINE_LABEL}
            tooltip={copy.TAGLINE_TOOLTIP}
            accentText="text-amber-400"
          />
          <input
            name="tagline"
            value={formData.tagline || ''}
            onChange={handleChange}
            className={`${DASHBOARD_UI.EDITOR.INPUT} focus:border-amber-500`}
            placeholder={copy.TAGLINE_PLACEHOLDER}
          />
        </div>

        <div>
          <EditorFieldLabel
            label={copy.SUBTEXT_LABEL}
            tooltip={copy.SUBTEXT_TOOLTIP}
            accentText="text-amber-400"
          />
          <textarea
            name="subtext"
            value={formData.subtext || ''}
            onChange={handleChange}
            className={`${DASHBOARD_UI.EDITOR.TEXTAREA} h-20 focus:border-amber-500`}
            placeholder={copy.SUBTEXT_PLACEHOLDER}
          />
        </div>

        {!isHubMode && (
          <div>
            <EditorFieldLabel
              label={copy.HERO_CTA_LABEL}
              tooltip={copy.HERO_CTA_TOOLTIP}
              accentText="text-amber-400"
            />
            <input
              name="hero_cta"
              value={formData.hero_cta || ''}
              onChange={handleChange}
              className={`${DASHBOARD_UI.EDITOR.INPUT} focus:border-amber-500`}
              placeholder={copy.HERO_CTA_PLACEHOLDER}
            />
          </div>
        )}
      </div>
    </div>
  );

  if (embedded) return content;

  return (
    <EditorAccordion
      title={copy.HERO_ACCORDION}
      icon={Type}
      accentColor="amber"
      progress={progress}
      isOpen={isOpen}
      onToggle={() => setIsOpen(!isOpen)}
    >
      {content}
    </EditorAccordion>
  );
}