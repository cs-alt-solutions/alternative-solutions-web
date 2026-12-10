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
  Banknote,
  SlidersHorizontal,
  Mail,
  Clock,
  CalendarPlus,
} from 'lucide-react';
import {
  getClientBillingOverview,
  createStorefrontCheckout,
  createCustomerPortalSession,
  createProUpgradeLink,
  upgradeSubscriptionToPro,
  extendCashPassWindow,
  sendCashPassReminder,
} from '@/app/actions/billing';
import { ROUTES } from '@/utils/glossary';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';
import {
  formatDateCountdown,
  getBillingMethod,
  getCashPassStatus,
  getPlanPricing,
} from '@/utils/portal';
import OfflineBillingPanel from './OfflineBillingPanel';

export default function ClientBillingCard({
  formData,
  setFormData,
}: {
  formData: any;
  setFormData?: (data: any) => void;
}) {
  const router = useRouter();
  const [localStore, setLocalStore] = useState(formData);
  const [billing, setBilling] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [copiedKey, setCopiedKey] = useState<'checkout' | 'upgrade' | null>(null);
  const [showOfflinePanel, setShowOfflinePanel] = useState(false);
  const [actionToast, setActionToast] = useState<string | null>(null);

  useEffect(() => {
    setLocalStore(formData);
  }, [formData]);

  const billingMethod = getBillingMethod(localStore);
  const isCash = billingMethod === 'CASH';
  const cashStatus = getCashPassStatus(localStore);

  const loadBilling = useCallback(async () => {
    if (localStore?.is_template || isCash) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    const res = await getClientBillingOverview(
      localStore?.stripe_customer_id,
      localStore?.stripe_subscription_id
    );
    setBilling(res);
    setIsLoading(false);
  }, [
    localStore?.stripe_customer_id,
    localStore?.stripe_subscription_id,
    localStore?.is_template,
    isCash,
  ]);

  useEffect(() => {
    loadBilling();
  }, [loadBilling]);

  if (localStore?.is_template) return null;

  const sub = billing?.subscription;
  const lastInvoice = billing?.lastInvoice;
  const upcoming = billing?.upcomingInvoice;
  const plan = getPlanPricing(localStore?.plan_tier);
  const paidThrough = formatDateCountdown(localStore?.paid_through_date);
  const handoffDue = formatDateCountdown(localStore?.cash_payment_due_date);

  const isPledgedUnpaid = isCash && cashStatus === 'PLEDGED_UNPAID';
  const isOfferSent = isCash && cashStatus === 'OFFER_SENT';
  const isPaidCash = isCash && cashStatus === 'PAID';

  const hasIssue = isCash
    ? (isPledgedUnpaid && handoffDue.isExpired) || (isPaidCash && paidThrough.isExpired)
    : Boolean(billing?.hasPaymentIssue);

  const isPro = isCash
    ? plan.isPro
    : sub?.tier === 'PROFESSIONAL' || Number(sub?.planAmount || 0) >= 15;

  const canUpgradeToPro = Boolean(
    !isCash && sub && sub.status === 'active' && !isPro && localStore?.stripe_customer_id
  );

  const showToast = (msg: string) => {
    setActionToast(msg);
    setTimeout(() => setActionToast(null), 3500);
  };

  const handleCopyCheckout = async () => {
    setIsActionLoading(true);
    try {
      const res = await createStorefrontCheckout(
        localStore.id,
        localStore.contact_email || '',
        localStore.stripe_customer_id || undefined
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
    if (!localStore?.stripe_customer_id || !sub?.id) return;
    setIsActionLoading(true);
    try {
      const res = await createProUpgradeLink(localStore.stripe_customer_id, sub.id, localStore.id);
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
      `Switch ${localStore.business_name || 'this client'} to the $15/mo Professional plan right now? Stripe will automatically prorate the difference.`
    );
    if (!ok) return;

    setIsActionLoading(true);
    try {
      const res = await upgradeSubscriptionToPro(localStore.id, sub.id);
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
    if (!localStore?.stripe_customer_id) return;
    setIsActionLoading(true);
    try {
      const res = await createCustomerPortalSession(localStore.stripe_customer_id, localStore.id);
      if (res.url) {
        window.open(res.url, '_blank', 'noopener,noreferrer');
      } else {
        alert(res.error || 'Could not open Stripe portal.');
      }
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleSendReminder = async (mode: 'MEETUP' | 'RENEWAL') => {
    setIsActionLoading(true);
    try {
      const res = await sendCashPassReminder({ storefrontId: localStore.id, mode });
      if (res.success) {
        showToast(mode === 'MEETUP' ? 'Meetup reminder sent!' : 'Renewal reminder sent!');
      } else {
        alert(res.error || 'Could not send reminder.');
      }
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleExtendWindow = async () => {
    const reason = window.prompt('Reason for +7 day cash handoff extension (optional):', '') ?? '';
    setIsActionLoading(true);
    try {
      const res = await extendCashPassWindow({
        storefrontId: localStore.id,
        extraDays: 7,
        reason,
      });
      if (res.success) {
        const merged = { ...localStore, cash_payment_due_date: res.newDueDate };
        setLocalStore(merged);
        if (setFormData) setFormData(merged);
        showToast(`Window extended to ${res.newDueDate}`);
        router.refresh();
      } else {
        alert(res.error || 'Could not extend window.');
      }
    } finally {
      setIsActionLoading(false);
    }
  };

  const cashStatusBadge = isOfferSent
    ? { label: 'Offer Sent', cls: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30' }
    : isPledgedUnpaid
      ? handoffDue.isExpired
        ? { label: 'Handoff Overdue', cls: 'bg-rose-500/15 text-rose-300 border-rose-500/40' }
        : { label: '7d Window Open', cls: 'bg-amber-500/15 text-amber-300 border-amber-500/40' }
      : paidThrough.isExpired
        ? { label: 'Pass Expired', cls: 'bg-rose-500/15 text-rose-300 border-rose-500/40' }
        : {
            label: `${localStore.cash_pass_term || 6}M Cash Pass`,
            cls: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
          };

  return (
    <div className={`${DASHBOARD_UI.PANEL} ${hasIssue ? 'border-rose-500/50' : ''}`}>
      {/* HEADER */}
      <div className={`${DASHBOARD_UI.PANEL_HEADER} pb-3 border-b border-zinc-800/70`}>
        <div className="flex items-center gap-2">
          {isCash ? (
            <Banknote size={15} className={hasIssue ? 'text-rose-400' : 'text-emerald-400'} />
          ) : (
            <CreditCard size={15} className={hasIssue ? 'text-rose-400' : 'text-emerald-400'} />
          )}
          <h3 className={DASHBOARD_UI.TEXT.SECTION_TITLE}>Billing &amp; Subscription</h3>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowOfflinePanel((prev) => !prev)}
            className="text-[10px] font-bold uppercase tracking-widest text-cyan-400 hover:text-cyan-300 inline-flex items-center gap-1 cursor-pointer transition-colors"
          >
            <SlidersHorizontal size={12} /> {isCash ? 'Manage Pass' : 'Cash Pass'}
          </button>
          <Link href={ROUTES.DASHBOARD.LEDGER} className={DASHBOARD_UI.TEXT.ACTION_LINK}>
            Ledger <ExternalLink size={12} />
          </Link>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 size={18} className="text-cyan-400 animate-spin" />
        </div>
      ) : (
        <div className="space-y-4">
          {actionToast && (
            <div className="px-3.5 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono">
              {actionToast}
            </div>
          )}

          {/* GUARDRAIL / ALERT BANNER */}
          {isPledgedUnpaid && (
            <div
              className={`px-3.5 py-2.5 rounded-xl border text-xs flex items-start gap-2.5 ${
                handoffDue.isExpired
                  ? 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                  : 'bg-amber-500/10 border-amber-500/30 text-amber-200'
              }`}
            >
              <Clock size={15} className="shrink-0 mt-0.5" />
              <span>
                {handoffDue.isExpired
                  ? `Cash handoff window passed (${handoffDue.formatted}). Collect cash or grant an extension before going Live.`
                  : `Build window active — collect $${plan.monthlyPrice * (Number(localStore.cash_pass_term) || 6)} by ${handoffDue.formatted} before flipping to Live Production.`}
              </span>
            </div>
          )}

          {!isPledgedUnpaid && hasIssue && (
            <div className="px-3.5 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2.5">
              <AlertTriangle size={15} className="text-rose-400 shrink-0" />
              <span>
                {isCash
                  ? `Cash Pass expired on ${paidThrough.formatted} — send a renewal reminder or log their next pass.`
                  : 'Payment attention needed — subscription is past due or has an open invoice.'}
              </span>
            </div>
          )}

          {/* METRICS ROW */}
          <div className="grid grid-cols-2 divide-x divide-zinc-800/70 py-1">
            <div className="pr-4">
              <span className={DASHBOARD_UI.TEXT.EYEBROW}>Plan &amp; Status</span>
              <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                <span className="text-base font-black text-white">
                  {isCash
                    ? `$${plan.monthlyPrice}/mo`
                    : sub
                      ? `$${sub.planAmount}/${sub.interval}`
                      : localStore.plan_tier || 'Unbilled'}
                </span>
                <span
                  className={`${DASHBOARD_UI.CONTROL.BADGE} font-bold ${
                    isCash
                      ? cashStatusBadge.cls
                      : sub?.status === 'active'
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                        : hasIssue
                          ? 'bg-rose-500/15 text-rose-300 border-rose-500/40'
                          : 'bg-zinc-900 text-zinc-400 border-zinc-700'
                  }`}
                >
                  {isCash
                    ? cashStatusBadge.label
                    : sub
                      ? sub.status.replace(/_/g, ' ')
                      : 'No Sub'}
                </span>
              </div>
            </div>

            <div className="pl-4">
              <span className={DASHBOARD_UI.TEXT.EYEBROW}>
                {isPledgedUnpaid ? 'Cash Handoff Due' : isCash ? 'Paid Through' : 'Next Renewal'}
              </span>
              <div className="flex items-center gap-1.5 mt-1.5 text-sm font-semibold text-zinc-200">
                <Calendar size={14} className="text-cyan-400 shrink-0" />
                <span className="truncate">
                  {isPledgedUnpaid
                    ? handoffDue.formatted
                      ? `${handoffDue.formatted}${
                          handoffDue.daysRemaining !== null && !handoffDue.isExpired
                            ? ` (${handoffDue.daysRemaining}d)`
                            : ''
                        }`
                      : 'Window Pending'
                    : isOfferSent
                      ? 'Awaiting Client Click'
                      : isCash
                        ? paidThrough.formatted
                          ? `${paidThrough.formatted}${
                              paidThrough.daysRemaining !== null && !paidThrough.isExpired
                                ? ` (${paidThrough.daysRemaining}d)`
                                : ''
                            }`
                          : 'Not Set'
                        : upcoming
                          ? `$${upcoming.amount} · ${upcoming.date}`
                          : sub?.cancelAtPeriodEnd
                            ? `Ends ${sub.currentPeriodEnd}`
                            : 'Not Scheduled'}
                </span>
              </div>
            </div>
          </div>

          {/* LAST STRIPE INVOICE ROW */}
          {!isCash && lastInvoice && (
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
          {!isCash ? (
            <div className="pt-3 border-t border-zinc-800/60 flex flex-wrap gap-2">
              {!sub && (
                <button
                  type="button"
                  onClick={handleCopyCheckout}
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
                    onClick={handleCopyProUpgradeLink}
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
                    onClick={handleAdminSwitchToPro}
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

              {localStore?.stripe_customer_id && (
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
          ) : (
            <div className="pt-3 border-t border-zinc-800/60 flex flex-wrap gap-2">
              {isPledgedUnpaid && (
                <>
                  <button
                    type="button"
                    onClick={() => setShowOfflinePanel(true)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer"
                  >
                    <Banknote size={13} /> Log Cash
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSendReminder('MEETUP')}
                    disabled={isActionLoading}
                    className={DASHBOARD_UI.CONTROL.BTN_SECONDARY}
                  >
                    <Mail size={12} className="text-amber-400" /> Meetup Nudge
                  </button>
                  <button
                    type="button"
                    onClick={handleExtendWindow}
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
                    onClick={() => setShowOfflinePanel(true)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer"
                  >
                    <Banknote size={13} /> Log Renewal / Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSendReminder('RENEWAL')}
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
                  onClick={() => setShowOfflinePanel(true)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer"
                >
                  <Banknote size={13} /> Resend Offer or Log Cash
                </button>
              )}
            </div>
          )}

          {showOfflinePanel && (
            <OfflineBillingPanel
              formData={localStore}
              onSaved={(updated) => {
                const merged = { ...localStore, ...updated };
                setLocalStore(merged);
                if (setFormData) setFormData(merged);
                router.refresh();
              }}
              onClose={() => setShowOfflinePanel(false)}
            />
          )}
        </div>
      )}
    </div>
  );
}