/* src/components/dashboard/ledger/feed/GlobalPaymentHistory.tsx */
'use client';

import React, { useState, useMemo } from 'react';
import { Loader2, Download, Eye, ChevronDown, ChevronUp, Receipt } from 'lucide-react';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';

interface GlobalPaymentHistoryProps {
  globalInvoices: any[];
  isInvoicesLoading: boolean;
  onViewReceipt: (url: string) => void;
  selectedMonth?: string | null;
  onToggleMonth?: (month: string | null) => void;
}

const formatCurrency = (val: any) => {
  if (val === null || val === undefined) return '0.00';
  const num = Number(val);
  return isNaN(num) ? '0.00' : num.toFixed(2);
};

export default function GlobalPaymentHistory({
  globalInvoices,
  isInvoicesLoading,
  onViewReceipt,
  selectedMonth,
  onToggleMonth,
}: GlobalPaymentHistoryProps) {
  const [historyFilter, setHistoryFilter] = useState<'ALL' | 'PROMO' | 'FOUNDATION' | 'PRO'>('ALL');
  const [localExpanded, setLocalExpanded] = useState<string | null | undefined>(undefined);

  const displayHistory = useMemo(
    () =>
      globalInvoices.filter((inv) => {
        if (historyFilter === 'PROMO') return parseFloat(inv.amount) < parseFloat(inv.subtotal);
        if (historyFilter === 'FOUNDATION') {
          return (
            inv.lineItem?.toLowerCase().includes('foundation') ||
            inv.lineItem?.toLowerCase().includes('standard')
          );
        }
        if (historyFilter === 'PRO') {
          return (
            inv.lineItem?.toLowerCase().includes('pro') ||
            inv.lineItem?.toLowerCase().includes('professional')
          );
        }
        return true;
      }),
    [globalInvoices, historyFilter]
  );

  const sortedMonths = useMemo(() => {
    const grouped = displayHistory.reduce((acc: Record<string, any>, inv: any) => {
      const dateObj = new Date(inv.createdAt || inv.date || Date.now());
      const monthYear = dateObj.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

      if (!acc[monthYear]) {
        acc[monthYear] = {
          invoices: [],
          total: 0,
          foundationCount: 0,
          proCount: 0,
          timestamp: new Date(dateObj.getFullYear(), dateObj.getMonth(), 1).getTime(),
        };
      }

      acc[monthYear].invoices.push(inv);
      acc[monthYear].total += Number(inv.amount) || 0;

      if (
        inv.lineItem?.toLowerCase().includes('pro') ||
        inv.lineItem?.toLowerCase().includes('professional')
      ) {
        acc[monthYear].proCount++;
      } else {
        acc[monthYear].foundationCount++;
      }

      return acc;
    }, {});

    return Object.entries(grouped).sort((a: any, b: any) => b[1].timestamp - a[1].timestamp);
  }, [displayHistory]);

  // Controlled by chart click if provided, otherwise defaults cleanly to the latest month (zero useEffect)
  const effectiveExpandedMonth =
    selectedMonth !== undefined
      ? selectedMonth
      : localExpanded !== undefined
        ? localExpanded
        : sortedMonths[0]?.[0] ?? null;

  const handleToggle = (month: string) => {
    const next = effectiveExpandedMonth === month ? null : month;
    if (onToggleMonth) onToggleMonth(next);
    else setLocalExpanded(next);
  };

  const filters = [
    { id: 'ALL', label: 'All', active: 'bg-zinc-800 text-white' },
    { id: 'PROMO', label: 'Promos', active: 'bg-amber-500/15 text-amber-400' },
    { id: 'FOUNDATION', label: 'Std', active: 'bg-cyan-500/15 text-cyan-400' },
    { id: 'PRO', label: 'Pro', active: 'bg-fuchsia-500/15 text-fuchsia-400' },
  ] as const;

  return (
    <div className={`${DASHBOARD_UI.PANEL} p-0 overflow-hidden flex flex-col min-h-96`}>
      {/* HEADER & FILTERS */}
      <div className="px-5 py-4 border-b border-zinc-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2">
          <Receipt size={15} className="text-cyan-400 shrink-0" />
          <h3 className={DASHBOARD_UI.TEXT.SECTION_TITLE}>Payment History</h3>
        </div>

        <div className="flex bg-zinc-950 p-1 rounded-lg border border-zinc-800/80 self-start sm:self-auto">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setHistoryFilter(f.id)}
              className={`px-3 py-1 text-[10px] font-mono font-bold uppercase tracking-wider rounded transition-colors cursor-pointer ${
                historyFilter === f.id ? f.active : 'text-zinc-500 hover:text-zinc-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* MONTHLY ACCORDION FEED */}
      <div className="flex-1 divide-y divide-zinc-800/70 overflow-y-auto custom-scrollbar">
        {isInvoicesLoading ? (
          <div className="py-12 flex flex-col items-center justify-center">
            <Loader2 size={22} className="animate-spin text-cyan-400 mb-3" />
            <span className="text-zinc-500 font-mono text-xs uppercase tracking-widest">
              Compiling Monthly Ledger...
            </span>
          </div>
        ) : sortedMonths.length === 0 ? (
          <div className="py-12 text-center text-zinc-500 font-mono text-xs uppercase tracking-widest px-4">
            No payment history matching this filter.
          </div>
        ) : (
          sortedMonths.map(([month, data]: [string, any]) => {
            const isExpanded = effectiveExpandedMonth === month;

            return (
              <div key={month}>
                <button
                  type="button"
                  onClick={() => handleToggle(month)}
                  className={`w-full flex items-center justify-between px-5 py-3.5 transition-colors cursor-pointer ${
                    isExpanded ? 'bg-zinc-900/70' : 'hover:bg-zinc-900/40'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {isExpanded ? (
                      <ChevronUp size={15} className="text-cyan-400" />
                    ) : (
                      <ChevronDown size={15} className="text-zinc-500" />
                    )}
                    <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                      {month}
                    </h4>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="hidden sm:flex gap-1.5">
                      {data.foundationCount > 0 && (
                        <span className="text-[9px] font-mono text-cyan-400 bg-cyan-500/10 px-1.5 py-0.5 rounded border border-cyan-500/20">
                          {data.foundationCount} STD
                        </span>
                      )}
                      {data.proCount > 0 && (
                        <span className="text-[9px] font-mono text-fuchsia-400 bg-fuchsia-500/10 px-1.5 py-0.5 rounded border border-fuchsia-500/20">
                          {data.proCount} PRO
                        </span>
                      )}
                    </div>
                    <span className="text-sm font-mono font-bold text-emerald-400">
                      ${formatCurrency(data.total)}
                    </span>
                  </div>
                </button>

                {isExpanded && (
                  <div className="bg-zinc-950/70 border-t border-zinc-800/60 divide-y divide-zinc-800/50">
                    {data.invoices.map((invoice: any) => {
                      const isDiscounted = parseFloat(invoice.amount) < parseFloat(invoice.subtotal);
                      return (
                        <div
                          key={invoice.id}
                          className="px-5 py-3 flex items-center justify-between gap-3 hover:bg-zinc-900/40 transition-colors group"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-white truncate">
                              {invoice.storefrontName}
                            </p>
                            <p className="text-[10px] font-mono text-zinc-500 truncate">
                              {invoice.date}
                              {invoice.customerEmail ? ` · ${invoice.customerEmail}` : ''}
                            </p>
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            <div className="text-right">
                              <span className="text-sm font-mono font-bold text-emerald-400 block">
                                ${formatCurrency(invoice.amount)}
                              </span>
                              {isDiscounted && (
                                <span className="text-[9px] font-mono text-rose-400/80 line-through block">
                                  ${formatCurrency(invoice.subtotal)}
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5">
                              {invoice.hostedUrl && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onViewReceipt(invoice.hostedUrl);
                                  }}
                                  className="p-1.5 rounded-lg bg-zinc-900 text-cyan-400 hover:bg-cyan-500/15 border border-zinc-800 transition-colors cursor-pointer"
                                  title="View Web Invoice"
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
                                  title="Download PDF Receipt"
                                >
                                  <Download size={13} />
                                </a>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}