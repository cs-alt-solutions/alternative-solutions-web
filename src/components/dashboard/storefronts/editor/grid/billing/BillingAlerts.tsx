/* src/components/dashboard/storefronts/editor/grid/billing/BillingAlerts.tsx */
'use client';

import React from 'react';
import { AlertTriangle, Clock } from 'lucide-react';

interface BillingAlertsProps {
  actionToast: string | null;
  isCash: boolean;
  isPledgedUnpaid: boolean;
  hasIssue: boolean;
  handoffFormatted: string | null;
  handoffExpired: boolean;
  paidThroughFormatted: string | null;
  pledgedPassTotal: number;
}

export default function BillingAlerts({
  actionToast,
  isCash,
  isPledgedUnpaid,
  hasIssue,
  handoffFormatted,
  handoffExpired,
  paidThroughFormatted,
  pledgedPassTotal,
}: BillingAlertsProps) {
  return (
    <>
      {actionToast && (
        <div className="px-3.5 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono">
          {actionToast}
        </div>
      )}

      {isPledgedUnpaid && (
        <div
          className={`px-3.5 py-2.5 rounded-xl border text-xs flex items-start gap-2.5 ${
            handoffExpired
              ? 'bg-rose-500/10 border-rose-500/30 text-rose-300'
              : 'bg-amber-500/10 border-amber-500/30 text-amber-200'
          }`}
        >
          <Clock size={15} className="shrink-0 mt-0.5" />
          <span>
            {handoffExpired
              ? `Cash handoff window passed (${handoffFormatted}). Collect cash or grant an extension before going Live.`
              : `Build window active — collect $${pledgedPassTotal} by ${handoffFormatted} before flipping to Live Production.`}
          </span>
        </div>
      )}

      {!isPledgedUnpaid && hasIssue && (
        <div className="px-3.5 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2.5">
          <AlertTriangle size={15} className="text-rose-400 shrink-0" />
          <span>
            {isCash
              ? `Cash Pass expired on ${paidThroughFormatted} — send a renewal reminder or log their next pass.`
              : 'Payment attention needed — subscription is past due or has an open invoice.'}
          </span>
        </div>
      )}
    </>
  );
}