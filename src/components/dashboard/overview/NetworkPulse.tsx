/* src/components/dashboard/overview/NetworkPulse.tsx */
'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabase';
import { Layers, ArrowRight, Loader2, CreditCard, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { getLedgerSnapshot } from '@/app/actions/billing';
import { OVERVIEW_COPY, classifyStorefront } from '@/config/dashboard/overview';
import { ROUTES } from '@/utils/glossary';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';

export default function NetworkPulse() {
  const [counts, setCounts] = useState({ workshop: 0, holding: 0, live: 0, prototypes: 0, total: 0 });
  const [recentInvoices, setRecentInvoices] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const copy = OVERVIEW_COPY.PULSE;

  useEffect(() => {
    let active = true;

    const fetchMirrorData = async () => {
      try {
        const [{ data: stores }, ledger] = await Promise.all([
          supabase.from('storefronts').select('id, business_name, status, is_template'),
          getLedgerSnapshot(),
        ]);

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

        if (!active) return;

        setCounts({
          workshop,
          holding,
          live,
          prototypes,
          total: workshop + holding + live + prototypes,
        });

        if (ledger.success) {
          setRecentInvoices(ledger.globalInvoices.slice(0, 4));
        }
      } catch (err) {
        console.error('Mirror sync error:', err);
      } finally {
        if (active) setIsLoading(false);
      }
    };

    fetchMirrorData();
    return () => {
      active = false;
    };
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
    <div className={`${DASHBOARD_UI.PANEL} grid grid-cols-1 md:grid-cols-2`}>
      {/* LEFT: PIPELINE DONUT */}
      <div className="flex flex-col pb-6 md:pb-0 md:pr-7 md:border-r border-zinc-800/60">
        <div className={DASHBOARD_UI.PANEL_HEADER}>
          <div className="flex items-center gap-2">
            <Layers size={15} className="text-cyan-400 shrink-0" />
            <h2 className={DASHBOARD_UI.TEXT.SECTION_TITLE}>{copy.PIPELINE_TITLE}</h2>
          </div>
          <Link href={ROUTES.DASHBOARD.STOREFRONTS} className={DASHBOARD_UI.TEXT.ACTION_LINK}>
            {copy.OPEN_ENGINE_LINK} <ArrowRight size={12} />
          </Link>
        </div>

        {isLoading ? (
          <div className="flex-1 flex items-center justify-center py-8">
            <Loader2 className="w-5 h-5 text-cyan-500 animate-spin" />
          </div>
        ) : (
          <div className="flex-1 flex items-center gap-6 xl:gap-8 py-2">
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
                <span className={DASHBOARD_UI.TEXT.STAT}>{counts.total}</span>
                <span className="text-[9px] font-mono text-zinc-500 uppercase mt-1">Total</span>
              </div>
            </div>

            <div className={`flex-1 min-w-0 ${DASHBOARD_UI.LIST}`}>
              {tiers.map((t) => (
                <Link
                  key={t.label}
                  href={ROUTES.DASHBOARD.STOREFRONTS}
                  className={`${DASHBOARD_UI.LIST_ROW} py-2.5 text-sm`}
                >
                  <span className="flex items-center gap-2.5 text-zinc-300 group-hover:text-white transition-colors truncate">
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

      {/* RIGHT: RECENT LEDGER (1:1 Mirror of The Ledger's Global Payment History) */}
      <div className="flex flex-col pt-6 md:pt-0 md:pl-7 border-t md:border-t-0 border-zinc-800/60">
        <div className={DASHBOARD_UI.PANEL_HEADER}>
          <div className="flex items-center gap-2">
            <CreditCard size={15} className="text-emerald-400 shrink-0" />
            <h3 className={DASHBOARD_UI.TEXT.SECTION_TITLE}>{copy.LEDGER_TITLE}</h3>
          </div>
          <Link
            href={ROUTES.DASHBOARD.LEDGER}
            className={`${DASHBOARD_UI.TEXT.ACTION_LINK} hover:text-emerald-400`}
          >
            {copy.OPEN_LEDGER_LINK} <ArrowRight size={12} />
          </Link>
        </div>

        {!isLoading && recentInvoices.length === 0 ? (
          <div className="flex-1 flex items-center justify-center py-6">
            <span className={`${DASHBOARD_UI.TEXT.META} uppercase tracking-widest`}>
              {copy.EMPTY_LEDGER}
            </span>
          </div>
        ) : (
          <div className={DASHBOARD_UI.LIST}>
            {recentInvoices.map((inv: any, idx: number) => (
              <Link key={inv.id || idx} href={ROUTES.DASHBOARD.LEDGER} className={DASHBOARD_UI.LIST_ROW}>
                <div className="flex items-center gap-2.5 min-w-0">
                  <CheckCircle2 size={14} className="text-emerald-400/80 shrink-0" />
                  <div className="min-w-0">
                    <p className={`${DASHBOARD_UI.TEXT.BODY} group-hover:text-white truncate transition-colors`}>
                      {inv.storefrontName || inv.customerName || 'Storefront Client'}
                    </p>
                    <p className={`${DASHBOARD_UI.TEXT.META} uppercase text-zinc-500`}>
                      {inv.date || ''}
                      {inv.status && inv.status !== 'paid' ? ` · ${inv.status}` : ''}
                    </p>
                  </div>
                </div>
                <span className="text-sm font-mono font-bold text-emerald-400 shrink-0 ml-3">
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