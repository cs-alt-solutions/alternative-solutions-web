/* src/components/portal/billing-plans/ActivePlanCard.tsx */
'use client';

import React from 'react';
import { Banknote, Handshake, Calendar, Zap, ShieldCheck, Globe } from 'lucide-react';
import { PORTAL_COPY } from '@/config/clients/portal';
import type { BillingMethod } from '@/utils/portal';

interface ActivePlanCardProps {
  planLabel: string;
  monthlyPrice: number;
  isPro: boolean;
  billingMethod: BillingMethod;
  stripeCustomerId?: string | null;
  cashPassTerm?: number | null;
  upcoming: { amount: string; date: string } | null;
  paidThrough: { formatted: string | null; isExpired: boolean; daysRemaining: number | null };
}

export default function ActivePlanCard({
  planLabel,
  monthlyPrice,
  isPro,
  billingMethod,
  stripeCustomerId,
  cashPassTerm,
  upcoming,
  paidThrough,
}: ActivePlanCardProps) {
  const copy = PORTAL_COPY.billing;

  const paidThroughTone = paidThrough.isExpired
    ? 'bg-rose-500/10 border-rose-500/30 text-rose-400'
    : paidThrough.daysRemaining !== null && paidThrough.daysRemaining <= 14
      ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
      : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400';

  return (
    <div className="bg-black/40 border border-emerald-500/20 rounded-3xl p-6 md:p-8 relative overflow-hidden shadow-xl">
      <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-[80px] pointer-events-none" />

      <div className="flex flex-wrap justify-between items-start gap-4 mb-6 relative z-10">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-emerald-400 uppercase tracking-widest bg-emerald-500/10 px-3 py-1.5 rounded-full border border-emerald-500/20">
            {billingMethod === 'CASH' && <Banknote size={12} />}
            {billingMethod === 'BARTER' && <Handshake size={12} />}
            {billingMethod === 'CASH'
              ? copy.cashPassBadge
              : billingMethod === 'BARTER'
                ? copy.barterBadge
                : 'Active Subscription'}
          </span>

          <h2 className="text-3xl font-black text-white mt-4 tracking-tight">
            {planLabel} Tier
          </h2>
        </div>

        <div className="text-left sm:text-right">
          <p className="text-3xl font-black text-white">
            ${monthlyPrice}
            <span className="text-sm text-zinc-500 font-medium">/mo</span>
          </p>
          {billingMethod === 'CASH' && cashPassTerm && (
            <p className="text-[10px] font-mono text-emerald-400 mt-1 uppercase tracking-widest">
              {cashPassTerm}-Month Prepaid Pass
            </p>
          )}
        </div>
      </div>

      {billingMethod === 'STRIPE' ? (
        <div className="bg-zinc-900/60 border border-white/5 rounded-2xl p-4 mb-6 flex items-center gap-3 relative z-10">
          <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-400 shrink-0">
            <Calendar size={16} />
          </div>
          <div>
            <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
              Next Auto-Pay
            </p>
            <p className="text-xs font-mono text-white mt-0.5">
              {upcoming
                ? `$${upcoming.amount} scheduled for ${upcoming.date}`
                : stripeCustomerId
                  ? 'Synced with Stripe'
                  : 'Pending Stripe Connection'}
            </p>
          </div>
        </div>
      ) : (
        <div className={`border rounded-2xl p-4 mb-6 flex items-center justify-between gap-4 relative z-10 ${paidThroughTone}`}>
          <div className="flex items-center gap-3">
            <Calendar size={16} className="shrink-0" />
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest opacity-80">
                {billingMethod === 'CASH' ? 'Paid Through' : 'Trade Agreement Status'}
              </p>
              <p className="text-sm font-black tracking-wide mt-0.5">
                {paidThrough.formatted
                  ? paidThrough.isExpired
                    ? `Expired on ${paidThrough.formatted}`
                    : `Active Through ${paidThrough.formatted}`
                  : billingMethod === 'BARTER'
                    ? 'Active Trade Agreement'
                    : 'Active • Renewal Date Pending'}
              </p>
            </div>
          </div>
          {paidThrough.daysRemaining !== null && !paidThrough.isExpired && (
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest px-2.5 py-1 rounded-lg bg-black/30 shrink-0">
              {paidThrough.daysRemaining}d left
            </span>
          )}
        </div>
      )}

      <div className="space-y-3 pt-5 border-t border-white/5 relative z-10">
        <div className="flex items-center gap-3 text-sm text-zinc-300">
          <Zap className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>High-Speed Next.js Hosting & Global Edge Delivery</span>
        </div>
        <div className="flex items-center gap-3 text-sm text-zinc-300">
          <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>Direct Content Manager & Media Vault Access</span>
        </div>
        <div className="flex items-center gap-3 text-sm text-zinc-300">
          <Calendar className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>Forever Legacy Rate Lock</span>
        </div>
        {isPro && (
          <div className="flex items-center gap-3 text-sm text-cyan-300">
            <Globe className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>Custom Domain Routing & Automatic SSL</span>
          </div>
        )}
      </div>
    </div>
  );
}