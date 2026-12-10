/* src/components/portal/billing-plans/domain-concierge/DomainStepInitial.tsx */
'use client';

import React from 'react';

interface DomainStepInitialProps {
  onOwnsDomain: () => void;
  onNeedsDomain: () => void;
}

export default function DomainStepInitial({
  onOwnsDomain,
  onNeedsDomain,
}: DomainStepInitialProps) {
  return (
    <div className="animate-in fade-in slide-in-from-bottom-4">
      <h3 className="text-lg font-black uppercase tracking-wide text-white mb-2">
        Custom Domain Setup
      </h3>
      <p className="text-xs text-zinc-400 leading-relaxed mb-6">
        Your Professional tier includes custom domain routing and automatic SSL. Do you already own
        the web address you want to connect?
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onOwnsDomain}
          className="p-4 bg-zinc-900 border border-zinc-700 hover:border-cyan-500 hover:bg-zinc-800 rounded-xl text-left transition-all group cursor-pointer"
        >
          <h4 className="text-sm font-bold text-white group-hover:text-cyan-400 transition-colors">
            Yes, I own one
          </h4>
          <p className="text-[10px] text-zinc-500 mt-1 uppercase tracking-widest">
            Connect existing domain
          </p>
        </button>
        <button
          type="button"
          onClick={onNeedsDomain}
          className="p-4 bg-zinc-900 border border-zinc-700 hover:border-cyan-500 hover:bg-zinc-800 rounded-xl text-left transition-all group cursor-pointer"
        >
          <h4 className="text-sm font-bold text-white group-hover:text-cyan-400 transition-colors">
            No, I need one
          </h4>
          <p className="text-[10px] text-zinc-500 mt-1 uppercase tracking-widest">
            Register a new domain
          </p>
        </button>
      </div>
    </div>
  );
}