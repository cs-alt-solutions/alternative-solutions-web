/* src/components/dashboard/ledger/ProjectionEngineTab.tsx */
'use client';

import React, { useState, useEffect } from 'react';
import { getLedgerSnapshot } from '@/app/actions/billing';
import { SYSTEM_CONFIG } from '@/utils/glossary';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';
import {
  Calculator,
  Target,
  Flame,
  Briefcase,
  Loader2,
  Zap,
  Landmark,
  Settings2,
  RotateCcw,
  AlertTriangle,
} from 'lucide-react';

const DEFAULT_STANDARD_RATE = 5;
const DEFAULT_PRO_RATE = 15;

const formatSignedCurrency = (val: number) => {
  const sign = val >= 0 ? '+' : '-';
  return `${sign}$${Math.abs(val).toFixed(2)}`;
};

export default function ProjectionEngineTab() {
  const matrix = SYSTEM_CONFIG.PAYROLL_MATRIX;

  // Dynamic pricing levers
  const [foundationRate, setFoundationRate] = useState(DEFAULT_STANDARD_RATE);
  const [proRate, setProRate] = useState(DEFAULT_PRO_RATE);

  // Locked reality baseline (1:1 mirror of getLedgerSnapshot)
  const [reality, setReality] = useState({
    foundation: 0,
    pro: 0,
    actualNetMrr: 0,
    discount: 0,
    atRiskAmount: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  // Itemized monthly burn rate
  const [rent, setRent] = useState(1000);
  const [utilities, setUtilities] = useState(200);
  const [dependentCare, setDependentCare] = useState(300);
  const [bizOverhead, setBizOverhead] = useState(150);

  // Projection levers
  const [partTimeHours, setPartTimeHours] = useState(20);
  const [partTimeRate, setPartTimeRate] = useState(18);
  const [otherExternalFuel, setOtherExternalFuel] = useState(0);
  const [newFoundationGoal, setNewFoundationGoal] = useState(0);
  const [newProGoal, setNewProGoal] = useState(0);
  const [clientBuilds, setClientBuilds] = useState(0);
  const [supportIncome, setSupportIncome] = useState(400);

  useEffect(() => {
    let active = true;

    getLedgerSnapshot().then((res) => {
      if (!active) return;
      if (res.success) {
        setReality({
          foundation: res.metrics.foundation,
          pro: res.metrics.pro,
          actualNetMrr: res.metrics.net,
          discount: res.metrics.discount,
          atRiskAmount: res.health.atRiskAmount,
        });
      }
      setIsLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  const isCustomPricing =
    foundationRate !== DEFAULT_STANDARD_RATE || proRate !== DEFAULT_PRO_RATE;

  // Baseline MRR: exact Ledger Net MRR at default rates, or simulated gross minus active discounts when sliding prices
  const baselineMrr = isCustomPricing
    ? Math.max(0, reality.foundation * foundationRate + reality.pro * proRate - reality.discount)
    : reality.actualNetMrr;

  // Fixed burn totals
  const personalBurn = rent + utilities + dependentCare;
  const totalBurn = personalBurn + bizOverhead;

  // Projected income
  const projectedW2 = partTimeHours * partTimeRate * 4;
  const projectedNewFoundation = newFoundationGoal * foundationRate;
  const projectedNewPro = newProGoal * proRate;

  const taxableGross =
    baselineMrr +
    projectedW2 +
    otherExternalFuel +
    projectedNewFoundation +
    projectedNewPro +
    clientBuilds;

  const totalGross = taxableGross + supportIncome;

  // Payroll matrix wallet splits
  const personalPct = Math.round(matrix.PERSONAL * 100);
  const businessPct = Math.round(matrix.BUSINESS * 100);
  const vaultPct = Math.round(matrix.VAULT * 100);

  const survivalWallet = taxableGross * matrix.PERSONAL + supportIncome;
  const bizWallet = taxableGross * matrix.BUSINESS;
  const vaultWallet = taxableGross * matrix.VAULT;

  const netSurvival = survivalWallet - personalBurn;
  const netBusiness = bizWallet - bizOverhead;
  const isSurviving = netSurvival >= 0;
  const isBizCovered = netBusiness >= 0;

  // How many new sites would close a survival gap (accounting for matrix.PERSONAL split)
  const survivalGap = Math.max(0, -netSurvival);
  const grossNeededForGap = matrix.PERSONAL > 0 ? survivalGap / matrix.PERSONAL : 0;
  const proSitesToCloseGap = proRate > 0 ? Math.ceil(grossNeededForGap / proRate) : 0;
  const stdSitesToCloseGap =
    foundationRate > 0 ? Math.ceil(grossNeededForGap / foundationRate) : 0;

  const safeNum = (val: string) => Math.max(0, Number(val) || 0);

  const handleResetRates = () => {
    setFoundationRate(DEFAULT_STANDARD_RATE);
    setProRate(DEFAULT_PRO_RATE);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-20">
      {/* HEADER */}
      <div className={`${DASHBOARD_UI.PANEL} flex flex-col sm:flex-row sm:items-center justify-between gap-4`}>
        <div>
          <h2 className={`${DASHBOARD_UI.TEXT.SECTION_TITLE} flex items-center gap-2 text-base`}>
            <Calculator size={18} className="text-purple-400 shrink-0" /> Projection Sandbox
          </h2>
          <p className={`${DASHBOARD_UI.TEXT.META} text-zinc-400 mt-0.5`}>
            Blend live Ledger MRR with pricing experiments and monthly fuel levers.
          </p>
        </div>

        {isCustomPricing && (
          <button
            type="button"
            onClick={handleResetRates}
            className={DASHBOARD_UI.CONTROL.BTN_SECONDARY}
          >
            <RotateCcw size={13} /> Reset Rates ($5 / $15)
          </button>
        )}
      </div>

      {/* LOCKED REALITY BASELINE STRIP */}
      <div className={`${DASHBOARD_UI.HAIRLINE_GRID} grid grid-cols-1 md:grid-cols-3`}>
        <div className={DASHBOARD_UI.HAIRLINE_CELL}>
          <p className={`${DASHBOARD_UI.TEXT.EYEBROW} flex items-center gap-1.5 text-emerald-400`}>
            <Zap size={13} /> Locked Reality (Baseline)
          </p>
          {isLoading ? (
            <div className="mt-2 text-xs font-mono text-zinc-500 flex items-center gap-2">
              <Loader2 size={13} className="animate-spin" /> Syncing Ledger...
            </div>
          ) : (
            <>
              <p className="text-2xl font-black text-emerald-400 font-mono mt-1.5">
                +${baselineMrr.toFixed(2)}
                <span className="text-xs font-normal text-zinc-500">/mo</span>
              </p>
              <p className="text-[11px] font-mono text-zinc-500 mt-1">
                {reality.foundation} Standard · {reality.pro} Pro
                {isCustomPricing ? ' (simulated rate)' : ' (live Ledger MRR)'}
              </p>
            </>
          )}
        </div>

        <div className={DASHBOARD_UI.HAIRLINE_CELL}>
          <p className={`${DASHBOARD_UI.TEXT.EYEBROW} flex items-center gap-1.5 text-orange-400`}>
            <Flame size={13} /> Total Monthly Burn
          </p>
          <p className="text-2xl font-black text-white font-mono mt-1.5">
            ${totalBurn.toFixed(2)}
          </p>
          <p className="text-[11px] font-mono text-zinc-500 mt-1">
            ${personalBurn.toFixed(0)} Personal · ${bizOverhead.toFixed(0)} Business
          </p>
        </div>

        <div className={DASHBOARD_UI.HAIRLINE_CELL}>
          <p className={`${DASHBOARD_UI.TEXT.EYEBROW} flex items-center gap-1.5 text-cyan-400`}>
            <Target size={13} /> Projected Monthly Gross
          </p>
          <p className="text-2xl font-black text-white font-mono mt-1.5">
            ${totalGross.toFixed(2)}
          </p>
          {reality.atRiskAmount > 0 ? (
            <p className="text-[11px] font-mono text-red-400 mt-1 flex items-center gap-1">
              <AlertTriangle size={11} /> ${reality.atRiskAmount}/mo currently past due
            </p>
          ) : (
            <p className="text-[11px] font-mono text-zinc-500 mt-1">
              ${taxableGross.toFixed(0)} taxable · ${supportIncome.toFixed(0)} support
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT COLUMN: VARIABLES & LEVERS */}
        <div className="lg:col-span-7 space-y-6">
          {/* 1. SUBSCRIPTION PRICING ENGINE */}
          <div className={`${DASHBOARD_UI.PANEL} space-y-4`}>
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800/70">
              <h3 className={`${DASHBOARD_UI.TEXT.SECTION_TITLE} flex items-center gap-2`}>
                <Settings2 size={15} className="text-purple-400" /> Subscription Pricing Engine
              </h3>
              <span className={`${DASHBOARD_UI.TEXT.META} text-zinc-500`}>
                {isCustomPricing ? 'Custom scenario active' : 'Live rates ($5 / $15)'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className={DASHBOARD_UI.TEXT.EYEBROW}>Standard Tier</label>
                  <span className="text-sm text-cyan-400 font-mono font-bold">
                    ${foundationRate}/mo
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={50}
                  value={foundationRate}
                  onChange={(e) => setFoundationRate(Number(e.target.value))}
                  className="w-full accent-cyan-400 cursor-ew-resize"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className={DASHBOARD_UI.TEXT.EYEBROW}>Professional Tier</label>
                  <span className="text-sm text-fuchsia-400 font-mono font-bold">
                    ${proRate}/mo
                  </span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={150}
                  value={proRate}
                  onChange={(e) => setProRate(Number(e.target.value))}
                  className="w-full accent-fuchsia-400 cursor-ew-resize"
                />
              </div>
            </div>

            <p className="text-[11px] font-mono text-zinc-500">
              Adjusting tier rates recalculates both your Locked Reality baseline and new sales projections.
            </p>
          </div>

          {/* 2. ITEMIZED BURN RATE */}
          <div className={`${DASHBOARD_UI.PANEL} space-y-1`}>
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800/70">
              <h3 className={`${DASHBOARD_UI.TEXT.SECTION_TITLE} flex items-center gap-2`}>
                <Flame size={15} className="text-orange-400" /> Itemized Burn Rate
              </h3>
              <span className="text-xs font-mono font-bold text-orange-400">
                ${totalBurn.toFixed(2)}/mo
              </span>
            </div>

            <div className={DASHBOARD_UI.LIST}>
              <div className="py-3 flex items-center justify-between gap-4">
                <div>
                  <label className="text-sm font-semibold text-white block">Rent</label>
                  <span className="text-[11px] font-mono text-zinc-500">Monthly housing</span>
                </div>
                <input
                  type="number"
                  min={0}
                  value={rent}
                  onChange={(e) => setRent(safeNum(e.target.value))}
                  className={`${DASHBOARD_UI.CONTROL.INPUT} w-32 text-right font-mono`}
                />
              </div>

              <div className="py-3 flex items-center justify-between gap-4">
                <div>
                  <label className="text-sm font-semibold text-white block">Utilities</label>
                  <span className="text-[11px] font-mono text-zinc-500">Electric, water, internet</span>
                </div>
                <input
                  type="number"
                  min={0}
                  value={utilities}
                  onChange={(e) => setUtilities(safeNum(e.target.value))}
                  className={`${DASHBOARD_UI.CONTROL.INPUT} w-32 text-right font-mono`}
                />
              </div>

              <div className="py-3 flex items-center justify-between gap-4">
                <div>
                  <label className="text-sm font-semibold text-purple-300 block">
                    Dependent Care
                  </label>
                  <span className="text-[11px] font-mono text-zinc-500">Camp, school, care</span>
                </div>
                <input
                  type="number"
                  min={0}
                  value={dependentCare}
                  onChange={(e) => setDependentCare(safeNum(e.target.value))}
                  className={`${DASHBOARD_UI.CONTROL.INPUT} w-32 text-right font-mono`}
                />
              </div>

              <div className="py-3 last:pb-0 flex items-center justify-between gap-4">
                <div>
                  <label className="text-sm font-semibold text-cyan-300 block">
                    Business Overhead
                  </label>
                  <span className="text-[11px] font-mono text-zinc-500">
                    Servers, domains, software (funded by Business Fuel)
                  </span>
                </div>
                <input
                  type="number"
                  min={0}
                  value={bizOverhead}
                  onChange={(e) => setBizOverhead(safeNum(e.target.value))}
                  className={`${DASHBOARD_UI.CONTROL.INPUT} w-32 text-right font-mono`}
                />
              </div>
            </div>
          </div>

          {/* 3. INCOME PROJECTION LEVERS */}
          <div className={`${DASHBOARD_UI.PANEL} space-y-5`}>
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800/70">
              <h3 className={`${DASHBOARD_UI.TEXT.SECTION_TITLE} flex items-center gap-2`}>
                <Briefcase size={15} className="text-cyan-400" /> Projection Levers
              </h3>
              <span className="text-xs font-mono text-zinc-400">Monthly additions</span>
            </div>

            {/* W-2 / Part-Time Hours + Editable Rate */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-sm font-semibold text-white">
                  Part-Time / W-2 Hours (Weekly)
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono text-zinc-500">$/hr</span>
                  <input
                    type="number"
                    min={0}
                    step="0.5"
                    value={partTimeRate}
                    onChange={(e) => setPartTimeRate(safeNum(e.target.value))}
                    className={`${DASHBOARD_UI.CONTROL.INPUT} w-20 py-1 px-2 text-right font-mono text-xs`}
                  />
                  <span className="text-sm font-mono font-bold text-cyan-400 min-w-22 text-right">
                    +${projectedW2.toFixed(0)}/mo
                  </span>
                </div>
              </div>
              <input
                type="range"
                min={0}
                max={40}
                value={partTimeHours}
                onChange={(e) => setPartTimeHours(Number(e.target.value))}
                className="w-full accent-cyan-400 cursor-ew-resize"
              />
              <div className="flex justify-between text-[10px] font-mono text-zinc-500">
                <span>0 hrs</span>
                <span>
                  {partTimeHours} hrs/wk × ${partTimeRate}/hr × 4 wks
                </span>
                <span>40 hrs</span>
              </div>
            </div>

            {/* New Standard Sales */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-sm font-semibold text-emerald-300">
                  New Standard Sites (${foundationRate}/mo)
                </label>
                <span className="text-sm font-mono font-bold text-emerald-400">
                  +${projectedNewFoundation.toFixed(0)}/mo
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={50}
                value={newFoundationGoal}
                onChange={(e) => setNewFoundationGoal(Number(e.target.value))}
                className="w-full accent-emerald-400 cursor-ew-resize"
              />
              <div className="flex justify-between text-[10px] font-mono text-zinc-500">
                <span>0</span>
                <span>Goal: +{newFoundationGoal} sites</span>
                <span>50</span>
              </div>
            </div>

            {/* New Pro Sales */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-sm font-semibold text-fuchsia-300">
                  New Professional Sites (${proRate}/mo)
                </label>
                <span className="text-sm font-mono font-bold text-fuchsia-400">
                  +${projectedNewPro.toFixed(0)}/mo
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={50}
                value={newProGoal}
                onChange={(e) => setNewProGoal(Number(e.target.value))}
                className="w-full accent-fuchsia-400 cursor-ew-resize"
              />
              <div className="flex justify-between text-[10px] font-mono text-zinc-500">
                <span>0</span>
                <span>Goal: +{newProGoal} sites</span>
                <span>50</span>
              </div>
            </div>

            {/* One-off & Non-Taxable Support Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-zinc-800/70">
              <div>
                <label className={`${DASHBOARD_UI.TEXT.EYEBROW} block mb-1.5`}>
                  Custom Builds
                </label>
                <input
                  type="number"
                  min={0}
                  value={clientBuilds}
                  onChange={(e) => setClientBuilds(safeNum(e.target.value))}
                  className={`${DASHBOARD_UI.CONTROL.INPUT} text-right font-mono`}
                />
              </div>

              <div>
                <label className={`${DASHBOARD_UI.TEXT.EYEBROW} block mb-1.5`}>
                  Other Fuel / Side
                </label>
                <input
                  type="number"
                  min={0}
                  value={otherExternalFuel}
                  onChange={(e) => setOtherExternalFuel(safeNum(e.target.value))}
                  className={`${DASHBOARD_UI.CONTROL.INPUT} text-right font-mono`}
                />
              </div>

              <div>
                <label className={`${DASHBOARD_UI.TEXT.EYEBROW} block mb-1.5`}>
                  Support (Non-Tax)
                </label>
                <input
                  type="number"
                  min={0}
                  value={supportIncome}
                  onChange={(e) => setSupportIncome(safeNum(e.target.value))}
                  className={`${DASHBOARD_UI.CONTROL.INPUT} text-right font-mono`}
                />
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: THE REALITY CHECK */}
        <div className="lg:col-span-5">
          <div className={`${DASHBOARD_UI.PANEL} sticky top-6 space-y-5`}>
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800/70">
              <h3 className={`${DASHBOARD_UI.TEXT.SECTION_TITLE} flex items-center gap-2`}>
                <Target size={15} className="text-emerald-400" /> The Reality Check
              </h3>
              <span className="text-[10px] font-mono text-zinc-500 uppercase">
                {personalPct} / {businessPct} / {vaultPct} Split
              </span>
            </div>

            {/* WALLET BREAKDOWN */}
            <div className="space-y-3">
              <div>
                <p className={DASHBOARD_UI.TEXT.EYEBROW}>Total Projected Gross</p>
                <p className="text-3xl font-black text-white font-mono mt-1">
                  ${totalGross.toFixed(2)}
                </p>
              </div>

              {/* Visual Split Bar */}
              <div className="w-full h-2 rounded-full bg-zinc-900 overflow-hidden flex">
                <div className="bg-white/90 h-full" style={{ width: `${personalPct}%` }} />
                <div className="bg-cyan-400 h-full" style={{ width: `${businessPct}%` }} />
                <div className="bg-emerald-400 h-full" style={{ width: `${vaultPct}%` }} />
              </div>

              <div className={DASHBOARD_UI.LIST}>
                <div className="py-2.5 flex items-center justify-between text-xs font-mono">
                  <span className="text-zinc-400">
                    Survival Wallet ({personalPct}% + support)
                  </span>
                  <span className="text-sm font-bold text-white">
                    ${survivalWallet.toFixed(2)}
                  </span>
                </div>
                <div className="py-2.5 flex items-center justify-between text-xs font-mono">
                  <span className="text-zinc-400">Business Fuel ({businessPct}%)</span>
                  <span className="text-sm font-bold text-cyan-400">
                    ${bizWallet.toFixed(2)}
                  </span>
                </div>
                <div className="py-2.5 last:pb-0 flex items-center justify-between text-xs font-mono">
                  <span className="text-zinc-400 flex items-center gap-1.5">
                    <Landmark size={12} className="text-emerald-400" /> IRS Tax Vault ({vaultPct}%)
                  </span>
                  <span className="text-sm font-bold text-emerald-400">
                    ${vaultWallet.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            {/* SURVIVAL STATUS CARD */}
            <div
              className={`p-5 rounded-xl border ${
                isSurviving
                  ? 'bg-emerald-500/10 border-emerald-500/30'
                  : 'bg-orange-500/10 border-orange-500/30'
              }`}
            >
              <p
                className={`text-[10px] font-mono font-bold uppercase tracking-widest ${
                  isSurviving ? 'text-emerald-400' : 'text-orange-400'
                }`}
              >
                {isSurviving ? 'Survival Funded' : 'Survival Deficit'}
              </p>
              <p className="text-2xl font-black text-white font-mono mt-1">
                {formatSignedCurrency(netSurvival)}
              </p>
              <p className="text-xs font-mono text-zinc-400 mt-2">
                {isSurviving
                  ? `Covers $${personalBurn.toFixed(0)} in rent, utilities, and care with buffer to spare.`
                  : `Need +${proSitesToCloseGap} Pro sites (or +${stdSitesToCloseGap} Standard sites) to close this gap.`}
              </p>
            </div>

            {/* BUSINESS FUEL COVERAGE CARD */}
            <div
              className={`p-4 rounded-xl border flex items-center justify-between gap-3 ${
                isBizCovered
                  ? 'bg-zinc-900/60 border-zinc-800'
                  : 'bg-amber-500/10 border-amber-500/30'
              }`}
            >
              <div>
                <p
                  className={`text-[10px] font-mono font-bold uppercase tracking-widest ${
                    isBizCovered ? 'text-cyan-400' : 'text-amber-400'
                  }`}
                >
                  {isBizCovered ? 'Business Overhead Covered' : 'Business Fuel Shortfall'}
                </p>
                <p className="text-[11px] font-mono text-zinc-400 mt-0.5">
                  ${bizWallet.toFixed(0)} fuel vs. ${bizOverhead.toFixed(0)} overhead
                </p>
              </div>
              <span
                className={`text-base font-mono font-black shrink-0 ${
                  isBizCovered ? 'text-emerald-400' : 'text-amber-400'
                }`}
              >
                {formatSignedCurrency(netBusiness)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}