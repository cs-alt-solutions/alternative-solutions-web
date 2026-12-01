/* src/components/dashboard/ledger/ReceiptModal.tsx */
'use client';

import React, { useEffect, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { Receipt, ExternalLink, X } from 'lucide-react';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';

const emptySubscribe = () => () => {};

interface ReceiptModalProps {
  url: string;
  onClose: () => void;
}

export default function ReceiptModal({ url, onClose }: ReceiptModalProps) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  if (!isClient) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-9999 flex items-center justify-center p-4 sm:p-8 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-zinc-950 border border-zinc-800 w-full max-w-4xl h-[85vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-zinc-800 bg-zinc-900/60">
          <h3 className={`${DASHBOARD_UI.TEXT.SECTION_TITLE} flex items-center gap-2`}>
            <Receipt size={14} className="text-cyan-400" /> Stripe Invoice
          </h3>
          <div className="flex items-center gap-2">
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 text-zinc-400 hover:text-cyan-400 transition-colors bg-zinc-950 rounded-lg border border-zinc-800"
              title="Open in new tab"
            >
              <ExternalLink size={14} />
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close receipt"
              className="p-2 text-zinc-400 hover:text-rose-400 transition-colors bg-zinc-950 rounded-lg border border-zinc-800 cursor-pointer"
            >
              <X size={14} />
            </button>
          </div>
        </div>
        <iframe src={url} title="Stripe Invoice Receipt" className="w-full flex-1 bg-white" />
      </div>
    </div>,
    document.body
  );
}