/* src/components/dashboard/storefronts/editor/core/LeadCapture.tsx */
'use client';

import React, { useState } from 'react';
import { MessageSquareText, Star } from 'lucide-react';
import EditorAccordion from '../shared/EditorAccordion';
import EditorFieldLabel from '../shared/EditorFieldLabel';
import { EDITOR_WORKSPACE_COPY } from '@/config/dashboard/editor';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';

export default function LeadCapture({
  formData,
  setFormData,
  handleChange,
  embedded = false,
}: {
  formData: any;
  setFormData: any;
  handleChange?: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  embedded?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const copy = EDITOR_WORKSPACE_COPY.CONTENT_TAB;
  const selectedInquiries = formData.lead_inquiry_types || copy.STANDARD_INQUIRY_TYPES.slice(0, 2);
  const socialLinks = formData.social_links || {};
  const isHubMode = formData.engine_mode === 'hub' || formData.content_layout === 'hub';

  const onInputChange =
    handleChange ||
    ((e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { name, value } = e.target;
      setFormData((prev: any) => ({ ...prev, [name]: value }));
    });

  const updateSocialMeta = (key: string, value: string | boolean) => {
    setFormData((prev: any) => ({
      ...prev,
      social_links: {
        ...(prev.social_links || {}),
        [key]: value,
      },
    }));
  };

  const toggleInquiryType = (type: string) => {
    const updated = selectedInquiries.includes(type)
      ? selectedInquiries.filter((t: string) => t !== type)
      : [...selectedInquiries, type];
    setFormData((prev: any) => ({ ...prev, lead_inquiry_types: updated }));
  };

  const progress = selectedInquiries.length > 0 ? 100 : 0;

  const content = (
    <div className="space-y-4">
      {/* BOTTOM CONTACT / REVIEW BANNER COPY */}
      <div className="space-y-3 pb-4 border-b border-zinc-800/70">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-end">
          <div>
            <EditorFieldLabel
              label={copy.CONTACT_HEADING_LABEL}
              tooltip={copy.CONTACT_HEADING_TOOLTIP}
              accentText="text-fuchsia-400"
            />
            <input
              name="primary_cta"
              value={formData.primary_cta || ''}
              onChange={onInputChange}
              className={`${DASHBOARD_UI.EDITOR.INPUT} focus:border-fuchsia-500`}
              placeholder={
                isHubMode
                  ? copy.HUB_CONTACT_HEADING_PLACEHOLDER || copy.CONTACT_HEADING_PLACEHOLDER
                  : copy.CONTACT_HEADING_PLACEHOLDER
              }
            />
          </div>

          <div>
            <EditorFieldLabel
              label={copy.CONTACT_BTN_LABEL}
              tooltip={copy.CONTACT_BTN_TOOLTIP}
              accentText="text-fuchsia-400"
              alignRight={true}
            />
            <input
              name="secondary_cta"
              value={formData.secondary_cta || ''}
              onChange={onInputChange}
              className={`${DASHBOARD_UI.EDITOR.INPUT} focus:border-fuchsia-500`}
              placeholder={
                isHubMode
                  ? copy.HUB_CONTACT_BTN_PLACEHOLDER || copy.CONTACT_BTN_PLACEHOLDER
                  : copy.CONTACT_BTN_PLACEHOLDER
              }
            />
          </div>
        </div>

        <div>
          <EditorFieldLabel
            label={copy.CONTACT_SUBTEXT_LABEL || 'Bottom Banner Subtext'}
            tooltip={
              copy.CONTACT_SUBTEXT_TOOLTIP ||
              'Short sentence shown beneath the bottom heading. Leave blank for the default.'
            }
            accentText="text-fuchsia-400"
          />
          <textarea
            rows={2}
            value={socialLinks.contact_subtext || ''}
            onChange={(e) => updateSocialMeta('contact_subtext', e.target.value)}
            className={`${DASHBOARD_UI.EDITOR.TEXTAREA} focus:border-fuchsia-500`}
            placeholder={
              copy.CONTACT_SUBTEXT_PLACEHOLDER ||
              'Optional custom subtext for the bottom contact & review section...'
            }
          />
        </div>

        {/* OPTIONAL REVIEW / COMMUNITY CTA */}
        <div className="p-3 rounded-lg bg-zinc-950/70 border border-zinc-800/80 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-zinc-300 uppercase tracking-widest">
              <Star size={11} className="text-fuchsia-400" />
              {copy.REVIEW_CTA_HEADING || 'Review Button (Bottom Strip)'}
            </span>
            <label className="inline-flex items-center gap-1.5 text-[10px] font-mono text-zinc-400 cursor-pointer">
              <input
                type="checkbox"
                checked={!socialLinks.hide_review_cta}
                onChange={(e) => updateSocialMeta('hide_review_cta', !e.target.checked)}
                className="accent-fuchsia-500"
              />
              {copy.REVIEW_SHOW_LABEL || 'Show Button'}
            </label>
          </div>

          {!socialLinks.hide_review_cta && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className={`${DASHBOARD_UI.EDITOR.LABEL} block mb-1`}>
                  {copy.REVIEW_BTN_LABEL || 'Button Label'}
                </label>
                <input
                  type="text"
                  value={socialLinks.review_label || ''}
                  onChange={(e) => updateSocialMeta('review_label', e.target.value)}
                  placeholder={
                    copy.REVIEW_BTN_PLACEHOLDER || 'Auto (e.g., Leave a Review on Facebook)'
                  }
                  className={`${DASHBOARD_UI.EDITOR.INPUT} py-1.5 focus:border-fuchsia-500`}
                />
              </div>
              <div>
                <label className={`${DASHBOARD_UI.EDITOR.LABEL} block mb-1`}>
                  {copy.REVIEW_URL_LABEL || 'Review URL (Optional)'}
                </label>
                <input
                  type="text"
                  value={socialLinks.review_url || ''}
                  onChange={(e) => updateSocialMeta('review_url', e.target.value)}
                  placeholder={
                    copy.REVIEW_URL_PLACEHOLDER || 'Auto-uses Google / Facebook if blank'
                  }
                  className={`${DASHBOARD_UI.EDITOR.INPUT} py-1.5 focus:border-fuchsia-500`}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* FORM ROUTING OPTIONS */}
      <div>
        <EditorFieldLabel
          label={copy.LEAD_LABEL}
          tooltip={copy.LEAD_TOOLTIP}
          accentText="text-fuchsia-400"
        />
        <div className="flex flex-col gap-2 mt-2">
          {copy.STANDARD_INQUIRY_TYPES.map((type: string) => {
            const isChecked = selectedInquiries.includes(type);
            return (
              <button
                key={type}
                type="button"
                onClick={() => toggleInquiryType(type)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-all border text-left ${
                  isChecked
                    ? 'bg-fuchsia-500/10 border-fuchsia-500/30'
                    : 'bg-zinc-950 border-zinc-800 hover:border-zinc-700'
                }`}
              >
                <div
                  className={`w-3.5 h-3.5 rounded flex items-center justify-center border transition-all shrink-0 ${
                    isChecked ? 'bg-fuchsia-500 border-fuchsia-500' : 'bg-black border-zinc-600'
                  }`}
                >
                  {isChecked && <div className="w-1.5 h-1.5 bg-black rounded-sm" />}
                </div>
                <span
                  className={`text-[11px] font-bold uppercase tracking-wider ${
                    isChecked ? 'text-fuchsia-400' : 'text-zinc-400'
                  }`}
                >
                  {type}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  if (embedded) return content;

  return (
    <EditorAccordion
      title={copy.LEAD_ACCORDION}
      icon={MessageSquareText}
      accentColor="fuchsia"
      progress={progress}
      isOpen={isOpen}
      onToggle={() => setIsOpen(!isOpen)}
    >
      {content}
    </EditorAccordion>
  );
}