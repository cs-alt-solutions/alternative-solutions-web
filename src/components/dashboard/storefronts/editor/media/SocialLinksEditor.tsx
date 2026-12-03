/* src/components/dashboard/storefronts/editor/media/SocialLinksEditor.tsx */
'use client';

import React from 'react';
import {
  Instagram,
  Facebook,
  Twitter,
  Linkedin,
  Send,
  Youtube,
  Sparkles,
  RefreshCw,
} from 'lucide-react';
import { ALT_SOLUTIONS_HQ } from '@/config/agency';
import { EDITOR_WORKSPACE_COPY } from '@/config/dashboard/editor';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';

const SOCIAL_PLATFORMS = [
  { id: 'instagram', icon: Instagram, placeholder: 'instagram' },
  { id: 'facebook', icon: Facebook, placeholder: 'facebook' },
  { id: 'twitter', icon: Twitter, placeholder: 'x / twitter' },
  { id: 'linkedin', icon: Linkedin, placeholder: 'linkedin' },
  { id: 'youtube', icon: Youtube, placeholder: 'youtube' },
  { id: 'telegram', icon: Send, placeholder: 'telegram' },
] as const;

interface SocialLinksEditorProps {
  formData: any;
  setFormData: any;
}

export default function SocialLinksEditor({ formData, setFormData }: SocialLinksEditorProps) {
  const copy = EDITOR_WORKSPACE_COPY.CORE_TAB;

  const handleSocialChange = (platformId: string, value: string) => {
    setFormData((prev: any) => ({
      ...prev,
      social_links: { ...(prev.social_links || {}), [platformId]: value },
    }));
  };

  const handleSyncHQ = () => {
    setFormData((prev: any) => ({
      ...prev,
      social_links: { ...(prev.social_links || {}), ...ALT_SOLUTIONS_HQ },
    }));
  };

  return (
    <div className="pt-3 border-t border-zinc-800/60 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <h4 className={DASHBOARD_UI.EDITOR.LABEL}>{copy.SOCIALS_HEADING}</h4>

        {formData.is_template && (
          <div className="flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded-md w-fit">
            <Sparkles size={10} className="text-emerald-400 shrink-0" />
            <span className="text-[8px] font-black uppercase tracking-widest text-emerald-300">
              {copy.HQ_ROUTING_BADGE}
            </span>
            <button
              type="button"
              onClick={handleSyncHQ}
              title="Sync HQ social handles"
              className="p-0.5 rounded hover:bg-emerald-500/20 text-emerald-400 hover:text-white transition-colors cursor-pointer"
            >
              <RefreshCw size={10} />
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {SOCIAL_PLATFORMS.map((p) => {
          const val = formData.social_links?.[p.id] || '';
          const isHQLink = Boolean(val && Object.values(ALT_SOLUTIONS_HQ).includes(val));

          return (
            <div
              key={p.id}
              className={`flex items-center gap-2 px-2.5 py-1.5 rounded-md bg-zinc-950 border transition-all ${
                isHQLink
                  ? 'border-emerald-500/40 bg-emerald-500/5'
                  : val
                    ? 'border-emerald-500/35'
                    : 'border-zinc-800'
              }`}
            >
              <p.icon
                size={13}
                className={`shrink-0 ${val ? 'text-emerald-400' : 'text-zinc-600'}`}
              />
              <input
                type="text"
                placeholder={p.placeholder}
                value={val}
                onChange={(e) => handleSocialChange(p.id, e.target.value)}
                className={`w-full min-w-0 bg-transparent text-[11px] outline-none font-mono placeholder:text-zinc-700 ${
                  isHQLink ? 'text-emerald-200 font-bold' : 'text-white'
                }`}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}