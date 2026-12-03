/* src/components/dashboard/storefronts/editor/core/LeadCapture.tsx */
import React, { useState } from 'react';
import { MessageSquareText, HelpCircle, Star } from 'lucide-react';
import EditorAccordion from '../shared/EditorAccordion';
import { EDITOR_WORKSPACE_COPY } from '@/config/dashboard/editor';

const TooltipLabel = ({
  label,
  tooltip,
  alignRight = false,
}: {
  label: string;
  tooltip: string;
  alignRight?: boolean;
}) => (
  <div className="flex items-center gap-1.5 relative group w-full mb-1">
    <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest truncate">{label}</label>
    <HelpCircle size={11} className="text-zinc-600 hover:text-white cursor-help transition-colors shrink-0" />
    <div
      className={`absolute top-full mt-1.5 ${alignRight ? 'right-0' : 'left-0'} w-48 p-2 bg-zinc-900 border border-zinc-700 rounded-lg shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 pointer-events-none`}
    >
      <p className="text-[10px] text-fuchsia-400 normal-case tracking-normal font-medium leading-relaxed">
        {tooltip}
      </p>
    </div>
  </div>
);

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
            <TooltipLabel label={copy.CONTACT_HEADING_LABEL} tooltip={copy.CONTACT_HEADING_TOOLTIP} />
            <input
              name="primary_cta"
              value={formData.primary_cta || ''}
              onChange={onInputChange}
              className="w-full bg-zinc-950 px-2.5 py-2 rounded-md border border-zinc-800 text-white focus:border-fuchsia-500 outline-none transition-all text-xs placeholder:text-zinc-700"
              placeholder={isHubMode ? 'Have a Question or Worked With Us?' : copy.CONTACT_HEADING_PLACEHOLDER}
            />
          </div>

          <div>
            <TooltipLabel
              label={copy.CONTACT_BTN_LABEL}
              tooltip={copy.CONTACT_BTN_TOOLTIP}
              alignRight={true}
            />
            <input
              name="secondary_cta"
              value={formData.secondary_cta || ''}
              onChange={onInputChange}
              className="w-full bg-zinc-950 px-2.5 py-2 rounded-md border border-zinc-800 text-white focus:border-fuchsia-500 outline-none transition-all text-xs placeholder:text-zinc-700"
              placeholder={isHubMode ? 'Send a Message' : copy.CONTACT_BTN_PLACEHOLDER}
            />
          </div>
        </div>

        <div>
          <TooltipLabel
            label="Bottom Banner Subtext"
            tooltip="Short sentence shown beneath the bottom heading. Leave blank to use the default message."
          />
          <textarea
            rows={2}
            value={socialLinks.contact_subtext || ''}
            onChange={(e) => updateSocialMeta('contact_subtext', e.target.value)}
            className="w-full bg-zinc-950 px-2.5 py-2 rounded-md border border-zinc-800 text-white focus:border-fuchsia-500 outline-none transition-all text-xs placeholder:text-zinc-700 resize-none"
            placeholder="Optional custom subtext for the bottom contact & review section..."
          />
        </div>

        {/* OPTIONAL REVIEW / COMMUNITY CTA (Ideal for Hub & Service Storefronts) */}
        <div className="p-3 rounded-lg bg-zinc-950/70 border border-zinc-800/80 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-zinc-300 uppercase tracking-widest">
              <Star size={11} className="text-fuchsia-400" /> Review Button (Bottom Strip)
            </span>
            <label className="inline-flex items-center gap-1.5 text-[10px] font-mono text-zinc-400 cursor-pointer">
              <input
                type="checkbox"
                checked={!socialLinks.hide_review_cta}
                onChange={(e) => updateSocialMeta('hide_review_cta', !e.target.checked)}
                className="accent-fuchsia-500"
              />
              Show Button
            </label>
          </div>

          {!socialLinks.hide_review_cta && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest block mb-1">
                  Button Label
                </label>
                <input
                  type="text"
                  value={socialLinks.review_label || ''}
                  onChange={(e) => updateSocialMeta('review_label', e.target.value)}
                  placeholder="Auto (e.g., Leave a Review on Facebook)"
                  className="w-full bg-black/50 px-2.5 py-1.5 rounded-md border border-zinc-800 text-white focus:border-fuchsia-500 outline-none text-xs placeholder:text-zinc-700"
                />
              </div>
              <div>
                <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest block mb-1">
                  Review URL (Optional)
                </label>
                <input
                  type="text"
                  value={socialLinks.review_url || ''}
                  onChange={(e) => updateSocialMeta('review_url', e.target.value)}
                  placeholder="Auto-uses Google / Facebook if blank"
                  className="w-full bg-black/50 px-2.5 py-1.5 rounded-md border border-zinc-800 text-white focus:border-fuchsia-500 outline-none text-xs placeholder:text-zinc-700"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* FORM ROUTING OPTIONS */}
      <div>
        <TooltipLabel label={copy.LEAD_LABEL} tooltip={copy.LEAD_TOOLTIP} />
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