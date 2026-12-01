/* src/components/dashboard/ledger/ExternalFuelTab.tsx */
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { SYSTEM_CONFIG } from '@/utils/glossary';
import { supabase } from '@/utils/supabase';
import { Plus, ArrowDownRight, ArrowUpRight, Receipt, Landmark, Loader2, X } from 'lucide-react';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';

interface LedgerEntry {
  id: string;
  type: 'INCOME' | 'EXPENSE';
  category: string;
  source: string;
  date: string;
  amount: number;
  vault_share: number;
}

export default function ExternalFuelTab() {
  const matrix = SYSTEM_CONFIG.PAYROLL_MATRIX;
  const [view, setView] = useState<'INCOME' | 'EXPENSE'>('INCOME');
  const [transactions, setTransactions] = useState<LedgerEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Quick-log income drawer state
  const [showLogIncome, setShowLogIncome] = useState(false);
  const [sourceName, setSourceName] = useState('');
  const [grossAmount, setGrossAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash App');
  const [isBenefit, setIsBenefit] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const loadEntries = useCallback(async () => {
    const { data, error } = await supabase
      .from('external_income')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      return data.map((item: any) => ({
        id: item.id,
        type: 'INCOME' as const,
        category: item.is_benefit ? 'SUPPORT' : 'W2/1099',
        source: item.source_name,
        date: new Date(item.created_at).toISOString().split('T')[0],
        amount: Number(item.gross_amount) || 0,
        vault_share: Number(item.vault_share) || 0,
      }));
    }
    return [];
  }, []);

  useEffect(() => {
    let active = true;
    loadEntries().then((rows) => {
      if (!active) return;
      setTransactions(rows);
      setIsLoading(false);
    });
    return () => {
      active = false;
    };
  }, [loadEntries]);

  const parsedAmount = parseFloat(grossAmount) || 0;
  const previewPersonal = isBenefit ? parsedAmount : parsedAmount * matrix.PERSONAL;
  const previewBusiness = isBenefit ? 0 : parsedAmount * matrix.BUSINESS;
  const previewVault = isBenefit ? 0 : parsedAmount * matrix.VAULT;

  const handleLogIncome = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sourceName.trim() || parsedAmount <= 0) {
      setFormError('Enter a source name and a valid amount.');
      return;
    }

    setIsSaving(true);
    setFormError(null);

    const { error } = await supabase.from('external_income').insert([
      {
        source_name: sourceName.trim(),
        gross_amount: parsedAmount,
        payment_method: paymentMethod,
        is_benefit: isBenefit,
        personal_share: previewPersonal,
        business_share: previewBusiness,
        vault_share: previewVault,
        description: isBenefit ? 'External Support' : 'External Income',
      },
    ]);

    if (error) {
      setFormError(error.message);
      setIsSaving(false);
      return;
    }

    const updated = await loadEntries();
    setTransactions(updated);
    setSourceName('');
    setGrossAmount('');
    setIsBenefit(false);
    setShowLogIncome(false);
    setIsSaving(false);
  };

  const filteredTransactions = transactions.filter((t) => t.type === view);
  const totalIncoming = transactions
    .filter((t) => t.type === 'INCOME')
    .reduce((sum, t) => sum + t.amount, 0);
  const totalBurn = transactions
    .filter((t) => t.type === 'EXPENSE')
    .reduce((sum, t) => sum + t.amount, 0);
  const totalVault = transactions
    .filter((t) => t.type === 'INCOME')
    .reduce((sum, t) => sum + t.vault_share, 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-20">
      {/* CASH FLOW SUMMARY STRIP */}
      <div className={`${DASHBOARD_UI.HAIRLINE_GRID} grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4`}>
        <div className={DASHBOARD_UI.HAIRLINE_CELL}>
          <p className={`${DASHBOARD_UI.TEXT.EYEBROW} flex items-center gap-1.5 text-emerald-400`}>
            <ArrowDownRight size={13} /> Total Incoming
          </p>
          <p className="text-2xl font-black text-white font-mono mt-2">
            ${totalIncoming.toFixed(2)}
          </p>
        </div>

        <div className={DASHBOARD_UI.HAIRLINE_CELL}>
          <p className={`${DASHBOARD_UI.TEXT.EYEBROW} flex items-center gap-1.5 text-orange-400`}>
            <ArrowUpRight size={13} /> Burn Rate (Expenses)
          </p>
          <p className="text-2xl font-black text-white font-mono mt-2">
            ${totalBurn.toFixed(2)}
          </p>
        </div>

        <div className={DASHBOARD_UI.HAIRLINE_CELL}>
          <p className={`${DASHBOARD_UI.TEXT.EYEBROW} flex items-center gap-1.5 text-cyan-400`}>
            <Landmark size={13} /> Tax / Vault Reserve
          </p>
          <p className="text-2xl font-black text-cyan-400 font-mono mt-2">
            ${totalVault.toFixed(2)}
          </p>
          <p className="text-[10px] font-mono text-zinc-500 mt-1">
            Auto-routed ({Math.round(matrix.VAULT * 100)}% of non-benefit income)
          </p>
        </div>

        <div className={`${DASHBOARD_UI.HAIRLINE_CELL} flex flex-col justify-center gap-2`}>
          <button
            type="button"
            onClick={() => setShowLogIncome((prev) => !prev)}
            className="flex items-center justify-center gap-2 w-full py-2.5 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/30 rounded-lg text-xs font-mono uppercase tracking-widest font-bold transition-colors cursor-pointer"
          >
            <Plus size={14} /> Log Income
          </button>
          <button
            type="button"
            onClick={() => setView('EXPENSE')}
            className="flex items-center justify-center gap-2 w-full py-2.5 bg-zinc-900 text-zinc-400 hover:text-orange-400 hover:border-orange-500/30 border border-zinc-800 rounded-lg text-xs font-mono uppercase tracking-widest font-bold transition-colors cursor-pointer"
            title="Expense logging coming in next pass"
          >
            <Receipt size={14} /> Log Expense
          </button>
        </div>
      </div>

      {/* INLINE QUICK-LOG INCOME PANEL */}
      {showLogIncome && (
        <form onSubmit={handleLogIncome} className={`${DASHBOARD_UI.PANEL} space-y-4`}>
          <div className="flex items-center justify-between pb-3 border-b border-zinc-800/70">
            <h3 className={DASHBOARD_UI.TEXT.SECTION_TITLE}>Log External Income</h3>
            <button
              type="button"
              onClick={() => setShowLogIncome(false)}
              className="text-zinc-500 hover:text-white cursor-pointer"
              aria-label="Close income form"
            >
              <X size={16} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className={`${DASHBOARD_UI.TEXT.EYEBROW} block mb-1.5`}>Source</label>
              <input
                type="text"
                value={sourceName}
                onChange={(e) => setSourceName(e.target.value)}
                placeholder="e.g., Shift / Client / Support"
                className={DASHBOARD_UI.CONTROL.INPUT}
              />
            </div>
            <div>
              <label className={`${DASHBOARD_UI.TEXT.EYEBROW} block mb-1.5`}>Amount ($)</label>
              <input
                type="number"
                step="0.01"
                value={grossAmount}
                onChange={(e) => setGrossAmount(e.target.value)}
                placeholder="0.00"
                className={DASHBOARD_UI.CONTROL.INPUT}
              />
            </div>
            <div>
              <label className={`${DASHBOARD_UI.TEXT.EYEBROW} block mb-1.5`}>Method</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className={DASHBOARD_UI.CONTROL.INPUT}
              >
                <option value="Cash App">Cash App</option>
                <option value="Direct Deposit">Direct Deposit</option>
                <option value="Cash">Cash</option>
                <option value="Venmo">Venmo</option>
                <option value="EBT">EBT</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-zinc-800/70">
            <label className="inline-flex items-center gap-2 text-xs font-mono text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={isBenefit}
                onChange={(e) => setIsBenefit(e.target.checked)}
                className="accent-cyan-400"
              />
              Non-taxable support / benefit (100% survival)
            </label>

            <div className="flex items-center gap-4 text-[11px] font-mono text-zinc-400">
              <span>
                Survival: <strong className="text-white">${previewPersonal.toFixed(2)}</strong>
              </span>
              <span>
                Biz: <strong className="text-cyan-400">${previewBusiness.toFixed(2)}</strong>
              </span>
              <span>
                Vault: <strong className="text-emerald-400">${previewVault.toFixed(2)}</strong>
              </span>
            </div>
          </div>

          {formError && <p className="text-xs font-mono text-red-400">{formError}</p>}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowLogIncome(false)}
              className={DASHBOARD_UI.CONTROL.BTN_SECONDARY}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className={DASHBOARD_UI.CONTROL.BTN_PRIMARY}
            >
              {isSaving ? 'Saving...' : 'Save Entry'}
            </button>
          </div>
        </form>
      )}

      {/* TRANSACTION LEDGER */}
      <div className={`${DASHBOARD_UI.PANEL} p-0 overflow-hidden`}>
        <div className="flex border-b border-zinc-800/80">
          <button
            type="button"
            onClick={() => setView('INCOME')}
            className={`flex-1 py-3 text-xs font-mono uppercase tracking-widest transition-colors cursor-pointer ${
              view === 'INCOME'
                ? 'bg-emerald-500/10 text-emerald-400 border-b-2 border-emerald-400 font-bold'
                : 'text-zinc-500 hover:bg-zinc-900/60 hover:text-zinc-300'
            }`}
          >
            Income History
          </button>
          <button
            type="button"
            onClick={() => setView('EXPENSE')}
            className={`flex-1 py-3 text-xs font-mono uppercase tracking-widest transition-colors cursor-pointer ${
              view === 'EXPENSE'
                ? 'bg-orange-500/10 text-orange-400 border-b-2 border-orange-400 font-bold'
                : 'text-zinc-500 hover:bg-zinc-900/60 hover:text-zinc-300'
            }`}
          >
            Expense History
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse whitespace-nowrap">
            <thead>
              <tr className="border-b border-zinc-800/70 bg-zinc-950/60">
                <th className="px-5 py-3 text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
                  Source / Vendor
                </th>
                <th className="px-4 py-3 text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
                  Date
                </th>
                <th className="px-4 py-3 text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
                  Classification
                </th>
                <th className="px-5 py-3 text-[10px] font-mono text-zinc-500 uppercase tracking-widest text-right">
                  Amount
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {isLoading ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-zinc-500 font-mono text-xs uppercase tracking-widest">
                    <Loader2 size={15} className="animate-spin inline-block mr-2" /> Syncing Ledger...
                  </td>
                </tr>
              ) : filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-zinc-500 font-mono text-xs uppercase tracking-widest">
                    No {view.toLowerCase()} records found.
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((t) => (
                  <tr key={t.id} className="hover:bg-zinc-900/40 transition-colors">
                    <td className="px-5 py-3.5 text-sm text-white font-semibold">{t.source}</td>
                    <td className="px-4 py-3.5 text-xs font-mono text-zinc-400">{t.date}</td>
                    <td className="px-4 py-3.5 text-xs font-mono text-zinc-500">{t.category}</td>
                    <td
                      className={`px-5 py-3.5 text-sm font-mono font-bold text-right ${
                        t.type === 'INCOME' ? 'text-emerald-400' : 'text-orange-400'
                      }`}
                    >
                      {t.type === 'INCOME' ? '+' : '-'}${t.amount.toFixed(2)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}