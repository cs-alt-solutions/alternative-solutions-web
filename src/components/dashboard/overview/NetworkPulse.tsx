/* src/components/dashboard/overview/NetworkPulse.tsx */
'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabase';
import { Layers, ArrowRight, Loader2, CreditCard, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { getGlobalInvoices } from '@/app/actions/billing';
import { OVERVIEW_COPY, classifyStorefront } from '@/config/dashboard/overview';

export default function NetworkPulse() {
  const [counts, setCounts] = useState({ workshop: 0, holding: 0, live: 0, prototypes: 0, total: 0 });
  const [recentInvoices, setRecentInvoices] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const copy = OVERVIEW_COPY.PULSE;

  useEffect(() => {
    const fetchMirrorData = async () => {
      setIsLoading(true);
      try {
        const { data: stores } = await supabase
          .from('storefronts')
          .select('id, business_name, status, is_template');

        let workshop = 0;
        let holding = 0;
        let live = 0;
        let prototypes = 0;

        (stores || []).forEach((s) => {
          const bucket = classifyStorefront(s);
          if (bucket === 'PROTOTYPE') prototypes++;
          else if (bucket === 'LIVE') live++;
          else if (bucket === 'HOLDING') holding++;
          else if (bucket === 'WORKSHOP') workshop++;
        });

        const total = workshop + holding + live + prototypes;
        setCounts({ workshop, holding, live, prototypes, total });

        const invoiceRes = await getGlobalInvoices();
        if (invoiceRes?.success && Array.isArray(invoiceRes.invoices)) {
          setRecentInvoices(invoiceRes.invoices.slice(0, 4));
        }
      } catch (err) {
        console.error('Mirror sync error:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchMirrorData();
  }, []);

  const tiers = [
    { label: copy.TIER_WORKSHOP, count: counts.workshop, dot: 'bg-cyan-400', stroke: '#22d3ee', text: 'text-cyan-400' },
    { label: copy.TIER_HOLDING, count: counts.holding, dot: 'bg-amber-400', stroke: '#fbbf24', text: 'text-amber-400' },
    { label: copy.TIER_LIVE, count: counts.live, dot: 'bg-emerald-400', stroke: '#34d399', text: 'text-emerald-400' },
    { label: copy.TIER_PROTOTYPES, count: counts.prototypes, dot: 'bg-fuchsia-400', stroke: '#e879f9', text: 'text-fuchsia-400' },
  ];

  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const safeTotal = Math.max(1, counts.total);
  let cumulative = 0;

  return (
    <div className="bg-zinc-950/60 border border-zinc-800/70 rounded-2xl p-5 grid grid-cols-1 md:grid-cols-2">

      {/* LEFT: PIPELINE DONUT */}
      <div className="flex flex-col pb-6 md:pb-0 md:pr-7 md:border-r border-zinc-800/60">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Layers size={14} className="text-cyan-400 shrink-0" />
            <h2 className="text-[11px] font-black text-white uppercase tracking-widest">
              {copy.PIPELINE_TITLE}
            </h2>
          </div>
          <Link
            href="/dashboard/storefronts"
            className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-zinc-400 hover:text-cyan-400 transition-colors shrink-0"
          >
            {copy.OPEN_ENGINE_LINK} <ArrowRight size={11} />
          </Link>
        </div>

        {isLoading ? (
          <div className="flex-1 flex items-center justify-center py-8">
            <Loader2 className="w-5 h-5 text-cyan-500 animate-spin" />
          </div>
        ) : (
          <div className="flex-1 flex items-center gap-6 xl:gap-8 py-2">
            {/* Donut */}
            <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
              <svg className="w-28 h-28 -rotate-90" viewBox="0 0 112 112">
                <circle cx="56" cy="56" r={radius} fill="none" stroke="#27272a" strokeWidth="9" />
                {tiers.map((t) => {
                  if (t.count === 0) return null;
                  const segLen = (t.count / safeTotal) * circumference;
                  const dashOffset = -cumulative;
                  cumulative += segLen;
                  return (
                    <circle
                      key={t.label}
                      cx="56"
                      cy="56"
                      r={radius}
                      fill="none"
                      stroke={t.stroke}
                      strokeWidth="9"
                      strokeDasharray={`${segLen} ${circumference}`}
                      strokeDashoffset={dashOffset}
                    />
                  );
                })}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
                <span className="text-xl font-black text-white">{counts.total}</span>
                <span className="text-[8px] font-mono text-zinc-500 uppercase mt-1">Total</span>
              </div>
            </div>

            {/* Balanced Legend */}
            <div className="flex-1 min-w-0 divide-y divide-zinc-800/40">
              {tiers.map((t) => (
                <Link
                  key={t.label}
                  href="/dashboard/storefronts"
                  className="flex items-center justify-between py-2 first:pt-0 last:pb-0 text-xs group"
                >
                  <span className="flex items-center gap-2.5 text-zinc-400 group-hover:text-white transition-colors truncate">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${t.dot}`} />
                    <span className="truncate">{t.label}</span>
                  </span>
                  <span className={`font-mono font-bold ${t.text} ml-3 shrink-0`}>{t.count}</span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* RIGHT: RECENT LEDGER */}
      <div className="flex flex-col pt-6 md:pt-0 md:pl-7 border-t md:border-t-0 border-zinc-800/60">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <CreditCard size={14} className="text-emerald-400 shrink-0" />
            <h3 className="text-[11px] font-black text-white uppercase tracking-widest">
              {copy.LEDGER_TITLE}
            </h3>
          </div>
          <Link
            href="/dashboard/ledger"
            className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-zinc-400 hover:text-emerald-400 transition-colors shrink-0"
          >
            {copy.OPEN_LEDGER_LINK} <ArrowRight size={11} />
          </Link>
        </div>

        {!isLoading && recentInvoices.length === 0 ? (
          <div className="flex-1 flex items-center justify-center py-6">
            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
              {copy.EMPTY_LEDGER}
            </span>
          </div>
        ) : (
          <div className="divide-y divide-zinc-800/60">
            {recentInvoices.map((inv: any, idx: number) => (
              <Link
                key={inv.id || idx}
                href="/dashboard/ledger"
                className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0 group"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <CheckCircle2 size={13} className="text-emerald-400/80 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-zinc-200 group-hover:text-white truncate transition-colors">
                      {inv.customerName || inv.customerEmail || 'Storefront Client'}
                    </p>
                    <p className="text-[9px] font-mono text-zinc-500 uppercase">
                      {inv.date ? new Date(inv.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : ''}
                      {inv.hasPromo ? ` · ${copy.PROMO_TAG}` : ''}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-mono font-bold text-emerald-400 shrink-0 ml-3">
                  +${Number(inv.amount || 0).toFixed(2)}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}