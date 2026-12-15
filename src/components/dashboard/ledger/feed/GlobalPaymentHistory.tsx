/* src/components/dashboard/ledger/feed/GlobalPaymentHistory.tsx */
'use client';

import React, { useMemo, useState } from 'react';
import { Loader2, Receipt } from 'lucide-react';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';
import { LEDGER_COPY } from '@/config/dashboard/ledger';
import PaymentMonthGroup from './PaymentMonthGroup';

type HistoryFilter = 'ALL' | 'CASH' | 'PROMO' | 'FOUNDATION' | 'PRO';

interface GlobalPaymentHistoryProps {
  globalInvoices: any[];
  isInvoicesLoading: boolean;
  onViewReceipt: (url: string) => void;
  selectedMonth?: string | null;
  onToggleMonth?: (month: string | null) => void;
}

const ACTIVE_PILL: Record<HistoryFilter, string> = {
  ALL: 'bg-zinc-800 text-white',
  CASH: 'bg-emerald-500/15 text-emerald-300',
  PROMO: 'bg-amber-500/15 text-amber-400',
  FOUNDATION: 'bg-cyan-500/15 text-cyan-400',
  PRO: 'bg-fuchsia-500/15 text-fuchsia-400',
};

export default function GlobalPaymentHistory({
  globalInvoices,
  isInvoicesLoading,
  onViewReceipt,
  selectedMonth,
  onToggleMonth,
}: GlobalPaymentHistoryProps) {
  const [historyFilter, setHistoryFilter] = useState<HistoryFilter>('ALL');
  const [localExpanded, setLocalExpanded] = useState<string | null | undefined>(undefined);
  const copy = LEDGER_COPY.FEED;

  const displayHistory = useMemo(
    () =>
      globalInvoices.filter((inv) => {
        const isCash = inv.paymentSource === 'CASH_PASS';
        const line = String(inv.lineItem || '').toLowerCase();
        if (historyFilter === 'CASH') return isCash;
        if (historyFilter === 'PROMO') return !isCash && parseFloat(inv.amount) < parseFloat(inv.subtotal);
        if (historyFilter === 'FOUNDATION') return line.includes('foundation') || line.includes('standard');
        if (historyFilter === 'PRO') return line.includes('pro') || line.includes('professional');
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
          cashCount: 0,
          timestamp: new Date(dateObj.getFullYear(), dateObj.getMonth(), 1).getTime(),
        };
      }
      acc[monthYear].invoices.push(inv);
      acc[monthYear].total += Number(inv.amount) || 0;

      if (inv.paymentSource === 'CASH_PASS') {
        acc[monthYear].cashCount++;
      } else {
        const line = String(inv.lineItem || '').toLowerCase();
        if (line.includes('pro') || line.includes('professional')) acc[monthYear].proCount++;
        else acc[monthYear].foundationCount++;
      }
      return acc;
    }, {});

    return Object.entries(grouped).sort((a: any, b: any) => b[1].timestamp - a[1].timestamp);
  }, [displayHistory]);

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

  return (
    <div className={`${DASHBOARD_UI.PANEL_FLUSH} flex flex-col min-h-96`}>
      <div className="px-5 py-4 border-b border-zinc-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2">
          <Receipt size={15} className="text-cyan-400 shrink-0" />
          <h3 className={DASHBOARD_UI.TEXT.SECTION_TITLE}>{copy.TITLE}</h3>
        </div>

        <div className="flex bg-zinc-950 p-1 rounded-lg border border-zinc-800/80 self-start sm:self-auto">
          {copy.FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setHistoryFilter(f.id)}
              className={`px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider rounded transition-colors cursor-pointer ${
                historyFilter === f.id ? ACTIVE_PILL[f.id] : 'text-zinc-500 hover:text-zinc-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 divide-y divide-zinc-800/70 overflow-y-auto custom-scrollbar">
        {isInvoicesLoading ? (
          <div className="py-12 flex flex-col items-center justify-center">
            <Loader2 size={22} className="animate-spin text-cyan-400 mb-3" />
            <span className="text-zinc-500 font-mono text-xs uppercase tracking-widest">{copy.LOADING}</span>
          </div>
        ) : sortedMonths.length === 0 ? (
          <div className="py-12 text-center text-zinc-500 font-mono text-xs uppercase tracking-widest px-4">
            {copy.EMPTY}
          </div>
        ) : (
          sortedMonths.map(([month, data]: [string, any]) => (
            <PaymentMonthGroup
              key={month}
              month={month}
              data={data}
              isExpanded={effectiveExpandedMonth === month}
              onToggle={() => handleToggle(month)}
              onViewReceipt={onViewReceipt}
            />
          ))
        )}
      </div>
    </div>
  );
}