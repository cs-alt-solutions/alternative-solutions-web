/* src/components/cash-pass/CashPassAcceptClient.tsx */
'use client';

import React, { useState } from 'react';
import { Banknote, CheckCircle2, Clock, Loader2, ShieldCheck, ArrowRight, AlertTriangle } from 'lucide-react';
import { acceptCashPassOffer } from '@/app/actions/billing';
import type { CashPassTerm } from '@/utils/portal';

interface CashPassAcceptClientProps {
  storefrontId: string;
  businessName: string;
  planTier: 'Standard' | 'Professional';
  initialTerm: CashPassTerm;
  token: string;
}

export default function CashPassAcceptClient({
  storefrontId,
  businessName,
  planTier,
  initialTerm,
  token,
}: CashPassAcceptClientProps) {
  const [selectedTerm, setSelectedTerm] = useState<CashPassTerm>(initialTerm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const monthlyRate = planTier === 'Professional' ? 15 : 5;
  const totalAmount = monthlyRate * selectedTerm;

  const handleConfirm = async () => {
    setIsSubmitting(true);
    setError(null);

    const res = await acceptCashPassOffer({
      storefrontId,
      planTier,
      selectedTerm,
      token,
    });

    if (res.success && res.redirectUrl) {
      window.location.href = res.redirectUrl;
      return;
    }

    setError(res.error || 'Could not activate your Cash Pass. Please reach out to Courtney.');
    setIsSubmitting(false);
  };

  return (
    <div className="w-full max-w-xl bg-zinc-950/90 border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-md relative overflow-hidden">
      <div className="absolute -top-28 -right-28 w-72 h-72 bg-emerald-500/15 rounded-full blur-[90px] pointer-events-none" />

      <div className="relative z-10 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-400 shrink-0">
            <Banknote size={20} />
          </div>
          <div>
            <p className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest">
              Prepaid Cash Pass • Zero Auto-Pay
            </p>
            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              {businessName}
            </h1>
          </div>
        </div>

        <p className="text-sm text-zinc-300 leading-relaxed">
          Pick your pass length below and tap confirm—your private Client Portal unlocks right away
          so we can start building today, with a <strong className="text-white">7-day window</strong>{' '}
          to settle up in cash (or Cash App / Venmo).
        </p>

        {/* PASS LENGTH PICKER */}
        <div className="grid grid-cols-3 gap-3">
          {([3, 6, 12] as const).map((term) => {
            const active = selectedTerm === term;
            return (
              <button
                key={term}
                type="button"
                onClick={() => setSelectedTerm(term)}
                disabled={isSubmitting}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                  active
                    ? 'bg-emerald-500/15 border-emerald-500/50 shadow-[0_0_20px_rgba(16,185,129,0.15)]'
                    : 'bg-black/40 border-white/10 hover:border-white/25'
                }`}
              >
                <span className="block text-[10px] font-black text-zinc-400 uppercase tracking-widest">
                  {term} Months
                </span>
                <span className="block text-2xl font-black text-white mt-1">
                  ${monthlyRate * term}
                </span>
                <span className="block text-[10px] font-mono text-emerald-400 mt-0.5">
                  {term === 6 ? 'Recommended' : term === 12 ? 'Full Year' : 'Starter'}
                </span>
              </button>
            );
          })}
        </div>

        {/* SUMMARY RULES */}
        <div className="bg-black/40 border border-white/5 rounded-2xl p-4 space-y-2.5 text-xs text-zinc-300">
          <div className="flex items-start gap-2.5">
            <Clock size={14} className="text-amber-400 shrink-0 mt-0.5" />
            <span>
              <strong className="text-white">7-Day Handoff Window:</strong> We&rsquo;ll meet up for
              your ${totalAmount} pass within 7 days (settled before flipping the site live).
            </span>
          </div>
          <div className="flex items-start gap-2.5">
            <ShieldCheck size={14} className="text-emerald-400 shrink-0 mt-0.5" />
            <span>
              <strong className="text-white">Zero Auto-Drafts:</strong> 14-day renewal reminder +
              7-day grace period when your pass comes up.
            </span>
          </div>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
            <AlertTriangle size={14} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="button"
          onClick={handleConfirm}
          disabled={isSubmitting}
          className="w-full py-4 px-6 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all shadow-lg cursor-pointer disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 size={16} className="animate-spin" /> Unlocking Your Portal...
            </>
          ) : (
            <>
              <CheckCircle2 size={16} /> Confirm {selectedTerm}-Month Pass (${totalAmount}) &amp; Enter Portal{' '}
              <ArrowRight size={15} />
            </>
          )}
        </button>
      </div>
    </div>
  );
}