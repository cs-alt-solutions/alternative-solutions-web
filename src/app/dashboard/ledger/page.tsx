/* src/app/dashboard/ledger/page.tsx */
'use client';

import React, { useState } from 'react';
import { CreditCard, Briefcase, LineChart } from 'lucide-react';
import ExternalFuelTab from '@/components/dashboard/ledger/ExternalFuelTab';
import SubscriptionsTab from '@/components/dashboard/ledger/SubscriptionsTab';
import ProjectionEngineTab from '@/components/dashboard/ledger/ProjectionEngineTab';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';

type LedgerTab = 'subscriptions' | 'external' | 'projection';

export default function LedgerPage() {
  const [activeTab, setActiveTab] = useState<LedgerTab>('subscriptions');

  const tabs = [
    { id: 'subscriptions', label: 'Storefront Revenue', icon: CreditCard },
    { id: 'external', label: 'External Fuel', icon: Briefcase },
    { id: 'projection', label: 'Projection Engine', icon: LineChart },
  ] as const;

  return (
    <div className="p-4 md:p-6 lg:p-8 w-full space-y-6 animate-in fade-in duration-500">
      {/* PAGE HEADER & TAB NAVIGATION */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-zinc-800/80">
        <div>
          <h1 className={DASHBOARD_UI.TEXT.PAGE_TITLE}>The Ledger</h1>
          <p className={DASHBOARD_UI.TEXT.PAGE_SUBTITLE}>
            Financial command center for storefront MRR, external fuel, and runway projections.
          </p>
        </div>

        <div className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-zinc-950 border border-zinc-800/80 self-start lg:self-auto">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-mono tracking-wider uppercase transition-all cursor-pointer ${
                  isActive
                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-bold'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-900 border border-transparent'
                }`}
              >
                <tab.icon size={14} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB CONTENT */}
      <div>
        {activeTab === 'subscriptions' && <SubscriptionsTab />}
        {activeTab === 'external' && <ExternalFuelTab />}
        {activeTab === 'projection' && <ProjectionEngineTab />}
      </div>
    </div>
  );
}