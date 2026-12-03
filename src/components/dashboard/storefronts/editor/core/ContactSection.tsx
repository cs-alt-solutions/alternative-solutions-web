/* src/components/dashboard/storefronts/editor/core/ContactSection.tsx */
'use client';

import React, { useState } from 'react';
import { MousePointerClick } from 'lucide-react';
import EditorAccordion from '../shared/EditorAccordion';
import EditorFieldLabel from '../shared/EditorFieldLabel';
import { EDITOR_WORKSPACE_COPY } from '@/config/dashboard/editor';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';

export default function ContactSection({
  formData,
  handleChange,
  embedded = false,
}: {
  formData: any;
  handleChange: any;
  embedded?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const copy = EDITOR_WORKSPACE_COPY.CONTENT_TAB;
  const isHubMode = formData.engine_mode === 'hub' || formData.content_layout === 'hub';

  // Department Hub uses per-department titles instead of global Services/Gallery headings
  if (isHubMode) return null;

  const fields = [formData.capabilities_heading, formData.gallery_heading];
  const progress = Math.round(
    (fields.filter((f) => f && f.trim() !== '').length / fields.length) * 100
  );

  const content = (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-end">
      <div>
        <EditorFieldLabel
          label={copy.SERVICES_HEADING_LABEL}
          tooltip={copy.SERVICES_HEADING_TOOLTIP}
          accentText="text-indigo-400"
        />
        <input
          name="capabilities_heading"
          value={formData.capabilities_heading || ''}
          onChange={handleChange}
          className={`${DASHBOARD_UI.EDITOR.INPUT} focus:border-indigo-500`}
          placeholder={copy.SERVICES_HEADING_PLACEHOLDER}
        />
      </div>

      <div>
        <EditorFieldLabel
          label={copy.GALLERY_HEADING_LABEL}
          tooltip={copy.GALLERY_HEADING_TOOLTIP}
          accentText="text-indigo-400"
          alignRight={true}
        />
        <input
          name="gallery_heading"
          value={formData.gallery_heading || ''}
          onChange={handleChange}
          className={`${DASHBOARD_UI.EDITOR.INPUT} focus:border-indigo-500`}
          placeholder={copy.GALLERY_HEADING_PLACEHOLDER}
        />
      </div>
    </div>
  );

  if (embedded) return content;

  return (
    <EditorAccordion
      title={copy.CONTACT_ACCORDION}
      icon={MousePointerClick}
      accentColor="indigo"
      progress={progress}
      isOpen={isOpen}
      onToggle={() => setIsOpen(!isOpen)}
    >
      {content}
    </EditorAccordion>
  );
}