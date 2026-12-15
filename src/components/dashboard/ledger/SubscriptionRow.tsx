/* src/components/dashboard/ledger/SubscriptionRow.tsx */
'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight, ChevronDown, ChevronUp, Eye, Receipt } from 'lucide-react';
import { ROUTES } from '@/utils/glossary';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';
import BillingStatusBadge from '@/components/dashboard/core/BillingStatusBadge';
import { LEDGER_COPY } from '@/config/dashboard/ledger';
import { formatCurrency } from '@/utils/formatters';

interface SubscriptionRowProps {
  store: any;
  isExpanded: boolean;
  onToggle: () => void;
  onViewReceipt: (url: string) => void;
}

export default function SubscriptionRow({
  store,
  isExpanded,
  onToggle,
  onViewReceipt,
}: SubscriptionRowProps) {
  const copy = LEDGER_COPY.TABLE;
  const bucketVisual =
    store.bucket === 'LIVE'
      ? { dot: 'bg-emerald-400', pill: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20', label: copy.STATUS_LIVE }
      : store.bucket === 'ATTENTION'
        ? { dot: 'bg-amber-400', pill: 'bg-amber-500/10 text-amber-400 border-amber-500/20', label: copy.STATUS_PAUSED }
        : { dot: 'bg-cyan-400', pill: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20', label: copy.STATUS_PIPELINE };

  const dotClass = store.isPastDue ? 'bg-red-500 animate-pulse' : store.isPledgedUnpaid ? 'bg-amber-400 animate-pulse' : bucketVisual.dot;

  return (
    <>
      <tr
        onClick={onToggle}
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
              <span className={`w-2 h-2 rounded-full shrink-0 ${dotClass}`} />
              <Link
                href={ROUTES.DASHBOARD.STOREFRONT(store.id)}
                onClick={(e) => e.stopPropagation()}
                className="text-sm font-bold text-white hover:text-cyan-400 transition-colors inline-flex items-center gap-1"
              >
                {store.business_name}
                <ArrowUpRight size={12} className="opacity-0 group-hover:opacity-100 text-cyan-400 transition-opacity" />
              </Link>
              <span className={`text-[9px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded border ${bucketVisual.pill}`}>
                {bucketVisual.label}
              </span>
            </div>
            {store.contact_email && (
              <span className="text-[10px] font-mono text-zinc-500 pl-4.5">{store.contact_email}</span>
            )}
          </div>
        </td>

        <td className="px-4 py-3.5">
          <BillingStatusBadge store={store} />
        </td>

        <td className="px-4 py-3.5">
          <span className="text-xs font-mono text-zinc-300">${formatCurrency(store.ltv)}</span>
        </td>

        <td className="px-5 py-3.5 text-right">
          <div className="flex items-center justify-end gap-3">
            <div className="flex flex-col items-end gap-0.5">
              <span className={`text-sm font-mono font-bold ${store.isPastDue ? 'text-red-400' : store.isPledgedUnpaid ? 'text-amber-300' : 'text-emerald-400'}`}>
                ${formatCurrency(store.actualPaid)}
                <span className="text-[10px] text-zinc-500 font-normal">{LEDGER_COPY.METRICS.PER_MONTH}</span>
              </span>
              {store.isPromo && (
                <span className="text-[9px] font-mono text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20 uppercase tracking-widest">
                  {copy.PROMO_BADGE}
                </span>
              )}
            </div>
            {isExpanded
              ? <ChevronUp size={15} className="text-zinc-400 shrink-0" />
              : <ChevronDown size={15} className="text-zinc-500 group-hover:text-cyan-400 shrink-0" />}
          </div>
        </td>
      </tr>

      {isExpanded && (
        <tr className="bg-zinc-950/90 border-b border-zinc-800/80 animate-in fade-in duration-150">
          <td colSpan={4} className="p-0">
            <div className="px-5 py-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <h4 className={`${DASHBOARD_UI.TEXT.EYEBROW} flex items-center gap-1.5`}>
                  <Receipt size={12} className="text-cyan-400" /> {copy.HISTORY_TITLE}
                </h4>
                <Link href={ROUTES.DASHBOARD.STOREFRONT(store.id)} className={DASHBOARD_UI.TEXT.ACTION_LINK}>
                  {copy.OPEN_GRID_LINK} <ArrowUpRight size={12} />
                </Link>
              </div>

              {store.invoices.length === 0 ? (
                <p className="text-xs text-zinc-500 font-mono uppercase tracking-widest p-4 border border-dashed border-zinc-800 rounded-xl text-center">
                  {store.isPledgedUnpaid ? copy.EMPTY_PLEDGED : copy.EMPTY_HISTORY}
                </p>
              ) : (
                <div className={DASHBOARD_UI.LIST}>
                  {store.invoices.map((inv: any) => {
                    const isCashEntry = inv.paymentSource === 'CASH_PASS';
                    const isPaid = inv.status === 'paid';
                    return (
                      <div key={inv.id} className="flex items-center justify-between py-2.5 text-xs gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="font-mono text-zinc-400 shrink-0">{inv.date}</span>
                          <span className={`text-[9px] font-mono font-bold uppercase tracking-widest px-2 py-0.5 rounded border shrink-0 ${
                            isCashEntry || isPaid
                              ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25'
                              : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                          }`}>
                            {isCashEntry ? inv.paymentMethod || LEDGER_COPY.FEED.CASH_PASS_BADGE : inv.status}
                          </span>
                          {isCashEntry && inv.lineItem && (
                            <span className="text-[10px] text-zinc-400 truncate">{inv.lineItem}</span>
                          )}
                        </div>

                        <div className="flex items-center gap-4 shrink-0">
                          <span className="text-sm font-mono font-bold text-emerald-400">
                            ${formatCurrency(inv.amount)}
                          </span>
                          {inv.hostedUrl && (
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); onViewReceipt(inv.hostedUrl); }}
                              className="text-[10px] font-mono font-bold text-cyan-400 hover:text-cyan-300 uppercase tracking-widest inline-flex items-center gap-1 transition-colors cursor-pointer"
                            >
                              <Eye size={12} /> {copy.RECEIPT_BTN}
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
    </>
  );
}