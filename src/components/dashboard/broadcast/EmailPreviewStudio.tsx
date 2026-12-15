/* src/components/dashboard/broadcast/EmailPreviewStudio.tsx */
'use client';

import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';
import {
  BROADCAST_PAGE_COPY,
  EMAIL_PREVIEW_TEMPLATES,
  EmailPreviewId,
} from '@/config/dashboard/broadcast';
import { renderEmailPreviewHtml, sendTestPreviewEmail } from '@/app/actions/emailPreviews';
import EmailTemplateList from './EmailTemplateList';
import EmailPreviewToolbar from './EmailPreviewToolbar';

export default function EmailPreviewStudio({ defaultTestEmail }: { defaultTestEmail: string }) {
  const copy = BROADCAST_PAGE_COPY.STUDIO;
  const [selectedId, setSelectedId] = useState<EmailPreviewId>(EMAIL_PREVIEW_TEMPLATES[0].id);
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [html, setHtml] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [testEmail, setTestEmail] = useState(defaultTestEmail);
  const [isSending, setIsSending] = useState(false);
  const [sendFeedback, setSendFeedback] = useState('');
  const [copied, setCopied] = useState(false);

  const activeIndex = Math.max(
    0,
    EMAIL_PREVIEW_TEMPLATES.findIndex((t) => t.id === selectedId)
  );
  const activeMeta = EMAIL_PREVIEW_TEMPLATES[activeIndex] || EMAIL_PREVIEW_TEMPLATES[0];

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setErrorMsg('');
    setSendFeedback('');

    renderEmailPreviewHtml(selectedId).then((res) => {
      if (!active) return;
      if (res.success && res.html) setHtml(res.html);
      else setErrorMsg(res.error || copy.ERROR_FALLBACK);
      setIsLoading(false);
    });

    return () => {
      active = false;
    };
  }, [selectedId, copy.ERROR_FALLBACK]);

  const stepTemplate = (delta: number) => {
    const nextIdx = (activeIndex + delta + EMAIL_PREVIEW_TEMPLATES.length) % EMAIL_PREVIEW_TEMPLATES.length;
    setSelectedId(EMAIL_PREVIEW_TEMPLATES[nextIdx].id);
  };

  const handleSendTest = async () => {
    setIsSending(true);
    setSendFeedback('');
    setErrorMsg('');
    const res = await sendTestPreviewEmail(selectedId, testEmail);
    setIsSending(false);
    if (res.success) setSendFeedback(`${copy.SENT_PREFIX} ${res.recipient}`);
    else setErrorMsg(res.error || copy.ERROR_FALLBACK);
  };

  const handleCopyHtml = async () => {
    if (!html) return;
    await navigator.clipboard.writeText(html);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
      <EmailTemplateList selectedId={selectedId} onSelect={setSelectedId} />

      <section className={`xl:col-span-8 xl:sticky xl:top-6 ${DASHBOARD_UI.PANEL_FLUSH} flex flex-col`}>
        <EmailPreviewToolbar
          meta={activeMeta}
          activeIndex={activeIndex}
          totalCount={EMAIL_PREVIEW_TEMPLATES.length}
          viewport={viewport}
          testEmail={testEmail}
          isLoading={isLoading}
          isSending={isSending}
          copied={copied}
          hasHtml={Boolean(html)}
          sendFeedback={sendFeedback}
          errorMsg={errorMsg}
          onPrev={() => stepTemplate(-1)}
          onNext={() => stepTemplate(1)}
          onViewportChange={setViewport}
          onTestEmailChange={setTestEmail}
          onSendTest={handleSendTest}
          onCopyHtml={handleCopyHtml}
        />

        <div className="bg-zinc-950/90 p-4 md:p-6 min-h-170 flex justify-center items-start overflow-auto">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center gap-3 text-zinc-500 py-32">
              <Loader2 size={24} className="animate-spin text-cyan-400" />
              <span className={DASHBOARD_UI.TEXT.META}>{copy.LOADING_TEXT}</span>
            </div>
          ) : viewport === 'mobile' ? (
            <div className="w-97.5 max-w-full rounded-3xl border-4 border-zinc-800 bg-black p-2 shadow-2xl">
              <div className="w-20 h-1 bg-zinc-800 rounded-full mx-auto mb-2" />
              <iframe
                key={`${selectedId}-mobile`}
                srcDoc={html}
                title={activeMeta.label}
                className="w-full h-180 rounded-2xl bg-black border border-zinc-900"
              />
            </div>
          ) : (
            <iframe
              key={`${selectedId}-desktop`}
              srcDoc={html}
              title={activeMeta.label}
              className="w-full h-180 rounded-xl bg-black border border-zinc-800 shadow-2xl"
            />
          )}
        </div>
      </section>
    </div>
  );
}