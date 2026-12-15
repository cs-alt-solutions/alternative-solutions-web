/* src/components/dashboard/ledger/feed/PaymentMonthGroup.tsx */
'use client';

import React from 'react';
import { Banknote, ChevronDown, ChevronUp, Download, Eye } from 'lucide-react';
import { LEDGER_COPY } from '@/config/dashboard/ledger';
import { formatCurrency } from '@/utils/formatters';

interface PaymentMonthGroupProps {
  month: string;
  data: {
    invoices: any[];
    total: number;
    foundationCount: number;
    proCount: number;
    cashCount: number;
  };
  isExpanded: boolean;
  onToggle: () => void;
  onViewReceipt: (url: string) => void;
}

export default function PaymentMonthGroup({
  month,
  data,
  isExpanded,
  onToggle,
  onViewReceipt,
}: PaymentMonthGroupProps) {
  const copy = LEDGER_COPY.FEED;

  return (
    <div>
      <button
        type="button"
        onClick={onToggle}
        className={`w-full flex items-center justify-between px-5 py-3.5 transition-colors cursor-pointer ${
          isExpanded ? 'bg-zinc-900/70' : 'hover:bg-zinc-900/40'
        }`}
      >
        <div className="flex items-center gap-2.5">
          {isExpanded ? <ChevronUp size={15} className="text-cyan-400" /> : <ChevronDown size={15} className="text-zinc-500" />}
          <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider">{month}</h4>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex gap-1.5">
            {data.foundationCount > 0 && (
              <span className="text-[9px] font-mono text-cyan-400 bg-cyan-500/10 px-1.5 py-0.5 rounded border border-cyan-500/20">
                {data.foundationCount} {LEDGER_COPY.METRICS.STD_LABEL}
              </span>
            )}
            {data.proCount > 0 && (
              <span className="text-[9px] font-mono text-fuchsia-400 bg-fuchsia-500/10 px-1.5 py-0.5 rounded border border-fuchsia-500/20">
                {data.proCount} {LEDGER_COPY.METRICS.PRO_LABEL}
              </span>
            )}
            {data.cashCount > 0 && (
              <span className="text-[9px] font-mono text-emerald-300 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/25">
                {data.cashCount} {copy.CASH_PASS_BADGE.toUpperCase()}
              </span>
            )}
          </div>
          <span className="text-sm font-mono font-bold text-emerald-400">${formatCurrency(data.total)}</span>
        </div>
      </button>

      {isExpanded && (
        <div className="bg-zinc-950/70 border-t border-zinc-800/60 divide-y divide-zinc-800/50">
          {data.invoices.map((invoice: any) => {
            const isCash = invoice.paymentSource === 'CASH_PASS';
            const isDiscounted = !isCash && parseFloat(invoice.amount) < parseFloat(invoice.subtotal);

            return (
              <div key={invoice.id} className="px-5 py-3 flex items-center justify-between gap-3 hover:bg-zinc-900/40 transition-colors">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-white truncate">{invoice.storefrontName}</p>
                    {isCash && (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase bg-emerald-500/10 text-emerald-300 border border-emerald-500/25 shrink-0">
                        <Banknote size={9} /> {invoice.paymentMethod || copy.CASH_PASS_BADGE}
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] font-mono text-zinc-500 truncate">
                    {invoice.date}
                    {isCash && invoice.lineItem ? ` · ${invoice.lineItem}` : invoice.customerEmail ? ` · ${invoice.customerEmail}` : ''}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <span className="text-sm font-mono font-bold text-emerald-400 block">${formatCurrency(invoice.amount)}</span>
                    {isDiscounted && (
                      <span className="text-[9px] font-mono text-rose-400/80 line-through block">${formatCurrency(invoice.subtotal)}</span>
                    )}
                  </div>

                  {(invoice.hostedUrl || invoice.pdfUrl) && (
                    <div className="flex items-center gap-1.5">
                      {invoice.hostedUrl && (
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); onViewReceipt(invoice.hostedUrl); }}
                          className="p-1.5 rounded-lg bg-zinc-900 text-cyan-400 hover:bg-cyan-500/15 border border-zinc-800 transition-colors cursor-pointer"
                          title={copy.VIEW_RECEIPT_TITLE}
                        >
                          <Eye size={13} />
                        </button>
                      )}
                      {invoice.pdfUrl && (
                        <a
                          href={invoice.pdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="p-1.5 rounded-lg bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800 transition-colors"
                          title={copy.DOWNLOAD_PDF_TITLE}
                        >
                          <Download size={13} />
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}