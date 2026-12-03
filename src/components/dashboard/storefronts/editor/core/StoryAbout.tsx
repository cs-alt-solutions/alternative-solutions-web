/* src/components/dashboard/storefronts/editor/core/StoryAbout.tsx */
'use client';

import React, { useState } from 'react';
import { BookOpen, LayoutTemplate } from 'lucide-react';
import EditorAccordion from '../shared/EditorAccordion';
import { AboutSelector } from './VisualArchitecture/LayoutSelectors';
import { EDITOR_WORKSPACE_COPY, THEME_CONSTRAINTS } from '@/config/dashboard/editor';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';

export default function StoryAbout({
  formData,
  handleChange,
  setFormData,
  allowedLayouts,
  isClientPortal = false,
  embedded = false,
}: {
  formData: any;
  handleChange: any;
  setFormData: any;
  allowedLayouts?: any;
  isClientPortal?: boolean;
  embedded?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const copy = EDITOR_WORKSPACE_COPY.CONTENT_TAB;
  const safeLayouts =
    allowedLayouts || THEME_CONSTRAINTS[formData.theme_style || 'industrial'] || THEME_CONSTRAINTS['industrial'];

  const storyFields = [formData.about_heading, formData.about_bio];
  const progress = Math.round(
    (storyFields.filter((f) => f && f.trim() !== '').length / storyFields.length) * 100
  );

  const content = (
    <div className="space-y-3">
      {!isClientPortal && (
        <div className="pb-3.5 border-b border-zinc-800/70 space-y-2.5">
          <div className="flex items-center gap-1.5 text-rose-400">
            <LayoutTemplate size={11} />
            <span className={DASHBOARD_UI.EDITOR.SUBHEADING}>{copy.STORY_LAYOUT_SUBHEADING}</span>
          </div>
          <AboutSelector formData={formData} setFormData={setFormData} allowedLayouts={safeLayouts} />
        </div>
      )}

      <div className="space-y-1">
        <label className={`${DASHBOARD_UI.EDITOR.LABEL} block`}>{copy.ABOUT_HEADING_LABEL}</label>
        <input
          type="text"
          name="about_heading"
          value={formData.about_heading || ''}
          onChange={handleChange}
          className={`${DASHBOARD_UI.EDITOR.INPUT} focus:border-rose-500`}
          placeholder={copy.ABOUT_HEADING_PLACEHOLDER}
        />
      </div>

      <div className="space-y-1">
        <label className={`${DASHBOARD_UI.EDITOR.LABEL} block`}>{copy.ABOUT_BIO_LABEL}</label>
        <textarea
          name="about_bio"
          value={formData.about_bio || ''}
          onChange={handleChange}
          className={`${DASHBOARD_UI.EDITOR.TEXTAREA} h-28 focus:border-rose-500`}
          placeholder={copy.ABOUT_BIO_PLACEHOLDER}
        />
      </div>
    </div>
  );

  if (embedded) return content;

  return (
    <EditorAccordion
      title={copy.STORY_ACCORDION}
      icon={BookOpen}
      accentColor="rose"
      progress={progress}
      isOpen={isOpen}
      onToggle={() => setIsOpen(!isOpen)}
    >
      {content}
    </EditorAccordion>
  );
}