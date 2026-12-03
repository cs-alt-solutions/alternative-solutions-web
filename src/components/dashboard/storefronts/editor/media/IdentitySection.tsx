/* src/components/dashboard/storefronts/editor/media/IdentitySection.tsx */
'use client';

import React from 'react';
import { Store, Link as LinkIcon, Mail, Phone, Tag, ChevronDown } from 'lucide-react';
import { STOREFRONT_EDITOR_COPY } from '@/config/dashboard';
import { EDITOR_WORKSPACE_COPY } from '@/config/dashboard/editor';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';
import EditorAccordion from '../shared/EditorAccordion';
import MediaTooltipLabel from './MediaTooltipLabel';

function formatPhoneInput(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 10);
  if (digits.length === 0) return '';
  if (digits.length <= 3) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}

interface IdentitySectionProps {
  formData: any;
  setFormData?: any;
  isClientPortal: boolean;
  isOpen: boolean;
  onToggle: () => void;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
}

export default function IdentitySection({
  formData,
  setFormData,
  isClientPortal,
  isOpen,
  onToggle,
  onChange,
}: IdentitySectionProps) {
  const copy = EDITOR_WORKSPACE_COPY.CORE_TAB;
  const fields = [formData.business_name, formData.slug, formData.contact_email];
  const progress = Math.round(
    (fields.filter((f) => f && String(f).trim() !== '').length / 3) * 100
  );

  const publicPhone = formData.social_links?.public_phone || '';

  const handlePhoneChange = (value: string) => {
    if (!setFormData) return;
    // Allow smooth backspacing past auto-inserted punctuation
    const isDeletingPunctuation =
      value.length < publicPhone.length &&
      value.replace(/\D/g, '') === publicPhone.replace(/\D/g, '');

    const rawDigits = value.replace(/\D/g, '');
    const formatted = isDeletingPunctuation
      ? formatPhoneInput(rawDigits.slice(0, -1))
      : formatPhoneInput(value);

    setFormData((prev: any) => ({
      ...prev,
      social_links: {
        ...(prev.social_links || {}),
        public_phone: formatted,
      },
    }));
  };

  return (
    <EditorAccordion
      title={copy.IDENTITY_HEADING}
      icon={Store}
      accentColor="cyan"
      progress={progress}
      isOpen={isOpen}
      onToggle={onToggle}
    >
      <div className="space-y-2.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <MediaTooltipLabel label={copy.BUSINESS_NAME_LABEL} />
            <input
              name="business_name"
              value={formData.business_name || ''}
              onChange={onChange}
              className={`${DASHBOARD_UI.EDITOR.INPUT} focus:border-cyan-500`}
              placeholder={copy.BUSINESS_NAME_PLACEHOLDER}
            />
          </div>

          <div>
            <MediaTooltipLabel label={copy.SLUG_LABEL} icon={LinkIcon} iconColor="text-cyan-500/70" />
            <input
              name="slug"
              value={formData.slug || ''}
              onChange={onChange}
              disabled={isClientPortal}
              className={`${DASHBOARD_UI.EDITOR.INPUT} text-cyan-400 font-mono focus:border-cyan-500 disabled:opacity-50`}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <MediaTooltipLabel label={copy.EMAIL_LABEL} icon={Mail} iconColor="text-cyan-500/70" />
            <input
              name="contact_email"
              value={formData.contact_email || ''}
              onChange={onChange}
              className={`${DASHBOARD_UI.EDITOR.INPUT} focus:border-cyan-500`}
              placeholder={copy.EMAIL_PLACEHOLDER}
            />
          </div>

          <div>
            <MediaTooltipLabel
              label={copy.PHONE_LABEL}
              icon={Phone}
              iconColor="text-cyan-500/70"
              tooltip={copy.PHONE_TOOLTIP}
              tooltipColor="text-cyan-400"
            />
            <input
              type="tel"
              inputMode="numeric"
              value={publicPhone}
              onChange={(e) => handlePhoneChange(e.target.value)}
              className={`${DASHBOARD_UI.EDITOR.INPUT} font-mono focus:border-cyan-500`}
              placeholder={copy.PHONE_PLACEHOLDER}
            />
          </div>
        </div>

        {!isClientPortal && (
          <div>
            <MediaTooltipLabel label={copy.INDUSTRY_LABEL} icon={Tag} iconColor="text-cyan-500/70" />
            <div className="relative">
              <select
                name="industry_tag"
                value={formData.industry_tag || 'General'}
                onChange={onChange}
                className={`${DASHBOARD_UI.EDITOR.INPUT} pr-7 focus:border-cyan-500 appearance-none cursor-pointer`}
              >
                {STOREFRONT_EDITOR_COPY.INDUSTRIES?.map((category: any) => (
                  <option key={category.id} value={category.id} className="bg-zinc-900 text-white">
                    {category.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={12}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none"
              />
            </div>
          </div>
        )}
      </div>
    </EditorAccordion>
  );
}