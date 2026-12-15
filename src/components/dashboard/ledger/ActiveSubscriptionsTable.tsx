/* src/components/dashboard/ledger/ActiveSubscriptionsTable.tsx */
'use client';

import React, { useMemo, useState } from 'react';
import { CalendarClock } from 'lucide-react';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';
import { LEDGER_COPY } from '@/config/dashboard/ledger';
import SubscriptionRow from './SubscriptionRow';

type BillingFilter = 'ALL' | 'STRIPE' | 'CASH';

interface ActiveSubscriptionsTableProps {
  storefronts: any[];
  isLoading: boolean;
  onViewReceipt: (url: string) => void;
}

export default function ActiveSubscriptionsTable({
  storefronts,
  isLoading,
  onViewReceipt,
}: ActiveSubscriptionsTableProps) {
  const [expandedStoreId, setExpandedStoreId] = useState<string | null>(null);
  const [filter, setFilter] = useState<BillingFilter>('ALL');
  const copy = LEDGER_COPY.TABLE;

  const filteredStorefronts = useMemo(() => {
    if (filter === 'ALL') return storefronts;
    return storefronts.filter(
      (s) => String(s.billing_method || 'STRIPE').toUpperCase() === filter
    );
  }, [storefronts, filter]);

  return (
    <div className={`${DASHBOARD_UI.PANEL_FLUSH} flex flex-col`}>
      <div className="px-5 py-4 border-b border-zinc-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h3 className={`${DASHBOARD_UI.TEXT.SECTION_TITLE} flex items-center gap-2`}>
            <CalendarClock size={15} className="text-emerald-400" /> {copy.TITLE}
          </h3>
          <span className={`${DASHBOARD_UI.TEXT.META} text-zinc-500`}>
            ({filteredStorefronts.length} {filteredStorefronts.length === 1 ? copy.ACCOUNT_SINGULAR : copy.ACCOUNT_PLURAL})
          </span>
        </div>

        <div className="flex bg-zinc-950 p-1 rounded-lg border border-zinc-800/80 self-start sm:self-auto">
          {copy.FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider rounded transition-colors cursor-pointer ${
                filter === f.id
                  ? f.id === 'CASH'
                    ? 'bg-emerald-500/15 text-emerald-300'
                    : 'bg-zinc-800 text-white'
                  : 'text-zinc-500 hover:text-zinc-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto flex-1">
        <table className="w-full text-left border-collapse whitespace-nowrap">
          <thead>
            <tr className="border-b border-zinc-800/70 bg-zinc-950/60">
              <th className="px-5 py-3 text-[10px] font-mono text-zinc-500 uppercase tracking-widest">{copy.COL_CLIENT}</th>
              <th className="px-4 py-3 text-[10px] font-mono text-zinc-500 uppercase tracking-widest">{copy.COL_BILLING}</th>
              <th className="px-4 py-3 text-[10px] font-mono text-zinc-500 uppercase tracking-widest">{copy.COL_LTV}</th>
              <th className="px-5 py-3 text-[10px] font-mono text-emerald-400 uppercase tracking-widest text-right">{copy.COL_MONTHLY}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/60">
            {isLoading ? (
              <tr>
                <td colSpan={4} className="p-8 text-center text-zinc-500 font-mono text-xs uppercase tracking-widest">
                  {copy.LOADING}
                </td>
              </tr>
            ) : filteredStorefronts.length === 0 ? (
              <tr>
                <td colSpan={4} className="p-8 text-center text-zinc-500 font-mono text-xs uppercase tracking-widest">
                  {copy.EMPTY}
                </td>
              </tr>
            ) : (
              filteredStorefronts.map((store) => (
                <SubscriptionRow
                  key={store.id}
                  store={store}
                  isExpanded={expandedStoreId === store.id}
                  onToggle={() => setExpandedStoreId(expandedStoreId === store.id ? null : store.id)}
                  onViewReceipt={onViewReceipt}
                />
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}