/* src/components/dashboard/ledger/ActiveSubscriptionsTable.tsx */
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  CalendarClock,
  ChevronDown,
  ChevronUp,
  Receipt,
  Eye,
  ArrowUpRight,
  Banknote,
  Clock,
} from 'lucide-react';
import { ROUTES } from '@/utils/glossary';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';
import { formatDateCountdown } from '@/utils/portal';

const formatCurrency = (val: any) => {
  if (val === null || val === undefined) return '0.00';
  const num = Number(val);
  return isNaN(num) ? '0.00' : num.toFixed(2);
};

function getStoreStatusVisual(store: any) {
  if (store.handoffOverdue) {
    return {
      dot: 'bg-red-500 animate-pulse',
      pill: 'bg-red-500/10 text-red-400 border-red-500/30',
      label: 'Handoff Overdue',
    };
  }
  if (store.passExpired) {
    return {
      dot: 'bg-red-500 animate-pulse',
      pill: 'bg-red-500/10 text-red-400 border-red-500/30',
      label: 'Pass Expired',
    };
  }
  if (store.isPastDue) {
    return {
      dot: 'bg-red-500 animate-pulse',
      pill: 'bg-red-500/10 text-red-400 border-red-500/30',
      label: 'Past Due',
    };
  }
  if (store.isPledgedUnpaid) {
    return {
      dot: 'bg-amber-400 animate-pulse',
      pill: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
      label: '7d Window',
    };
  }
  if (store.bucket === 'LIVE') {
    return {
      dot: 'bg-emerald-400',
      pill: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      label: 'Live',
    };
  }
  if (store.bucket === 'ATTENTION') {
    return {
      dot: 'bg-amber-400',
      pill: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
      label: 'Paused',
    };
  }
  return {
    dot: 'bg-cyan-400',
    pill: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
    label: 'Pipeline',
  };
}

