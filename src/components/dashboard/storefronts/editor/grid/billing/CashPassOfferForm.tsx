/* src/components/dashboard/storefronts/editor/grid/billing/CashPassOfferForm.tsx */
'use client';

import React from 'react';
import { Loader2, Send } from 'lucide-react';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';
import type { CashPassTerm } from '@/utils/portal';

interface CashPassOfferFormProps {
  planTier: 'Standard' | 'Professional';
  term: CashPassTerm;
  personalNote: string;
  isSaving: boolean;
  onPersonalNoteChange: (val: string) => void;
  onSendOffer: () => void;
  onOpenManualWindow: () => void;
}

export default function CashPassOfferForm({
  planTier,
  term,
  personalNote,
  isSaving,
  onPersonalNoteChange,
  onSendOffer,
  onOpenManualWindow,
}: CashPassOfferFormProps) {
  const rate = planTier === 'Professional' ? 15 : 5;
  const total = rate * term;

  return (
    <div className="space-y-3">
      <div>
        <label className={`${DASHBOARD_UI.TEXT.EYEBROW} block mb-1`}>
          Personal Note (Optional — Included in Offer Email)
        </label>
        <textarea
          value={personalNote}
          onChange={(e) => onPersonalNoteChange(e.target.value)}
          rows={2}
          placeholder="e.g., Super stoked to build this with you! Pick whichever pass feels easiest."
          className={`${DASHBOARD_UI.CONTROL.INPUT} resize-none`}
        />
      </div>

      <p className="text-[11px] text-zinc-400 leading-relaxed">
        Sends <strong className="text-white">one email</strong> highlighting the{' '}
        <strong className="text-emerald-400">
          {term}-Month Pass (${total})
        </strong>{' '}
        plus the other lengths. Clicking Accept unlocks her portal immediately and starts her{' '}
        <strong className="text-white">7-day cash handoff window</strong>.
      </p>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onSendOffer}
          disabled={isSaving}
          className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer disabled:opacity-50"
        >
          {isSaving ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}
          Send Cash Pass Offer
        </button>
        <button
          type="button"
          onClick={onOpenManualWindow}
          disabled={isSaving}
          className={DASHBOARD_UI.CONTROL.BTN_SECONDARY}
          title="Unlock portal & start 7-day window immediately without sending the offer email"
        >
          Start 7d Window Now
        </button>
      </div>
    </div>
  );
}