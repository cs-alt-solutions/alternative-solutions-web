/* src/components/dashboard/broadcast/EmailPreviewStudio.tsx */
'use client';

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Loader2 } from 'lucide-react';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';
import {
  BROADCAST_PAGE_COPY,
  EMAIL_PREVIEW_TEMPLATES,
  EmailPreviewId,
} from '@/config/dashboard/broadcast';
import { EmailPreviewPersona, FAKE_PREVIEW_PERSONAS } from '@/config/dashboard/broadcastPersonas';
import { renderEmailPreviewHtml, sendTestPreviewEmail } from '@/app/actions/emailPreviews';
import EmailTemplateList from './EmailTemplateList';
import EmailPreviewToolbar from './EmailPreviewToolbar';

interface EmailPreviewStudioProps {
  defaultTestEmail: string;
  storefrontPersonas?: EmailPreviewPersona[];
}

export default function EmailPreviewStudio({
  defaultTestEmail,
  storefrontPersonas = [],
}: EmailPreviewStudioProps) {
  const copy = BROADCAST_PAGE_COPY.STUDIO;
  const [selectedId, setSelectedId] = useState<EmailPreviewId>(EMAIL_PREVIEW_TEMPLATES[0].id);
  const [selectedPersonaId, setSelectedPersonaId] = useState<string>(FAKE_PREVIEW_PERSONAS[0].id);
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [html, setHtml] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [testEmail, setTestEmail] = useState(defaultTestEmail);
  const [isSending, setIsSending] = useState(false);
  const [sendFeedback, setSendFeedback] = useState('');
  const [copied, setCopied] = useState(false);
  const [iframeHeight, setIframeHeight] = useState(420);

  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const observerCleanupRef = useRef<(() => void) | null>(null);

  const activePersona = useMemo(
    () =>
      [...FAKE_PREVIEW_PERSONAS, ...storefrontPersonas].find((p) => p.id === selectedPersonaId) ||
      FAKE_PREVIEW_PERSONAS[0],
    [selectedPersonaId, storefrontPersonas]
  );

  const activeIndex = Math.max(
    0,
    EMAIL_PREVIEW_TEMPLATES.findIndex((t) => t.id === selectedId)
  );
  const activeMeta = EMAIL_PREVIEW_TEMPLATES[activeIndex] || EMAIL_PREVIEW_TEMPLATES[0];

  const syncIframeHeight = useCallback(() => {
    const iframe = iframeRef.current;
    const doc = iframe?.contentDocument;
    if (!iframe || !doc?.body) return;

    iframe.style.height = '0px';
    const nextHeight = Math.max(280, Math.ceil(doc.body.scrollHeight));
    iframe.style.height = `${nextHeight}px`;
    setIframeHeight(nextHeight);
  }, []);

  useEffect(() => () => observerCleanupRef.current?.(), []);

  useEffect(() => {
    let active = true;
    observerCleanupRef.current?.();
    observerCleanupRef.current = null;
    setIsLoading(true);
    setErrorMsg('');
    setSendFeedback('');

    renderEmailPreviewHtml(selectedId, activePersona).then((res) => {
      if (!active) return;
      if (res.success && res.html) setHtml(res.html);
      else setErrorMsg(res.error || copy.ERROR_FALLBACK);
      setIsLoading(false);
    });

    return () => {
      active = false;
    };
  }, [selectedId, activePersona, copy.ERROR_FALLBACK]);

  const handleIframeLoad = useCallback(() => {
    observerCleanupRef.current?.();
    syncIframeHeight();

    const doc = iframeRef.current?.contentDocument;
    if (!doc?.body) return;

    const ro = new ResizeObserver(() => syncIframeHeight());
    ro.observe(doc.body);

    const images = Array.from(doc.querySelectorAll('img'));
    const onImgLoad = () => syncIframeHeight();
    images.forEach((img) => {
      if (!img.complete) img.addEventListener('load', onImgLoad, { once: true });
    });

    observerCleanupRef.current = () => {
      ro.disconnect();
      images.forEach((img) => img.removeEventListener('load', onImgLoad));
    };
  }, [syncIframeHeight]);

  const stepTemplate = (delta: number) => {
    const nextIdx =
      (activeIndex + delta + EMAIL_PREVIEW_TEMPLATES.length) % EMAIL_PREVIEW_TEMPLATES.length;
    setSelectedId(EMAIL_PREVIEW_TEMPLATES[nextIdx].id);
  };

  const handleSendTest = async () => {
    setIsSending(true);
    setSendFeedback('');
    setErrorMsg('');
    const res = await sendTestPreviewEmail(selectedId, testEmail, activePersona);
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
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
      <EmailTemplateList selectedId={selectedId} onSelect={setSelectedId} />

      <section className={`xl:col-span-8 ${DASHBOARD_UI.PANEL_FLUSH} flex flex-col`}>
        <EmailPreviewToolbar
          meta={activeMeta}
          activePersona={activePersona}
          fakePersonas={FAKE_PREVIEW_PERSONAS}
          storefrontPersonas={storefrontPersonas}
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
          onSelectPersona={setSelectedPersonaId}
          onPrev={() => stepTemplate(-1)}
          onNext={() => stepTemplate(1)}
          onViewportChange={setViewport}
          onTestEmailChange={setTestEmail}
          onSendTest={handleSendTest}
          onCopyHtml={handleCopyHtml}
        />

        <div
          className={`bg-black max-h-[66vh] overflow-y-auto custom-scrollbar flex justify-center items-start ${
            viewport === 'mobile' ? 'p-3' : 'p-0'
          }`}
        >
          {isLoading ? (
            <div className="flex flex-col items-center justify-center gap-3 text-zinc-500 min-h-80">
              <Loader2 size={24} className="animate-spin text-cyan-400" />
              <span className={DASHBOARD_UI.TEXT.META}>{copy.LOADING_TEXT}</span>
            </div>
          ) : viewport === 'mobile' ? (
            <div className="w-97.5 max-w-full rounded-3xl border-4 border-zinc-800 bg-black p-2 shadow-2xl">
              <div className="w-20 h-1 bg-zinc-800 rounded-full mx-auto mb-2" />
              <iframe
                ref={iframeRef}
                key={`${selectedId}-${activePersona.id}-mobile`}
                srcDoc={html}
                title={activeMeta.label}
                scrolling="no"
                onLoad={handleIframeLoad}
                style={{ height: `${iframeHeight}px` }}
                className="w-full rounded-2xl bg-black border border-zinc-900 overflow-hidden block"
              />
            </div>
          ) : (
            <iframe
              ref={iframeRef}
              key={`${selectedId}-${activePersona.id}-desktop`}
              srcDoc={html}
              title={activeMeta.label}
              scrolling="no"
              onLoad={handleIframeLoad}
              style={{ height: `${iframeHeight}px` }}
              className="w-full bg-black border-0 overflow-hidden block"
            />
          )}
        </div>
      </section>
    </div>
  );
}