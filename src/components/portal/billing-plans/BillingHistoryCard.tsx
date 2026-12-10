/* src/components/portal/billing-plans/BillingHistoryCard.tsx */
'use client';

import React from 'react';
import { Receipt, ExternalLink } from 'lucide-react';
import type { BillingMethod } from '@/utils/portal';

interface InvoiceItem {
  id: string;
  date: string;
  amount: string | number;
  status: string;
  hostedUrl?: string | null;
  pdfUrl?: string | null;
}

interface BillingHistoryCardProps {
  billingMethod: BillingMethod;
  invoices: InvoiceItem[];
}

export default function BillingHistoryCard({ billingMethod, invoices }: BillingHistoryCardProps) {
  const isOffline = billingMethod === 'CASH' || billingMethod === 'BARTER';

  return (
    <div className="bg-black/40 border border-white/5 rounded-3xl p-6 flex flex-col max-h-96 shadow-xl">
      <div className="flex items-center gap-3 mb-4 pb-4 border-b border-white/5 shrink-0">
        <Receipt size={16} className="text-emerald-500" />
        <h3 className="text-sm font-bold text-white uppercase tracking-widest">
          {isOffline ? 'Pass & Receipt Notes' : 'Recent Invoices'}
        </h3>
      </div>

      {isOffline ? (
        <div className="space-y-3 text-xs text-zinc-400 leading-relaxed py-2">
          <p>
            Your workspace is billed via{' '}
            <strong className="text-white">
              {billingMethod === 'CASH' ? 'Prepaid Cash Pass' : 'Partner Trade Agreement'}
            </strong>{' '}
            — no cards are stored on file and nothing auto-drafts.
          </p>
          <p className="text-[11px] text-zinc-500">
            Need a PDF receipt for your bookkeeping or tax records? Drop a quick note in the Support
            Desk and Courtney will send one right over.
          </p>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto pr-2 space-y-2 custom-scrollbar">
          {invoices.length === 0 ? (
            <div className="py-10 flex flex-col items-center justify-center text-center">
              <p className="text-[10px] font-mono text-zinc-600 uppercase tracking-widest">
                No invoice history available yet.
              </p>
            </div>
          ) : (
            invoices.map((inv) => {
              const receiptUrl = inv.hostedUrl || inv.pdfUrl;
              return (
                <div
                  key={inv.id}
                  className="flex items-center justify-between p-3 bg-white/5 hover:bg-white/10 rounded-xl transition-colors border border-transparent hover:border-white/10"
                >
                  <div>
                    <p className="text-xs font-mono text-zinc-300">{inv.date}</p>
                    <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest mt-0.5">
                      ${inv.amount} • {inv.status}
                    </p>
                  </div>
                  {receiptUrl && (
                    <a
                      href={receiptUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 text-zinc-400 hover:text-emerald-400 bg-black/40 rounded-lg border border-white/5 transition-colors"
                      title="View Receipt"
                    >
                      <ExternalLink size={14} />
                    </a>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}