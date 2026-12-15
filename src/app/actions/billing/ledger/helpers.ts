/* src/app/actions/billing/ledger/helpers.ts */
import { classifyStorefront } from '@/config/dashboard/overview';
import type { LiveSubSnapshot, MonthlyRevenuePoint } from './types';

export function isDateExpired(dateStr?: string | null): boolean {
  if (!dateStr) return false;
  const parts = dateStr.split('T')[0].split('-').map(Number);
  const target =
    parts.length === 3 ? new Date(parts[0], parts[1] - 1, parts[2]) : new Date(dateStr);
  if (Number.isNaN(target.getTime())) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return target.getTime() < today.getTime();
}

export function buildStripeSubscriptionMaps(subs: any[] | undefined) {
  const subById = new Map<string, LiveSubSnapshot>();
  const subByCustomer = new Map<string, LiveSubSnapshot>();
  if (!subs) return { subById, subByCustomer };

  const proPriceId = process.env.STRIPE_PRICE_ID_PROFESSIONAL;
  for (const s of subs) {
    const customerId = typeof s.customer === 'string' ? s.customer : s.customer?.id || '';
    const item = s.items?.data?.[0];
    const priceId = item?.price?.id || null;
    const unitAmount = item?.price?.unit_amount;
    const amount = typeof unitAmount === 'number' ? unitAmount / 100 : null;
    const isPro = Boolean(
      (proPriceId && priceId === proPriceId) || (amount !== null && amount >= 15)
    );

    const snap: LiveSubSnapshot = { id: s.id, customerId, status: s.status, priceId, amount, isPro };
    subById.set(s.id, snap);

    const existing = subByCustomer.get(customerId);
    const isPriority = ['active', 'trialing', 'past_due'].includes(s.status);
    if (customerId && (!existing || isPriority)) {
      subByCustomer.set(customerId, snap);
    }
  }

  return { subById, subByCustomer };
}

export function buildStrictLedger(
  activeStores: any[],
  validInvoices: any[],
  rawOfflinePayments: any[]
) {
  const stripeMatched = validInvoices
    .map((inv: any) => {
      const matchedStore = activeStores.find(
        (s: any) =>
          (s.stripe_customer_id && inv.customerId && s.stripe_customer_id === inv.customerId) ||
          (s.stripe_subscription_id &&
            inv.subscriptionId &&
            s.stripe_subscription_id === inv.subscriptionId)
      );
      return {
        ...inv,
        storefrontId: matchedStore?.id || null,
        storefrontName: matchedStore ? matchedStore.business_name : 'Unlinked Stripe Payment',
        isMatched: !!matchedStore,
        paymentSource: 'STRIPE',
      };
    })
    .filter((inv: any) => inv.isMatched);

  const storeById = new Map(activeStores.map((s: any) => [s.id, s]));
  const offlineEntries = rawOfflinePayments
    .filter((p: any) => storeById.has(p.storefront_id))
    .map((p: any) => {
      const store = storeById.get(p.storefront_id);
      const amt = Number(p.amount) || 0;
      const created = p.created_at ? new Date(p.created_at) : new Date();
      return {
        id: `offline_${p.id}`,
        date: created.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        createdAt: p.created_at,
        amount: amt,
        amountPaid: amt,
        subtotal: amt,
        status: 'paid',
        customerId: null,
        subscriptionId: null,
        storefrontId: p.storefront_id,
        customerName: store.business_name,
        customerEmail: store.contact_email || '',
        storefrontName: store.business_name,
        lineItem: `${p.plan_tier || 'Standard'} (${p.term_months || 6}-Mo Cash Pass • ${
          p.payment_method || 'Cash'
        })`,
        hostedUrl: null,
        pdfUrl: null,
        isMatched: true,
        paymentSource: 'CASH_PASS',
        paymentMethod: p.payment_method || 'Cash',
      };
    });

  return [...stripeMatched, ...offlineEntries].sort(
    (a: any, b: any) =>
      new Date(b.createdAt || b.date || 0).getTime() -
      new Date(a.createdAt || a.date || 0).getTime()
  );
}

