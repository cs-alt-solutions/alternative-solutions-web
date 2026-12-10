/* src/components/portal/billing-plans/BillingControlsCard.tsx */
'use client';

import React from 'react';
import Link from 'next/link';
import { AlertTriangle, ExternalLink, Loader2, MessageSquare } from 'lucide-react';
import { PORTAL_COPY } from '@/config/clients/portal';
import type { BillingMethod } from '@/utils/portal';

interface BillingControlsCardProps {
  billingMethod: BillingMethod;
  planLabel: string;
  isPro: boolean;
  cashPassTerm?: number | null;
  hasStripeCustomer: boolean;
  isRedirecting: boolean;
  supportBillingUrl: string;
  onPortalRedirect: () => void;
}

export default function BillingControlsCard({
  billingMethod,
  planLabel,
  isPro,
  cashPassTerm,
  hasStripeCustomer,
  isRedirecting,
  supportBillingUrl,
  onPortalRedirect,
}: BillingControlsCardProps) {
  const copy = PORTAL_COPY.billing;

  if (billingMethod === 'STRIPE') {
    return (
      <div className="bg-zinc-950 border border-zinc-800/80 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl">
        <div className="flex-1">
          <h3 className="text-sm font-bold text-white tracking-widest uppercase mb-2">
            {copy.stripeManageTitle}
          </h3>
          <p className="text-xs text-zinc-400 leading-relaxed mb-4 max-w-md">
            {copy.stripeManageBody}
          </p>
          <div className="flex items-center gap-2 text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
            <AlertTriangle size={12} className="text-amber-500/70 shrink-0" />
            <span>{copy.stripeManageNotice}</span>
          </div>
        </div>
        <button
          onClick={onPortalRedirect}
          disabled={isRedirecting || !hasStripeCustomer}
          className="shrink-0 px-6 py-4 bg-zinc-900 border border-zinc-700 hover:border-emerald-500/50 hover:text-emerald-400 hover:bg-zinc-800 text-white rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all disabled:opacity-50 flex items-center justify-center gap-2 w-full md:w-auto cursor-pointer shadow-lg"
        >
          {isRedirecting ? <Loader2 size={14} className="animate-spin" /> : <ExternalLink size={14} />}
          {isRedirecting ? 'Connecting...' : 'Open Billing Portal'}
        </button>
      </div>
    );
  }

  return (
    <div className="bg-zinc-950 border border-zinc-800/80 rounded-3xl p-6 md:p-8 space-y-6 shadow-xl">
      <div>
        <h3 className="text-sm font-bold text-white tracking-widest uppercase mb-2">
          {billingMethod === 'CASH' ? copy.cashPassOptionsTitle : copy.barterTitle}
        </h3>
        <p className="text-xs text-zinc-400 leading-relaxed">
          {billingMethod === 'CASH' ? copy.cashPassBody : copy.barterBody}
        </p>
      </div>

      {billingMethod === 'CASH' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {copy.passOptions.map((option) => {
            const price = isPro ? option.proPrice : option.standardPrice;
            const isCurrentTerm = Number(cashPassTerm) === option.months;

            return (
              <div
                key={option.months}
                className={`rounded-2xl p-4 border flex flex-col justify-between ${
                  isCurrentTerm
                    ? 'bg-emerald-500/10 border-emerald-500/40'
                    : 'bg-black/40 border-white/5'
                }`}
              >
                <div>
                  <span className="block text-[10px] font-black text-white uppercase tracking-widest mb-2">
                    {option.label}
                  </span>
                  <span className="inline-block text-[9px] font-mono uppercase tracking-widest px-2 py-0.5 rounded bg-zinc-900 text-emerald-400 border border-emerald-500/20 mb-3">
                    {isCurrentTerm ? 'Current Pass' : option.tag}
                  </span>
                </div>
                <div>
                  <p className="text-2xl font-black text-white">${price}</p>
                  <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider mt-0.5">
                    {planLabel} • Upfront
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="bg-black/40 border border-white/5 rounded-2xl p-4 space-y-2">
        <p className="text-xs text-zinc-300 leading-relaxed">{copy.cashPassUpgradeNote}</p>
        <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">
          {copy.graceNotice}
        </p>
      </div>

      <Link
        href={supportBillingUrl}
        className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-4 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg"
      >
        <MessageSquare size={14} /> {copy.renewBtn}
      </Link>
    </div>
  );
}