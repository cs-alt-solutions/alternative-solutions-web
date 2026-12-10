/* src/components/dashboard/storefronts/editor/grid/billing/CashPassLogForm.tsx */
'use client';

import React from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';

interface CashPassLogFormProps {
  customAmount: string;
  paymentMethod: string;
  paidThroughDate: string;
  notes: string;
  isOnboarding: boolean;
  promoteFromOnboarding: boolean;
  sendReceiptEmail: boolean;
  isSaving: boolean;
  onAmountChange: (val: string) => void;
  onPaymentMethodChange: (val: string) => void;
  onPaidThroughDateChange: (val: string) => void;
  onNotesChange: (val: string) => void;
  onPromoteChange: (val: boolean) => void;
  onReceiptChange: (val: boolean) => void;
  onLogCash: () => void;
}

export default function CashPassLogForm({
  customAmount,
  paymentMethod,
  paidThroughDate,
  notes,
  isOnboarding,
  promoteFromOnboarding,
  sendReceiptEmail,
  isSaving,
  onAmountChange,
  onPaymentMethodChange,
  onPaidThroughDateChange,
  onNotesChange,
  onPromoteChange,
  onReceiptChange,
  onLogCash,
}: CashPassLogFormProps) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={`${DASHBOARD_UI.TEXT.EYEBROW} block mb-1`}>Collected ($)</label>
          <input
            type="number"
            step="0.01"
            value={customAmount}
            onChange={(e) => onAmountChange(e.target.value)}
            className={DASHBOARD_UI.CONTROL.INPUT}
          />
        </div>
        <div>
          <label className={`${DASHBOARD_UI.TEXT.EYEBROW} block mb-1`}>Method</label>
          <select
            value={paymentMethod}
            onChange={(e) => onPaymentMethodChange(e.target.value)}
            className={DASHBOARD_UI.CONTROL.INPUT}
          >
            <option value="Cash">Cash</option>
            <option value="Cash App">Cash App</option>
            <option value="Venmo">Venmo</option>
            <option value="Zelle">Zelle</option>
            <option value="Check">Check</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className={`${DASHBOARD_UI.TEXT.EYEBROW} block mb-1`}>Paid Through Date</label>
          <input
            type="date"
            value={paidThroughDate}
            onChange={(e) => onPaidThroughDateChange(e.target.value)}
            className={DASHBOARD_UI.CONTROL.INPUT}
          />
        </div>
        <div>
          <label className={`${DASHBOARD_UI.TEXT.EYEBROW} block mb-1`}>Note (Optional)</label>
          <input
            type="text"
            value={notes}
            onChange={(e) => onNotesChange(e.target.value)}
            placeholder="e.g., Paid in person"
            className={DASHBOARD_UI.CONTROL.INPUT}
          />
        </div>
      </div>

      <div className="space-y-2">
        {isOnboarding && (
          <label className="flex items-center gap-2.5 text-xs text-cyan-200 cursor-pointer">
            <input
              type="checkbox"
              checked={promoteFromOnboarding}
              onChange={(e) => onPromoteChange(e.target.checked)}
              className="accent-cyan-400"
            />
            <span>Promote Onboarding &rarr; Work Queue (unlock full portal)</span>
          </label>
        )}
        <label className="flex items-center gap-2.5 text-xs text-zinc-300 cursor-pointer">
          <input
            type="checkbox"
            checked={sendReceiptEmail}
            onChange={(e) => onReceiptChange(e.target.checked)}
            className="accent-emerald-400"
          />
          <span>Email client a Cash Pass receipt confirmation</span>
        </label>
      </div>

      <button
        type="button"
        onClick={onLogCash}
        disabled={isSaving}
        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer disabled:opacity-50"
      >
        {isSaving ? <Loader2 size={13} className="animate-spin" /> : <CheckCircle2 size={13} />}
        Log ${customAmount || '0'} Received &amp; Lock Pass
      </button>
    </div>
  );
}