/* src/components/dashboard/core/BillingStatusBadge.tsx */
'use client';

import React from 'react';
import { AlertTriangle, Banknote, CreditCard, FlaskConical } from 'lucide-react';
import { BILLING_BADGE_COPY } from '@/config/dashboard/manager';
import { formatShortDate, isDateExpired } from '@/utils/dateHelpers';

export interface BillingState {
  tierLabel: string;
  isPro: boolean;
  label: string;
  sublabel?: string;
  tone: 'emerald' | 'amber' | 'rose' | 'zinc' | 'fuchsia';
  kind: 'stripe' | 'cash' | 'test' | 'unbilled';
  hasIssue: boolean;
}

const TONE_CLASSES: Record<BillingState['tone'], string> = {
  emerald: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
  amber: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
  rose: 'bg-rose-500/15 text-rose-300 border-rose-500/40',
  fuchsia: 'bg-fuchsia-500/10 text-fuchsia-300 border-fuchsia-500/30',
  zinc: 'bg-zinc-900 text-zinc-400 border-zinc-800',
};

export function resolveBillingState(store: any): BillingState {
  const c = BILLING_BADGE_COPY;
  const rawStatus = String(store?.status || '').toUpperCase().trim();
  const isPro = String(store?.plan_tier || store?.selected_plan || '').toLowerCase().includes('pro');
  const tierLabel = isPro ? c.TIER_PRO : c.TIER_STANDARD;

  if (rawStatus === 'LIVE_TEST') {
    return { tierLabel, isPro, label: c.LIVE_TEST, sublabel: c.NON_BILLED, tone: 'fuchsia', kind: 'test', hasIssue: false };
  }

  if (String(store?.billing_method || 'STRIPE').toUpperCase() === 'CASH') {
    const cashStatus = String(
      store?.cash_pass_status || (store?.paid_through_date ? 'PAID' : 'PLEDGED_UNPAID')
    ).toUpperCase();

    if (cashStatus === 'OFFER_SENT') {
      return { tierLabel, isPro, label: c.CASH_OFFER_SENT, tone: 'amber', kind: 'cash', hasIssue: false };
    }
    if (cashStatus === 'PLEDGED_UNPAID') {
      const dueStr = formatShortDate(store?.cash_payment_due_date);
      const overdue = isDateExpired(store?.cash_payment_due_date);
      return {
        tierLabel, isPro,
        label: overdue ? c.CASH_OVERDUE : c.CASH_PENDING,
        sublabel: dueStr ? `${c.DUE_PREFIX} ${dueStr}` : undefined,
        tone: overdue ? 'rose' : 'amber',
        kind: 'cash',
        hasIssue: overdue,
      };
    }
    const thruStr = formatShortDate(store?.paid_through_date);
    const expired = isDateExpired(store?.paid_through_date);
    return {
      tierLabel, isPro,
      label: expired ? c.PASS_EXPIRED : c.CASH_PAID,
      sublabel: thruStr ? `${c.THRU_PREFIX} ${thruStr}` : undefined,
      tone: expired ? 'rose' : 'emerald',
      kind: 'cash',
      hasIssue: expired,
    };
  }

  if (['PAST_DUE', 'PAYMENT_FAILED'].includes(rawStatus)) {
    return { tierLabel, isPro, label: c.PAYMENT_ISSUE, tone: 'rose', kind: 'stripe', hasIssue: true };
  }

  if (store?.stripe_subscription_id) {
    const renewsStr = formatShortDate(store?.current_period_end);
    return {
      tierLabel, isPro,
      label: c.STRIPE_PAID,
      sublabel: renewsStr ? `${c.RENEWS_PREFIX} ${renewsStr}` : undefined,
      tone: 'emerald',
      kind: 'stripe',
      hasIssue: false,
    };
  }

  if (rawStatus === 'AWAITING_PAYMENT') {
    return { tierLabel, isPro, label: c.AWAITING_PAYMENT, tone: 'amber', kind: 'unbilled', hasIssue: false };
  }

  return { tierLabel, isPro, label: c.UNBILLED, tone: 'zinc', kind: 'unbilled', hasIssue: false };
}

export default function BillingStatusBadge({ store, showTier = true }: { store: any; showTier?: boolean }) {
  const billing = resolveBillingState(store);
  const Icon = billing.hasIssue
    ? AlertTriangle
    : billing.kind === 'cash'
      ? Banknote
      : billing.kind === 'test'
        ? FlaskConical
        : CreditCard;

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {showTier && (
        <span
          className={`inline-flex items-center px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider border ${
            billing.isPro
              ? 'bg-fuchsia-500/10 text-fuchsia-300 border-fuchsia-500/30'
              : 'bg-zinc-900 text-zinc-300 border-zinc-700/80'
          }`}
        >
          {billing.tierLabel}
        </span>
      )}
      <span
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider border ${TONE_CLASSES[billing.tone]}`}
      >
        <Icon size={10} className="shrink-0" />
        <span>{billing.label}</span>
      </span>
      {billing.sublabel && (
        <span className="text-[10px] font-mono text-zinc-500">{billing.sublabel}</span>
      )}
    </div>
  );
}