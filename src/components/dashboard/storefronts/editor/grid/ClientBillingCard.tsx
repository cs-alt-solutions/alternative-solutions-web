/* src/components/dashboard/storefronts/editor/grid/ClientBillingCard.tsx */
'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CreditCard,
  AlertTriangle,
  ExternalLink,
  Copy,
  Check,
  Loader2,
  Receipt,
  Calendar,
  Sparkles,
} from 'lucide-react';
import {
  getClientBillingOverview,
  createStorefrontCheckout,
  createCustomerPortalSession,
  createProUpgradeLink,
  upgradeSubscriptionToPro,
} from '@/app/actions/billing';
import { ROUTES } from '@/utils/glossary';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';

export default function ClientBillingCard({ formData }: { formData: any }) {
  const router = useRouter();
  const [billing, setBilling] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [copiedKey, setCopiedKey] = useState<'checkout' | 'upgrade' | null>(null);

  const loadBilling = useCallback(async () => {
    if (formData?.is_template) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    const res = await getClientBillingOverview(
      formData?.stripe_customer_id,
      formData?.stripe_subscription_id
    );
    setBilling(res);
    setIsLoading(false);
  }, [formData?.stripe_customer_id, formData?.stripe_subscription_id, formData?.is_template]);

  useEffect(() => {
    loadBilling();
  }, [loadBilling]);

  if (formData?.is_template) return null;

  const sub = billing?.subscription;
  const lastInvoice = billing?.lastInvoice;
  const upcoming = billing?.upcomingInvoice;
  const hasIssue = Boolean(billing?.hasPaymentIssue);
  const isPro = sub?.tier === 'PROFESSIONAL' || Number(sub?.planAmount || 0) >= 15;
  const canUpgradeToPro = Boolean(sub && sub.status === 'active' && !isPro && formData?.stripe_customer_id);

  const handleCopyCheckout = async () => {
    setIsActionLoading(true);
    try {
      const res = await createStorefrontCheckout(
        formData.id,
        formData.contact_email || '',
        formData.stripe_customer_id || undefined
      );
      if (res.url) {
        await navigator.clipboard.writeText(res.url);
        setCopiedKey('checkout');
        setTimeout(() => setCopiedKey(null), 2000);
      } else {
        alert(res.error || 'Could not generate checkout link.');
      }
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleCopyProUpgradeLink = async () => {
    if (!formData?.stripe_customer_id || !sub?.id) return;
    setIsActionLoading(true);
    try {
      const res = await createProUpgradeLink(formData.stripe_customer_id, sub.id, formData.id);
      if (res.url) {
        await navigator.clipboard.writeText(res.url);
        setCopiedKey('upgrade');
        setTimeout(() => setCopiedKey(null), 2200);
      } else {
        alert(res.error || 'Could not generate Pro upgrade link.');
      }
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleAdminSwitchToPro = async () => {
    if (!sub?.id) return;
    const ok = window.confirm(
      `Switch ${formData.business_name || 'this client'} to the $15/mo Professional plan right now? Stripe will automatically prorate the difference.`
    );
    if (!ok) return;

    setIsActionLoading(true);
    try {
      const res = await upgradeSubscriptionToPro(formData.id, sub.id);
      if (res.success) {
        await loadBilling();
        router.refresh();
      } else {
        alert(res.error || 'Failed to upgrade subscription.');
      }
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleOpenStripePortal = async () => {
    if (!formData?.stripe_customer_id) return;
    setIsActionLoading(true);
    try {
      const res = await createCustomerPortalSession(formData.stripe_customer_id, formData.id);
      if (res.url) {
        window.open(res.url, '_blank', 'noopener,noreferrer');
      } else {
        alert(res.error || 'Could not open Stripe portal.');
      }
    } finally {
      setIsActionLoading(false);
    }
  };

  return (
    <div className={`${DASHBOARD_UI.PANEL} ${hasIssue ? 'border-rose-500/50' : ''}`}>
      {/* HEADER */}
      <div className={`${DASHBOARD_UI.PANEL_HEADER} pb-3 border-b border-zinc-800/70`}>
        <div className="flex items-center gap-2">
          <CreditCard size={15} className={hasIssue ? 'text-rose-400' : 'text-emerald-400'} />
          <h3 className={DASHBOARD_UI.TEXT.SECTION_TITLE}>Billing &amp; Subscription</h3>
        </div>
        <Link href={ROUTES.DASHBOARD.LEDGER} className={DASHBOARD_UI.TEXT.ACTION_LINK}>
          Ledger <ExternalLink size={12} />
        </Link>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 size={18} className="text-cyan-400 animate-spin" />
        </div>
      ) : (
        <div className="space-y-4">
          {hasIssue && (
            <div className="px-3.5 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2.5">
              <AlertTriangle size={15} className="text-rose-400 shrink-0" />
              <span>Payment attention needed — subscription is past due or has an open invoice.</span>
            </div>
          )}

          {/* HAIRLINE METRICS ROW */}
          <div className="grid grid-cols-2 divide-x divide-zinc-800/70 py-1">
            <div className="pr-4">
              <span className={DASHBOARD_UI.TEXT.EYEBROW}>Plan &amp; Status</span>
              <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                <span className="text-base font-black text-white">
                  {sub ? `$${sub.planAmount}/${sub.interval}` : formData.plan_tier || 'Unbilled'}
                </span>
                <span
                  className={`${DASHBOARD_UI.CONTROL.BADGE} font-bold ${
                    sub?.status === 'active'
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                      : hasIssue
                        ? 'bg-rose-500/15 text-rose-300 border-rose-500/40'
                        : 'bg-zinc-900 text-zinc-400 border-zinc-700'
                  }`}
                >
                  {sub ? sub.status.replace(/_/g, ' ') : 'No Sub'}
                </span>
              </div>
            </div>

            <div className="pl-4">
              <span className={DASHBOARD_UI.TEXT.EYEBROW}>Next Renewal</span>
              <div className="flex items-center gap-1.5 mt-1.5 text-sm font-semibold text-zinc-200">
                <Calendar size={14} className="text-cyan-400 shrink-0" />
                <span className="truncate">
                  {upcoming
                    ? `$${upcoming.amount} · ${upcoming.date}`
                    : sub?.cancelAtPeriodEnd
                      ? `Ends ${sub.currentPeriodEnd}`
                      : 'Not Scheduled'}
                </span>
              </div>
            </div>
          </div>

          {/* LAST INVOICE ROW */}
          {lastInvoice && (
            <div className="pt-3 border-t border-zinc-800/60 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-zinc-300 min-w-0">
                <Receipt size={13} className="text-zinc-500 shrink-0" />
                <span className="truncate">
                  Last Invoice:{' '}
                  <strong className="text-white">
                    ${lastInvoice.status === 'paid' ? lastInvoice.amountPaid : lastInvoice.amountDue}
                  </strong>{' '}
                  <span className="text-zinc-500">({lastInvoice.date})</span>
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0 ml-2">
                <span
                  className={`text-[11px] font-mono uppercase ${
                    lastInvoice.status === 'paid' ? 'text-emerald-400' : 'text-amber-400'
                  }`}
                >
                  {lastInvoice.status}
                </span>
                {lastInvoice.hostedUrl && (
                  <a
                    href={lastInvoice.hostedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-zinc-400 hover:text-white transition-colors"
                    title="View Stripe Invoice"
                  >
                    <ExternalLink size={12} />
                  </a>
                )}
              </div>
            </div>
          )}

          {/* ACTION CONTROLS */}
          <div className="pt-3 border-t border-zinc-800/60 flex flex-wrap gap-2">
            {!sub && (
              <button
                type="button"
                onClick={handleCopyCheckout}
                disabled={isActionLoading}
                className={`${DASHBOARD_UI.CONTROL.BTN_PRIMARY} flex-1`}
              >
                {copiedKey === 'checkout' ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                {copiedKey === 'checkout' ? 'Checkout Copied' : 'Copy Checkout Link'}
              </button>
            )}

            {canUpgradeToPro && (
              <>
                <button
                  type="button"
                  onClick={handleCopyProUpgradeLink}
                  disabled={isActionLoading}
                  className={`${DASHBOARD_UI.CONTROL.BTN_PRIMARY} flex-1`}
                  title="Copy direct Stripe upgrade link to paste into Messenger or email"
                >
                  {copiedKey === 'upgrade' ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                  {copiedKey === 'upgrade' ? 'Pro Link Copied' : 'Copy Pro Link'}
                </button>

                <button
                  type="button"
                  onClick={handleAdminSwitchToPro}
                  disabled={isActionLoading}
                  className="flex-1 flex items-center justify-center gap-1.5 bg-fuchsia-500/10 hover:bg-fuchsia-500 hover:text-zinc-950 border border-fuchsia-500/30 text-fuchsia-300 py-2 px-3.5 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all cursor-pointer disabled:opacity-50"
                  title="Upgrade active $5/mo subscription to $15/mo Professional immediately"
                >
                  {isActionLoading ? <Loader2 size={13} className="animate-spin" /> : <Sparkles size={13} />}
                  Switch to Pro
                </button>
              </>
            )}

            {formData?.stripe_customer_id && (
              <button
                type="button"
                onClick={handleOpenStripePortal}
                disabled={isActionLoading}
                className={`${DASHBOARD_UI.CONTROL.BTN_SECONDARY} flex-1`}
              >
                <ExternalLink size={13} className="text-emerald-400" />
                Billing Portal
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}