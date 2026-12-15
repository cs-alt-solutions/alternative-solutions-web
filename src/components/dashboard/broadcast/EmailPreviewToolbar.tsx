/* src/components/dashboard/broadcast/EmailPreviewToolbar.tsx */
'use client';

import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Monitor,
  Smartphone,
  Send,
  Copy,
  Check,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';
import { BROADCAST_PAGE_COPY, EmailPreviewMeta } from '@/config/dashboard/broadcast';
import { EmailPreviewPersona, formatPreviewSubject } from '@/config/dashboard/broadcastPersonas';

interface EmailPreviewToolbarProps {
  meta: EmailPreviewMeta;
  activePersona: EmailPreviewPersona;
  fakePersonas: EmailPreviewPersona[];
  storefrontPersonas: EmailPreviewPersona[];
  activeIndex: number;
  totalCount: number;
  viewport: 'desktop' | 'mobile';
  testEmail: string;
  isLoading: boolean;
  isSending: boolean;
  copied: boolean;
  hasHtml: boolean;
  sendFeedback: string;
  errorMsg: string;
  onSelectPersona: (id: string) => void;
  onPrev: () => void;
  onNext: () => void;
  onViewportChange: (v: 'desktop' | 'mobile') => void;
  onTestEmailChange: (v: string) => void;
  onSendTest: () => void;
  onCopyHtml: () => void;
}

export default function EmailPreviewToolbar({
  meta, activePersona, fakePersonas, storefrontPersonas, activeIndex, totalCount,
  viewport, testEmail, isLoading, isSending, copied, hasHtml, sendFeedback, errorMsg,
  onSelectPersona, onPrev, onNext, onViewportChange, onTestEmailChange, onSendTest, onCopyHtml,
}: EmailPreviewToolbarProps) {
  const copy = BROADCAST_PAGE_COPY.STUDIO;
  const resolvedSubject = formatPreviewSubject(meta.subject, activePersona.businessName);

  return (
    <div className="px-4 py-3 border-b border-zinc-800/70 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex items-center bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden shrink-0">
            <button
              type="button"
              onClick={onPrev}
              title={copy.PREV_TEMPLATE_TITLE}
              className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800 cursor-pointer"
            >
              <ChevronLeft size={13} />
            </button>
            <span className="px-1.5 text-[10px] font-mono text-zinc-400">
              {activeIndex + 1}/{totalCount}
            </span>
            <button
              type="button"
              onClick={onNext}
              title={copy.NEXT_TEMPLATE_TITLE}
              className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800 cursor-pointer"
            >
              <ChevronRight size={13} />
            </button>
          </div>
          <h2 className={`${DASHBOARD_UI.TEXT.BODY} truncate`}>{meta.label}</h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <select
            aria-label={copy.PREVIEW_AS_LABEL}
            value={activePersona.id}
            onChange={(e) => onSelectPersona(e.target.value)}
            className="bg-zinc-900 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-[11px] font-mono text-cyan-300 focus:border-cyan-500 outline-none cursor-pointer max-w-48"
          >
            <optgroup label={copy.GROUP_FAKE_PERSONAS}>
              {fakePersonas.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </optgroup>
            {storefrontPersonas.length > 0 && (
              <optgroup label={copy.GROUP_LIVE_STOREFRONTS}>
                {storefrontPersonas.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </optgroup>
            )}
          </select>

          <div className="flex items-center bg-zinc-900 border border-zinc-800 rounded-xl p-0.5">
            <button
              type="button"
              onClick={() => onViewportChange('desktop')}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer ${
                viewport === 'desktop' ? 'bg-zinc-800 text-cyan-400' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <Monitor size={12} /> {copy.DESKTOP_BTN}
            </button>
            <button
              type="button"
              onClick={() => onViewportChange('mobile')}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer ${
                viewport === 'mobile' ? 'bg-zinc-800 text-cyan-400' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <Smartphone size={12} /> {copy.MOBILE_BTN}
            </button>
          </div>

          <button
            type="button"
            onClick={onCopyHtml}
            disabled={!hasHtml || isLoading}
            className="flex items-center gap-1.5 bg-zinc-900/80 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 py-1.5 px-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer disabled:opacity-50"
          >
            {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
            <span>{copied ? copy.COPIED_BTN : copy.COPY_HTML_BTN}</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 pt-2 border-t border-zinc-800/60">
        <p className={`${DASHBOARD_UI.TEXT.META} truncate min-w-0`}>
          {copy.SUBJECT_LABEL} <span className="text-zinc-200">{resolvedSubject}</span>
        </p>

        <div className="flex items-center gap-1.5 shrink-0">
          <input
            type="email"
            value={testEmail}
            onChange={(e) => onTestEmailChange(e.target.value)}
            placeholder={copy.TEST_INPUT_PLACEHOLDER}
            className="w-full md:w-56 bg-zinc-900/70 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs font-mono text-zinc-200 focus:text-cyan-400 focus:border-cyan-500 outline-none transition-colors"
          />
          <button
            type="button"
            onClick={onSendTest}
            disabled={isSending || isLoading}
            className="flex items-center gap-1.5 bg-cyan-500/10 hover:bg-cyan-500 hover:text-zinc-950 border border-cyan-500/30 text-cyan-400 py-1.5 px-3 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer disabled:opacity-50 shrink-0"
          >
            {isSending ? <Loader2 size={12} className="animate-spin" /> : <Send size={12} />}
            <span>{isSending ? copy.SENDING_BTN : copy.SEND_TEST_BTN}</span>
          </button>
        </div>
      </div>

      {sendFeedback && <p className="text-xs font-mono text-emerald-400">{sendFeedback}</p>}
      {errorMsg && (
        <p className="text-xs font-mono text-rose-400 flex items-center gap-1.5">
          <AlertCircle size={13} /> {errorMsg}
        </p>
      )}
    </div>
  );
}