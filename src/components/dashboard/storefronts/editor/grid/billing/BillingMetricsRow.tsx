/* src/components/dashboard/storefronts/editor/grid/billing/BillingMetricsRow.tsx */
'use client';

import React from 'react';
import { Calendar, ExternalLink, Receipt } from 'lucide-react';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';

interface BillingMetricsRowProps {
  isCash: boolean;
  isPledgedUnpaid: boolean;
  isOfferSent: boolean;
  hasIssue: boolean;
  planTierLabel?: string | null;
  monthlyPrice: number;
  cashBadgeLabel: string;
  cashBadgeClass: string;
  sub: any;
  lastInvoice: any;
  upcoming: { amount: string; date: string } | null;
  handoffLabel: string;
  paidThroughLabel: string;
}

export default function BillingMetricsRow({
  isCash,
  isPledgedUnpaid,
  isOfferSent,
  hasIssue,
  planTierLabel,
  monthlyPrice,
  cashBadgeLabel,
  cashBadgeClass,
  sub,
  lastInvoice,
  upcoming,
  handoffLabel,
  paidThroughLabel,
}: BillingMetricsRowProps) {
  const renewalText = upcoming
    ? `$${upcoming.amount} · ${upcoming.date}`
    : sub?.cancelAtPeriodEnd
      ? `Ends ${sub.currentPeriodEnd}`
      : 'Not Scheduled';

  const rightColumnValue = isPledgedUnpaid
    ? handoffLabel
    : isOfferSent
      ? 'Awaiting Client Click'
      : isCash
        ? paidThroughLabel
        : renewalText;

  return (
    <>
      <div className="grid grid-cols-2 divide-x divide-zinc-800/70 py-1">
        <div className="pr-4">
          <span className={DASHBOARD_UI.TEXT.EYEBROW}>Plan &amp; Status</span>
          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            <span className="text-base font-black text-white">
              {isCash
                ? `$${monthlyPrice}/mo`
                : sub
                  ? `$${sub.planAmount}/${sub.interval}`
                  : planTierLabel || 'Unbilled'}
            </span>
            <span
              className={`${DASHBOARD_UI.CONTROL.BADGE} font-bold ${
                isCash
                  ? cashBadgeClass
                  : sub?.status === 'active'
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                    : hasIssue
                      ? 'bg-rose-500/15 text-rose-300 border-rose-500/40'
                      : 'bg-zinc-900 text-zinc-400 border-zinc-700'
              }`}
            >
              {isCash ? cashBadgeLabel : sub ? sub.status.replace(/_/g, ' ') : 'No Sub'}
            </span>
          </div>
        </div>

        <div className="pl-4">
          <span className={DASHBOARD_UI.TEXT.EYEBROW}>
            {isPledgedUnpaid ? 'Cash Handoff Due' : isCash ? 'Paid Through' : 'Next Renewal'}
          </span>
          <div className="flex items-center gap-1.5 mt-1.5 text-sm font-semibold text-zinc-200">
            <Calendar size={14} className="text-cyan-400 shrink-0" />
            <span className="truncate">{rightColumnValue}</span>
          </div>
        </div>
      </div>

      {!isCash && lastInvoice && (
        <div className="pt-3 border-t border-zinc-800/60 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-zinc-300 min-w-0">
            <Receipt size={13} className="text-zinc-500 shrink-0" />
            <span className="truncate">
              Last Invoice:{' '}
              <strong className="text-white">
                ${lastInvoice.status === 'paid' ? lastInvoice.amountPaid : lastInvoice.amountDue}
              </strong>{' '}
              <span className="text-zinc-500">({lastInvoice.date})</span>
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0 ml-2">
            <span
              className={`text-[11px] font-mono uppercase ${
                lastInvoice.status === 'paid' ? 'text-emerald-400' : 'text-amber-400'
              }`}
            >
              {lastInvoice.status}
            </span>
            {lastInvoice.hostedUrl && (
              <a
                href={lastInvoice.hostedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-zinc-400 hover:text-white transition-colors"
                title="View Stripe Invoice"
              >
                <ExternalLink size={12} />
              </a>
            )}
          </div>
        </div>
      )}
    </>
  );
}