export default function ActiveSubscriptionsTable({ storefronts, isLoading, onViewReceipt }: any) {
  const [expandedStoreId, setExpandedStoreId] = useState<string | null>(null);

  return (
    <div className={`${DASHBOARD_UI.PANEL} p-0 overflow-hidden flex flex-col`}>
      <div className="px-5 py-4 border-b border-zinc-800/80 flex items-center justify-between gap-2">
        <h3 className={`${DASHBOARD_UI.TEXT.SECTION_TITLE} flex items-center gap-2`}>
          <CalendarClock size={15} className="text-emerald-400" /> Billed Storefronts
        </h3>
        <span className={`${DASHBOARD_UI.TEXT.META} text-zinc-500`}>
          {storefronts.length} {storefronts.length === 1 ? 'account' : 'accounts'}
        </span>
      </div>

      <div className="overflow-x-auto flex-1">
        <table className="w-full text-left border-collapse whitespace-nowrap">
          <thead>
            <tr className="border-b border-zinc-800/70 bg-zinc-950/60">
              <th className="px-5 py-3 text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
                Client / Storefront
              </th>
              <th className="px-4 py-3 text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
                Tier / Mode
              </th>
              <th className="px-4 py-3 text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
                LTV
              </th>
              <th className="px-5 py-3 text-[10px] font-mono text-emerald-400 uppercase tracking-widest text-right">
                Monthly
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/60">
            {isLoading ? (
              <tr>
                <td
                  colSpan={4}
                  className="p-8 text-center text-zinc-500 font-mono text-xs uppercase tracking-widest"
                >
                  Loading Accounts...
                </td>
              </tr>
            ) : storefronts.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="p-8 text-center text-zinc-500 font-mono text-xs uppercase tracking-widest"
                >
                  No billed storefronts found.
                </td>
              </tr>
            ) : (
              storefronts.map((store: any) => {
                const isExpanded = expandedStoreId === store.id;
                const statusVisual = getStoreStatusVisual(store);
                const isCash = String(store.billing_method || 'STRIPE').toUpperCase() === 'CASH';
                const paidThrough = formatDateCountdown(store.paid_through_date);
                const handoffDue = formatDateCountdown(store.cash_payment_due_date);

                return (
                  <React.Fragment key={store.id}>
                    <tr
                      onClick={() => setExpandedStoreId(isExpanded ? null : store.id)}
                      className={`transition-colors group cursor-pointer ${
                        store.isPastDue
                          ? 'bg-red-500/5 hover:bg-red-500/10'
                          : isExpanded
                            ? 'bg-zinc-900/80'
                            : 'hover:bg-zinc-900/40'
                      }`}
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2.5">
                            <span className={`w-2 h-2 rounded-full shrink-0 ${statusVisual.dot}`} />
                            <Link
                              href={ROUTES.DASHBOARD.STOREFRONT(store.id)}
                              onClick={(e) => e.stopPropagation()}
                              className="text-sm font-bold text-white hover:text-cyan-400 transition-colors inline-flex items-center gap-1"
                            >
                              {store.business_name}
                              <ArrowUpRight
                                size={12}
                                className="opacity-0 group-hover:opacity-100 text-cyan-400 transition-opacity"
                              />
                            </Link>
                            <span
                              className={`text-[9px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded border ${statusVisual.pill}`}
                            >
                              {statusVisual.label}
                            </span>
                          </div>
                          {store.contact_email && (
                            <span className="text-[10px] font-mono text-zinc-500 pl-4.5">
                              {store.contact_email}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="flex flex-col gap-1">
                          <span className="text-xs font-mono text-zinc-300 capitalize">
                            {store.displayTier}
                          </span>
                          {isCash && store.isPledgedUnpaid && (
                            <span className="inline-flex items-center gap-1 w-max text-[9px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded border bg-amber-500/10 text-amber-300 border-amber-500/25">
                              <Clock size={10} />
                              Due {handoffDue.formatted || 'Soon'}
                            </span>
                          )}
                          {isCash && !store.isPledgedUnpaid && (
                            <span className="inline-flex items-center gap-1 w-max text-[9px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded border bg-emerald-500/10 text-emerald-400 border-emerald-500/20">
                              <Banknote size={10} />
                              Cash Pass
                              {paidThrough.formatted ? ` • Thru ${paidThrough.formatted}` : ''}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <span className="text-xs font-mono text-zinc-300">
                          ${formatCurrency(store.ltv)}
                        </span>
                      </td>

                      <td className="px-5 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-3">
                          <div className="flex flex-col items-end gap-0.5">
                            <span
                              className={`text-sm font-mono font-bold ${
                                store.isPastDue
                                  ? 'text-red-400'
                                  : store.isPledgedUnpaid
                                    ? 'text-amber-300'
                                    : 'text-emerald-400'
                              }`}
                            >
                              ${formatCurrency(store.actualPaid)}
                              <span className="text-[10px] text-zinc-500 font-normal">/mo</span>
                            </span>
                            {store.isPromo && (
                              <span className="text-[9px] font-mono text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20 uppercase tracking-widest">
                                PROMO
                              </span>
                            )}
                          </div>
                          {isExpanded ? (
                            <ChevronUp size={15} className="text-zinc-400 shrink-0" />
                          ) : (
                            <ChevronDown
                              size={15}
                              className="text-zinc-500 group-hover:text-cyan-400 shrink-0"
                            />
                          )}
                        </div>
                      </td>
                    </tr>

                    {isExpanded && (
                      <tr className="bg-zinc-950/90 border-b border-zinc-800/80 animate-in fade-in duration-150">
                        <td colSpan={4} className="p-0">
                          <div className="px-5 py-4 space-y-2.5">
                            <div className="flex items-center justify-between">
                              <h4 className={`${DASHBOARD_UI.TEXT.EYEBROW} flex items-center gap-1.5`}>
                                <Receipt size={12} className="text-cyan-400" /> Payment &amp; Pass History
                              </h4>
                              <Link
                                href={ROUTES.DASHBOARD.STOREFRONT(store.id)}
                                className={DASHBOARD_UI.TEXT.ACTION_LINK}
                              >
                                Open Storefront Grid <ArrowUpRight size={12} />
                              </Link>
                            </div>

                            {store.invoices.length === 0 ? (
                              <p className="text-xs text-zinc-500 font-mono uppercase tracking-widest p-4 border border-dashed border-zinc-800 rounded-xl text-center">
                                {store.isPledgedUnpaid
                                  ? 'Cash Pass pledged — awaiting handoff payment log.'
                                  : 'No payments logged yet.'}
                              </p>
                            ) : (
                              <div className={DASHBOARD_UI.LIST}>
                                {store.invoices.map((inv: any) => {
                                  const isPaid = inv.status === 'paid';
                                  const isCashEntry = inv.paymentSource === 'CASH_PASS';
                                  return (
                                    <div
                                      key={inv.id}
                                      className="flex items-center justify-between py-2.5 text-xs gap-3"
                                    >
                                      <div className="flex items-center gap-2.5 min-w-0">
                                        <span className="font-mono text-zinc-400 shrink-0">
                                          {inv.date}
                                        </span>
                                        <span
                                          className={`text-[9px] font-mono font-bold uppercase tracking-widest px-2 py-0.5 rounded border shrink-0 ${
                                            isCashEntry
                                              ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                                              : isPaid
                                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                                : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                                          }`}
                                        >
                                          {isCashEntry ? inv.paymentMethod || 'CASH' : inv.status}
                                        </span>
                                        {isCashEntry && inv.lineItem && (
                                          <span className="text-[10px] text-zinc-400 truncate">
                                            {inv.lineItem}
                                          </span>
                                        )}
                                      </div>

                                      <div className="flex items-center gap-4 shrink-0">
                                        <span className="text-sm font-mono font-bold text-emerald-400">
                                          ${formatCurrency(inv.amount)}
                                        </span>
                                        {inv.hostedUrl && (
                                          <button
                                            type="button"
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              onViewReceipt(inv.hostedUrl);
                                            }}
                                            className="text-[10px] font-mono font-bold text-cyan-400 hover:text-cyan-300 uppercase tracking-widest inline-flex items-center gap-1 transition-colors cursor-pointer"
                                          >
                                            <Eye size={12} /> Receipt
                                          </button>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}