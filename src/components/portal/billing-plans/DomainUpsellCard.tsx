/* src/components/portal/billing-plans/DomainUpsellCard.tsx */
'use client';

import React from 'react';
import Link from 'next/link';
import { Globe, ArrowRight } from 'lucide-react';

interface DomainUpsellCardProps {
  isOffline: boolean;
  isRedirecting: boolean;
  supportBillingUrl: string;
  onPortalRedirect: () => void;
}

export default function DomainUpsellCard({
  isOffline,
  isRedirecting,
  supportBillingUrl,
  onPortalRedirect,
}: DomainUpsellCardProps) {
  return (
    <div className="bg-black/40 border border-white/5 rounded-3xl p-6 relative overflow-hidden">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-lg bg-zinc-800 text-zinc-400">
          <Globe size={18} />
        </div>
        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-widest">Custom Domain</h3>
          <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
            Professional Tier ($15/mo)
          </p>
        </div>
      </div>

      <div className="p-5 border border-dashed border-zinc-700/60 rounded-2xl bg-zinc-900/30 space-y-4">
        <p className="text-xs text-zinc-400 leading-relaxed">
          Upgrade to the <strong className="text-white">Professional Tier</strong> to connect your
          own custom <code className="text-cyan-400">.com</code> address with automatic SSL and
          guided setup.
        </p>
        {isOffline ? (
          <Link
            href={supportBillingUrl}
            className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-emerald-400 hover:text-emerald-300 transition-colors"
          >
            Request Mid-Pass Pro Upgrade <ArrowRight size={12} />
          </Link>
        ) : (
          <button
            onClick={onPortalRedirect}
            disabled={isRedirecting}
            className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer disabled:opacity-50"
          >
            {isRedirecting ? 'Opening Portal...' : 'Upgrade in Billing Portal'}{' '}
            <ArrowRight size={12} />
          </button>
        )}
      </div>
    </div>
  );
}