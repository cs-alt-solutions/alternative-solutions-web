/* src/components/dashboard/storefronts/editor/grid/OfflineBillingPanel.tsx */
'use client';

import React, { useState } from 'react';
import { Banknote, CheckCircle2, CreditCard, Loader2, X } from 'lucide-react';
import {
  sendCashPassOffer,
  logCashPassPayment,
  saveOfflineBillingMode,
} from '@/app/actions/billing';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';
import {
  getBillingMethod,
  getCashPassStatus,
  type BillingMethod,
  type CashPassStatus,
  type CashPassTerm,
} from '@/utils/portal';
import CashPassOfferForm from './billing/CashPassOfferForm';
import CashPassLogForm from './billing/CashPassLogForm';

interface OfflineBillingPanelProps {
  formData: any;
  onSaved: (updated: {
    billing_method: BillingMethod;
    plan_tier: string;
    cash_pass_term: number | null;
    cash_pass_status?: CashPassStatus | null;
    paid_through_date?: string | null;
    cash_payment_due_date?: string | null;
    status?: string;
  }) => void;
  onClose: () => void;
}

function addMonthsToDate(baseDate: Date, months: number): string {
  const next = new Date(baseDate.getFullYear(), baseDate.getMonth() + months, baseDate.getDate());
  const y = next.getFullYear();
  const m = String(next.getMonth() + 1).padStart(2, '0');
  const d = String(next.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function OfflineBillingPanel({
  formData,
  onSaved,
  onClose,
}: OfflineBillingPanelProps) {
  const initialMethod = getBillingMethod(formData);
  const initialCashStatus = getCashPassStatus(formData);
  const initialTier: 'Standard' | 'Professional' = String(formData?.plan_tier || '')
    .toLowerCase()
    .includes('pro')
    ? 'Professional'
    : 'Standard';
  const initialTerm = ([3, 6, 12].includes(Number(formData?.cash_pass_term))
    ? Number(formData.cash_pass_term)
    : 6) as CashPassTerm;

  const isOnboarding = ['ONBOARDING', 'AWAITING_PAYMENT'].includes(
    String(formData?.status || '').toUpperCase()
  );

  const [billingMethod, setBillingMethod] = useState<BillingMethod>(initialMethod);
  const [cashTab, setCashTab] = useState<'offer' | 'log'>(
    initialCashStatus === 'PLEDGED_UNPAID' || initialCashStatus === 'PAID' ? 'log' : 'offer'
  );
  const [planTier, setPlanTier] = useState<'Standard' | 'Professional'>(initialTier);
  const [term, setTerm] = useState<CashPassTerm>(initialTerm);
  const [personalNote, setPersonalNote] = useState('');
  const [paidThroughDate, setPaidThroughDate] = useState<string>(
    formData?.paid_through_date
      ? String(formData.paid_through_date).split('T')[0]
      : addMonthsToDate(new Date(), initialTerm)
  );
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [customAmount, setCustomAmount] = useState<string>(
    String((initialTier === 'Professional' ? 15 : 5) * initialTerm)
  );
  const [promoteFromOnboarding, setPromoteFromOnboarding] = useState(isOnboarding);
  const [sendReceiptEmail, setSendReceiptEmail] = useState(true);
  const [notes, setNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  const syncTotals = (nextTier: 'Standard' | 'Professional', nextTerm: CashPassTerm) => {
    setCustomAmount(String((nextTier === 'Professional' ? 15 : 5) * nextTerm));
    setPaidThroughDate(addMonthsToDate(new Date(), nextTerm));
  };

  const handleSendOffer = async () => {
    setIsSaving(true);
    setFeedback(null);
    const res = await sendCashPassOffer({
      storefrontId: formData.id,
      planTier,
      recommendedTerm: term,
      personalNote,
    });
    setIsSaving(false);
    if (res.success) {
      onSaved(res.updated);
      setFeedback({ type: 'success', text: `Cash Pass Offer sent to ${formData.contact_email || 'client'}!` });
    } else {
      setFeedback({ type: 'error', text: res.error || 'Failed to send Cash Pass offer.' });
    }
  };

  const handleLogCash = async () => {
    const parsedAmount = parseFloat(customAmount);
    if (Number.isNaN(parsedAmount) || parsedAmount < 0) {
      setFeedback({ type: 'error', text: 'Enter a valid cash amount.' });
      return;
    }
    if (!paidThroughDate) {
      setFeedback({ type: 'error', text: 'Select a paid-through date.' });
      return;
    }
    setIsSaving(true);
    setFeedback(null);
    const res = await logCashPassPayment({
      storefrontId: formData.id,
      planTier,
      cashPassTerm: term,
      amount: parsedAmount,
      paymentMethod,
      paidThroughDate,
      promoteFromOnboarding,
      sendReceiptEmail,
      notes,
    });
    setIsSaving(false);
    if (res.success) {
      onSaved(res.updated);
      onClose();
    } else {
      setFeedback({ type: 'error', text: res.error || 'Failed to log cash payment.' });
    }
  };

  const handleOpenManualWindow = async () => {
    setIsSaving(true);
    setFeedback(null);
    const res = await saveOfflineBillingMode({
      storefrontId: formData.id,
      billingMethod: 'CASH',
      planTier,
      cashPassTerm: term,
      cashPassStatus: 'PLEDGED_UNPAID',
      promoteFromOnboarding: true,
      notes: notes || 'Manually opened 7-day cash handoff window.',
    });
    setIsSaving(false);
    if (res.success) {
      onSaved(res.updated);
      onClose();
    } else {
      setFeedback({ type: 'error', text: res.error || 'Failed to open 7-day window.' });
    }
  };

  const handleSwitchToStripe = async () => {
    setIsSaving(true);
    setFeedback(null);
    const res = await saveOfflineBillingMode({
      storefrontId: formData.id,
      billingMethod: 'STRIPE',
      planTier,
    });
    setIsSaving(false);
    if (res.success) {
      onSaved(res.updated);
      onClose();
    } else {
      setFeedback({ type: 'error', text: res.error || 'Failed to switch back to Stripe.' });
    }
  };

  return (
    <div className="mt-4 pt-4 border-t border-zinc-800/80 space-y-4 animate-in fade-in duration-200">
      <div className="flex items-center justify-between">
        <span className={DASHBOARD_UI.TEXT.EYEBROW}>Billing Mode &amp; Cash Pass Controls</span>
        <button type="button" onClick={onClose} className="text-zinc-500 hover:text-white cursor-pointer" aria-label="Close">
          <X size={14} />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {[
          { id: 'STRIPE' as const, label: 'Stripe Auto-Pay', icon: CreditCard },
          { id: 'CASH' as const, label: 'Cash Pass', icon: Banknote },
        ].map((item) => {
          const Icon = item.icon;
          const active = billingMethod === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setBillingMethod(item.id);
                setFeedback(null);
              }}
              className={`py-2.5 px-3 rounded-xl border text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                active
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                  : 'bg-zinc-950 border-zinc-800 text-zinc-500 hover:text-white'
              }`}
            >
              <Icon size={13} /> {item.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-2 gap-2">
        {(['Standard', 'Professional'] as const).map((tier) => (
          <button
            key={tier}
            type="button"
            onClick={() => {
              setPlanTier(tier);
              syncTotals(tier, term);
            }}
            className={`py-2 px-3 rounded-xl border text-[10px] font-bold uppercase tracking-widest transition-all cursor-pointer ${
              planTier === tier
                ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300'
                : 'bg-zinc-950 border-zinc-800 text-zinc-500 hover:text-white'
            }`}
          >
            {tier} (${tier === 'Professional' ? '15' : '5'}/mo)
          </button>
        ))}
      </div>

      {billingMethod === 'CASH' ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-zinc-950 border border-zinc-800">
            <button
              type="button"
              onClick={() => {
                setCashTab('offer');
                setFeedback(null);
              }}
              className={`py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer ${
                cashTab === 'offer' ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              1. Send Offer Email
            </button>
            <button
              type="button"
              onClick={() => {
                setCashTab('log');
                setFeedback(null);
              }}
              className={`py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer ${
                cashTab === 'log' ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              2. Log Cash / Window
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {([3, 6, 12] as const).map((months) => {
              const rate = planTier === 'Professional' ? 15 : 5;
              return (
                <button
                  key={months}
                  type="button"
                  onClick={() => {
                    setTerm(months);
                    syncTotals(planTier, months);
                  }}
                  className={`py-2.5 px-2 rounded-xl border text-center transition-all cursor-pointer ${
                    term === months
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
                  }`}
                >
                  <span className="block text-[10px] font-black uppercase tracking-widest">
                    {months} Months
                  </span>
                  <span className="block text-xs font-mono mt-0.5">${rate * months}</span>
                </button>
              );
            })}
          </div>

          {cashTab === 'offer' ? (
            <CashPassOfferForm
              planTier={planTier}
              term={term}
              personalNote={personalNote}
              isSaving={isSaving}
              onPersonalNoteChange={setPersonalNote}
              onSendOffer={handleSendOffer}
              onOpenManualWindow={handleOpenManualWindow}
            />
          ) : (
            <CashPassLogForm
              customAmount={customAmount}
              paymentMethod={paymentMethod}
              paidThroughDate={paidThroughDate}
              notes={notes}
              isOnboarding={isOnboarding}
              promoteFromOnboarding={promoteFromOnboarding}
              sendReceiptEmail={sendReceiptEmail}
              isSaving={isSaving}
              onAmountChange={setCustomAmount}
              onPaymentMethodChange={setPaymentMethod}
              onPaidThroughDateChange={setPaidThroughDate}
              onNotesChange={setNotes}
              onPromoteChange={setPromoteFromOnboarding}
              onReceiptChange={setSendReceiptEmail}
              onLogCash={handleLogCash}
            />
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={handleSwitchToStripe}
          disabled={isSaving}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-zinc-950 text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer disabled:opacity-50"
        >
          {isSaving ? <Loader2 size={13} className="animate-spin" /> : <CheckCircle2 size={13} />}
          Save Stripe Auto-Pay Mode
        </button>
      )}

      {feedback && (
        <p
          className={`text-xs font-mono ${
            feedback.type === 'error' ? 'text-rose-400' : 'text-emerald-400'
          }`}
        >
          {feedback.text}
        </p>
      )}
    </div>
  );
}