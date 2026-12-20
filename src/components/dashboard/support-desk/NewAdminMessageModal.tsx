/* src/components/dashboard/support-desk/NewAdminMessageModal.tsx */
'use client';

import React, { useState } from 'react';
import { X, Send, Loader2, AlertTriangle } from 'lucide-react';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';
import { SUPPORT_DESK_V2_COPY } from '@/config/dashboard/supportDesk';
import { createAdminSupportTicket } from '@/app/actions/support';

interface StorefrontOption {
  id: string;
  business_name: string;
  status?: string | null;
}

interface NewAdminMessageModalProps {
  isOpen: boolean;
  storefronts: StorefrontOption[];
  defaultStorefrontId?: string | null;
  onClose: () => void;
  onCreated: (ticket: any) => void;
}

export default function NewAdminMessageModal({
  isOpen,
  storefronts,
  defaultStorefrontId,
  onClose,
  onCreated,
}: NewAdminMessageModalProps) {
  const copy = SUPPORT_DESK_V2_COPY.NEW_MODAL;
  const [storefrontId, setStorefrontId] = useState(defaultStorefrontId || '');
  const [category, setCategory] = useState<string>(copy.CATEGORIES[0]);
  const [topic, setTopic] = useState('');
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  React.useEffect(() => {
    if (isOpen) {
      setStorefrontId(defaultStorefrontId || '');
      setCategory(copy.CATEGORIES[0]);
      setTopic('');
      setMessage('');
      setErrorMsg(null);
    }
  }, [isOpen, defaultStorefrontId, copy.CATEGORIES]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSending(true);
    setErrorMsg(null);

    const res = await createAdminSupportTicket({
      storefrontId,
      category,
      topic,
      message,
    });

    setIsSending(false);

    if (!res.success || !res.ticket) {
      setErrorMsg(res.error || 'Failed to send message.');
      return;
    }

    onCreated(res.ticket);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-zinc-950 border border-zinc-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
        <div className="px-5 py-4 border-b border-zinc-800 bg-zinc-900/60 flex items-center justify-between">
          <div>
            <h2 className={`${DASHBOARD_UI.TEXT.SECTION_TITLE} flex items-center gap-2`}>
              <Send size={13} className="text-cyan-400" />
              {copy.TITLE}
            </h2>
            <p className={`${DASHBOARD_UI.TEXT.BODY_MUTED} mt-0.5`}>{copy.SUBTITLE}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-zinc-500 hover:text-white transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center gap-2 text-xs text-rose-300">
              <AlertTriangle size={14} className="text-rose-400 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className={DASHBOARD_UI.TEXT.EYEBROW}>{copy.CLIENT_LABEL}</label>
              <select
                required
                value={storefrontId}
                onChange={(e) => setStorefrontId(e.target.value)}
                className={DASHBOARD_UI.CONTROL.SELECT}
              >
                <option value="">{copy.CLIENT_PLACEHOLDER}</option>
                {storefronts.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.business_name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className={DASHBOARD_UI.TEXT.EYEBROW}>{copy.CATEGORY_LABEL}</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={DASHBOARD_UI.CONTROL.SELECT}
              >
                {copy.CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className={DASHBOARD_UI.TEXT.EYEBROW}>{copy.TOPIC_LABEL}</label>
            <input
              type="text"
              required
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder={copy.TOPIC_PLACEHOLDER}
              className={DASHBOARD_UI.CONTROL.INPUT}
            />
          </div>

          <div className="space-y-1.5">
            <label className={DASHBOARD_UI.TEXT.EYEBROW}>{copy.MESSAGE_LABEL}</label>
            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={copy.MESSAGE_PLACEHOLDER}
              className={`${DASHBOARD_UI.CONTROL.INPUT} font-sans resize-none leading-relaxed`}
            />
          </div>

          <div className="pt-3 border-t border-zinc-800 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className={DASHBOARD_UI.CONTROL.BTN_SECONDARY}
            >
              {copy.CANCEL_BTN}
            </button>
            <button
              type="submit"
              disabled={isSending || !storefrontId || !topic.trim() || !message.trim()}
              className={DASHBOARD_UI.CONTROL.BTN_PRIMARY}
            >
              {isSending ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}
              <span>{isSending ? copy.SUBMITTING_BTN : copy.SUBMIT_BTN}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