export function buildMonthlySeries(strictLedger: any[]) {
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const monthlySeries: MonthlyRevenuePoint[] = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date(currentYear, currentMonth - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    monthlySeries.push({
      key,
      label: d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      shortLabel: d.toLocaleDateString('en-US', { month: 'short' }),
      cleared: 0,
      expected: 0,
      remaining: 0,
      atRisk: 0,
      invoiceCount: 0,
      stdCount: 0,
      proCount: 0,
      isCurrent: i === 0,
    });
  }

  const monthMap = new Map(monthlySeries.map((m) => [m.key, m]));
  let collectedThisMonth = 0;
  let stripeCollectedThisMonth = 0;

  strictLedger.forEach((inv: any) => {
    if (inv.status && inv.status !== 'paid') return;
    const rawDate = inv.createdAt || inv.date;
    if (!rawDate) return;
    const invDate = new Date(rawDate);
    if (isNaN(invDate.getTime())) return;

    const paidAmt = Number(inv.amountPaid ?? inv.amount ?? 0);
    if (invDate.getMonth() === currentMonth && invDate.getFullYear() === currentYear) {
      collectedThisMonth += paidAmt;
      if (inv.paymentSource === 'STRIPE') stripeCollectedThisMonth += paidAmt;
    }

    const key = `${invDate.getFullYear()}-${String(invDate.getMonth() + 1).padStart(2, '0')}`;
    const bucket = monthMap.get(key);
    if (bucket) {
      bucket.cleared += paidAmt;
      bucket.invoiceCount += 1;
      const line = String(inv.lineItem || '').toLowerCase();
      if (line.includes('pro') || line.includes('professional')) bucket.proCount += 1;
      else bucket.stdCount += 1;
    }
  });

  return { monthlySeries, collectedThisMonth, stripeCollectedThisMonth };
}

