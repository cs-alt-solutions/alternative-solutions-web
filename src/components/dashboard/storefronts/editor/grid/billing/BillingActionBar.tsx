/* src/components/dashboard/storefronts/editor/grid/billing/BillingActionBar.tsx */
'use client';

import React from 'react';
import {
  Banknote,
  CalendarPlus,
  Check,
  Copy,
  ExternalLink,
  Loader2,
  Mail,
  Sparkles,
} from 'lucide-react';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';

interface BillingActionBarProps {
  isCash: boolean;
  isPledgedUnpaid: boolean;
  isOfferSent: boolean;
  isPaidCash: boolean;
  hasSub: boolean;
  hasStripeCustomer: boolean;
  canUpgradeToPro: boolean;
  isActionLoading: boolean;
  copiedKey: 'checkout' | 'upgrade' | null;
  onCopyCheckout: () => void;
  onCopyProUpgradeLink: () => void;
  onAdminSwitchToPro: () => void;
  onOpenStripePortal: () => void;
  onOpenPanel: () => void;
  onSendReminder: (mode: 'MEETUP' | 'RENEWAL') => void;
  onExtendWindow: () => void;
}

export default function BillingActionBar({
  isCash,
  isPledgedUnpaid,
  isOfferSent,
  isPaidCash,
  hasSub,
  hasStripeCustomer,
  canUpgradeToPro,
  isActionLoading,
  copiedKey,
  onCopyCheckout,
  onCopyProUpgradeLink,
  onAdminSwitchToPro,
  onOpenStripePortal,
  onOpenPanel,
  onSendReminder,
  onExtendWindow,
}: BillingActionBarProps) {
  if (!isCash) {
    return (
      <div className="pt-3 border-t border-zinc-800/60 flex flex-wrap gap-2">
        {!hasSub && (
          <button
            type="button"
            onClick={onCopyCheckout}
            disabled={isActionLoading}
            className={`${DASHBOARD_UI.CONTROL.BTN_PRIMARY} flex-1`}
          >
            {copiedKey === 'checkout' ? (
              <Check size={13} className="text-emerald-400" />
            ) : (
              <Copy size={13} />
            )}
            {copiedKey === 'checkout' ? 'Checkout Copied' : 'Copy Checkout Link'}
          </button>
        )}

        {canUpgradeToPro && (
          <>
            <button
              type="button"
              onClick={onCopyProUpgradeLink}
              disabled={isActionLoading}
              className={`${DASHBOARD_UI.CONTROL.BTN_PRIMARY} flex-1`}
            >
              {copiedKey === 'upgrade' ? (
                <Check size={13} className="text-emerald-400" />
              ) : (
                <Copy size={13} />
              )}
              {copiedKey === 'upgrade' ? 'Pro Link Copied' : 'Copy Pro Link'}
            </button>

            <button
              type="button"
              onClick={onAdminSwitchToPro}
              disabled={isActionLoading}
              className="flex-1 flex items-center justify-center gap-1.5 bg-fuchsia-500/10 hover:bg-fuchsia-500 hover:text-zinc-950 border border-fuchsia-500/30 text-fuchsia-300 py-2 px-3.5 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all cursor-pointer disabled:opacity-50"
            >
              {isActionLoading ? (
                <Loader2 size={13} className="animate-spin" />
              ) : (
                <Sparkles size={13} />
              )}
              Switch to Pro
            </button>
          </>
        )}

        {hasStripeCustomer && (
          <button
            type="button"
            onClick={onOpenStripePortal}
            disabled={isActionLoading}
            className={`${DASHBOARD_UI.CONTROL.BTN_SECONDARY} flex-1`}
          >
            <ExternalLink size={13} className="text-emerald-400" />
            Billing Portal
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="pt-3 border-t border-zinc-800/60 flex flex-wrap gap-2">
      {isPledgedUnpaid && (
        <>
          <button
            type="button"
            onClick={onOpenPanel}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer"
          >
            <Banknote size={13} /> Log Cash
          </button>
          <button
            type="button"
            onClick={() => onSendReminder('MEETUP')}
            disabled={isActionLoading}
            className={DASHBOARD_UI.CONTROL.BTN_SECONDARY}
          >
            <Mail size={12} className="text-amber-400" /> Meetup Nudge
          </button>
          <button
            type="button"
            onClick={onExtendWindow}
            disabled={isActionLoading}
            className={DASHBOARD_UI.CONTROL.BTN_SECONDARY}
            title="Extend 7-day cash handoff window by 7 more days"
          >
            <CalendarPlus size={12} className="text-cyan-400" /> +7d
          </button>
        </>
      )}

      {isPaidCash && (
        <>
          <button
            type="button"
            onClick={onOpenPanel}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer"
          >
            <Banknote size={13} /> Log Renewal / Edit
          </button>
          <button
            type="button"
            onClick={() => onSendReminder('RENEWAL')}
            disabled={isActionLoading}
            className={DASHBOARD_UI.CONTROL.BTN_SECONDARY}
          >
            <Mail size={12} className="text-amber-400" /> Renewal Reminder
          </button>
        </>
      )}

      {isOfferSent && (
        <button
          type="button"
          onClick={onOpenPanel}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer"
        >
          <Banknote size={13} /> Resend Offer or Log Cash
        </button>
      )}
    </div>
  );
}