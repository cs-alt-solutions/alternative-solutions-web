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

interface EmailPreviewToolbarProps {
  meta: EmailPreviewMeta;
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
  onPrev: () => void;
  onNext: () => void;
  onViewportChange: (v: 'desktop' | 'mobile') => void;
  onTestEmailChange: (v: string) => void;
  onSendTest: () => void;
  onCopyHtml: () => void;
}

export default function EmailPreviewToolbar({
  meta, activeIndex, totalCount, viewport, testEmail, isLoading, isSending,
  copied, hasHtml, sendFeedback, errorMsg, onPrev, onNext,
  onViewportChange, onTestEmailChange, onSendTest, onCopyHtml,
}: EmailPreviewToolbarProps) {
  const copy = BROADCAST_PAGE_COPY.STUDIO;

  return (
    <div className="p-4 border-b border-zinc-800/70 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex items-center bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden shrink-0">
            <button
              type="button"
              onClick={onPrev}
              title={copy.PREV_TEMPLATE_TITLE}
              className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800 cursor-pointer"
            >
              <ChevronLeft size={14} />
            </button>
            <span className="px-2 text-[10px] font-mono text-zinc-400">
              {activeIndex + 1}/{totalCount}
            </span>
            <button
              type="button"
              onClick={onNext}
              title={copy.NEXT_TEMPLATE_TITLE}
              className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800 cursor-pointer"
            >
              <ChevronRight size={14} />
            </button>
          </div>

          <div className="min-w-0">
            <h2 className={`${DASHBOARD_UI.TEXT.BODY} truncate`}>{meta.label}</h2>
            <p className={`${DASHBOARD_UI.TEXT.META} truncate`}>
              {copy.SUBJECT_LABEL} <span className="text-zinc-200">{meta.subject}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center bg-zinc-900 border border-zinc-800 rounded-xl p-0.5">
            <button
              type="button"
              onClick={() => onViewportChange('desktop')}
              className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer ${
                viewport === 'desktop' ? 'bg-zinc-800 text-cyan-400' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <Monitor size={12} /> {copy.DESKTOP_BTN}
            </button>
            <button
              type="button"
              onClick={() => onViewportChange('mobile')}
              className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer ${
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
            className={DASHBOARD_UI.CONTROL.BTN_SECONDARY}
          >
            {copied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
            <span>{copied ? copy.COPIED_BTN : copy.COPY_HTML_BTN}</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-2 border-t border-zinc-800/60">
        <input
          type="email"
          value={testEmail}
          onChange={(e) => onTestEmailChange(e.target.value)}
          placeholder={copy.TEST_INPUT_PLACEHOLDER}
          className={`${DASHBOARD_UI.CONTROL.INPUT} sm:flex-1`}
        />
        <button
          type="button"
          onClick={onSendTest}
          disabled={isSending || isLoading}
          className={`${DASHBOARD_UI.CONTROL.BTN_PRIMARY} shrink-0`}
        >
          {isSending ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}
          <span>{isSending ? copy.SENDING_BTN : copy.SEND_TEST_BTN}</span>
        </button>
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