export function enrichStorefronts(
  activeStores: any[],
  strictLedger: any[],
  subById: Map<string, LiveSubSnapshot>,
  subByCustomer: Map<string, LiveSubSnapshot>
) {
  let gross = 0;
  let net = 0;
  let stripeExpectedNet = 0;
  let foundation = 0;
  let pro = 0;
  let cashPassCount = 0;
  let live = 0;
  let pipeline = 0;
  let paused = 0;
  let pastDue = 0;
  let atRiskAmount = 0;
  const dbTierSyncs: Array<{ id: string; plan_tier: string }> = [];
  const dbStatusSyncs: Array<{ id: string; status: string }> = [];

  const enrichedStorefronts = activeStores.map((store: any) => {
    const rawStatus = (store.status || '').toUpperCase().trim();
    const isCashPass = String(store.billing_method || 'STRIPE').toUpperCase() === 'CASH';
    const cashPassStatus = isCashPass
      ? String(store.cash_pass_status || (store.paid_through_date ? 'PAID' : 'PLEDGED_UNPAID')).toUpperCase()
      : null;

    const liveSub = !isCashPass
      ? (store.stripe_subscription_id && subById.get(store.stripe_subscription_id)) ||
        (store.stripe_customer_id && subByCustomer.get(store.stripe_customer_id)) ||
        null
      : null;

    const isPledgedUnpaid = isCashPass && cashPassStatus === 'PLEDGED_UNPAID';
    const handoffOverdue = isPledgedUnpaid && isDateExpired(store.cash_payment_due_date);
    const passExpired = isCashPass && cashPassStatus === 'PAID' && isDateExpired(store.paid_through_date);

    const dbFlaggedPastDue = ['PAST_DUE', 'PAYMENT_FAILED'].includes(rawStatus);
    const stripeLiveActive = Boolean(!isCashPass && liveSub && ['active', 'trialing'].includes(liveSub.status));
    const stripeLivePastDue = Boolean(!isCashPass && liveSub && ['past_due', 'unpaid'].includes(liveSub.status));

    // Self-heal stale DB payment-issue status if Stripe confirms subscription is active
    let effectiveStatus = store.status;
    if (!isCashPass && dbFlaggedPastDue && stripeLiveActive) {
      dbStatusSyncs.push({ id: store.id, status: 'ACTIVE' });
      effectiveStatus = 'ACTIVE';
    }

    const bucket = classifyStorefront({ ...store, status: effectiveStatus });
    const isPastDue = isCashPass
      ? passExpired || handoffOverdue
      : stripeLivePastDue || (dbFlaggedPastDue && !stripeLiveActive);

    const dbTier = store.plan_tier || 'Standard';
    const dbIsPro = dbTier.toLowerCase().includes('pro');
    const isPro = liveSub && liveSub.status !== 'canceled' ? liveSub.isPro : dbIsPro;
    const displayTier = isPro ? 'Professional' : 'Standard';
    const expectedPrice =
      liveSub && liveSub.status !== 'canceled' && liveSub.amount !== null
        ? liveSub.amount
        : isPro
          ? 15
          : 5;

    if (!isCashPass && liveSub && liveSub.status !== 'canceled' && isPro !== dbIsPro) {
      dbTierSyncs.push({ id: store.id, plan_tier: displayTier });
    }

    if (isPro) pro++;
    else foundation++;
    if (isCashPass) cashPassCount++;

    if (isPastDue) pastDue++;
    else if (bucket === 'LIVE') live++;
    else if (bucket === 'ATTENTION') paused++;
    else pipeline++;

    const storeInvoices = strictLedger.filter(
      (inv: any) =>
        inv.storefrontId === store.id ||
        (store.stripe_customer_id && inv.customerId === store.stripe_customer_id) ||
        (store.stripe_subscription_id && inv.subscriptionId === store.stripe_subscription_id)
    );

    const ltv = storeInvoices.reduce((sum: number, inv: any) => sum + (Number(inv.amount) || 0), 0);

    let actualPaid = expectedPrice;
    let originalPrice = expectedPrice;
    let isPromo = false;
    let promoDetails = '';

    gross += expectedPrice;

    if (!isCashPass && storeInvoices.length > 0) {
      const latestInv = storeInvoices[0];
      const invAmount = latestInv.amount != null ? Number(latestInv.amount) : null;
      const invSubtotal = latestInv.subtotal != null ? Number(latestInv.subtotal) : null;
      const matchesCurrentPlan = invSubtotal !== null && Math.abs(invSubtotal - expectedPrice) < 0.01;

      if (matchesCurrentPlan && invAmount !== null) {
        actualPaid = invAmount;
        originalPrice = invSubtotal;
        if (originalPrice > actualPaid) {
          isPromo = true;
          promoDetails = actualPaid === 0 ? '100% OFF' : 'DISCOUNT APPLIED';
        }
      }
    }

    if (isPastDue) atRiskAmount += actualPaid;
    net += actualPaid;
    if (!isCashPass) stripeExpectedNet += actualPaid;

    return {
      ...store,
      status: effectiveStatus,
      billing_method: isCashPass ? 'CASH' : 'STRIPE',
      cash_pass_status: cashPassStatus,
      plan_tier: displayTier,
      displayTier,
      bucket,
      expectedPrice: originalPrice,
      actualPaid,
      ltv,
      isPromo,
      promoDetails,
      isPastDue,
      passExpired,
      isPledgedUnpaid,
      handoffOverdue,
      invoices: storeInvoices,
    };
  });

  return {
    enrichedStorefronts,
    dbTierSyncs,
    dbStatusSyncs,
    totals: { gross, net, stripeExpectedNet, foundation, pro, cashPassCount },
    health: { live, pipeline, paused, pastDue, atRiskAmount },
  };
}