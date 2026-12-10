/* src/app/actions/billing/ledger.ts */
'use server';

import { stripe, verifyBillingAccess } from './security';
import { getGlobalInvoices } from './invoices';
import { classifyStorefront } from '@/config/dashboard/overview';

export interface LedgerMetrics {
  gross: number;
  net: number;
  discount: number;
  foundation: number;
  pro: number;
  activeCount: number;
  collectedThisMonth: number;
  upcomingThisMonth: number;
  cashPassCount: number;
}

export interface LedgerHealth {
  live: number;
  pipeline: number;
  paused: number;
  pastDue: number;
  atRiskAmount: number;
}

export interface MonthlyRevenuePoint {
  key: string;
  label: string;
  shortLabel: string;
  cleared: number;
  expected: number;
  remaining: number;
  atRisk: number;
  invoiceCount: number;
  stdCount: number;
  proCount: number;
  isCurrent: boolean;
}

interface LiveSubSnapshot {
  id: string;
  customerId: string;
  status: string;
  priceId: string | null;
  amount: number | null;
  isPro: boolean;
}

function isDateExpired(dateStr?: string | null): boolean {
  if (!dateStr) return false;
  const parts = dateStr.split('T')[0].split('-').map(Number);
  const target =
    parts.length === 3 ? new Date(parts[0], parts[1] - 1, parts[2]) : new Date(dateStr);
  if (Number.isNaN(target.getTime())) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return target.getTime() < today.getTime();
}

export async function getLedgerSnapshot() {
  try {
    const { supabase } = await verifyBillingAccess({ adminOnly: true });

    const [storesRes, offlinePaymentsRes] = await Promise.all([
      supabase
        .from('storefronts')
        .select(
          'id, business_name, contact_email, plan_tier, created_at, status, is_template, stripe_subscription_id, stripe_customer_id, current_period_end, billing_method, paid_through_date, cash_pass_term, cash_pass_status, cash_payment_due_date'
        )
        .or('stripe_subscription_id.not.is.null,billing_method.eq.CASH')
        .order('created_at', { ascending: false }),
      supabase
        .from('offline_payments')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(200),
    ]);

    if (storesRes.error) {
      return { success: false as const, error: `Database Error: ${storesRes.error.message}` };
    }

    const activeStores = (storesRes.data || []).filter((store) => {
      const bucket = classifyStorefront(store);
      if (bucket === 'PROTOTYPE' || bucket === 'IGNORED') return false;
      // Don't clutter Ledger with unaccepted Cash Pass offers
      if (
        String(store.billing_method || '').toUpperCase() === 'CASH' &&
        String(store.cash_pass_status || '').toUpperCase() === 'OFFER_SENT'
      ) {
        return false;
      }
      return true;
    });

    const rawOfflinePayments = offlinePaymentsRes.error ? [] : offlinePaymentsRes.data || [];

    const [invoiceData, subsList] = await Promise.all([
      getGlobalInvoices(),
      stripe.subscriptions.list({ status: 'all', limit: 100 }).catch((err) => {
        console.error('STRIPE SUBSCRIPTIONS LIST ERROR:', err);
        return null;
      }),
    ]);

    const subById = new Map<string, LiveSubSnapshot>();
    const subByCustomer = new Map<string, LiveSubSnapshot>();

    if (subsList?.data) {
      const proPriceId = process.env.STRIPE_PRICE_ID_PROFESSIONAL;
      for (const s of subsList.data) {
        const customerId = typeof s.customer === 'string' ? s.customer : s.customer?.id || '';
        const item = s.items?.data?.[0];
        const priceId = item?.price?.id || null;
        const unitAmount = item?.price?.unit_amount;
        const amount = typeof unitAmount === 'number' ? unitAmount / 100 : null;
        const isPro = Boolean(
          (proPriceId && priceId === proPriceId) || (amount !== null && amount >= 15)
        );

        const snap: LiveSubSnapshot = {
          id: s.id,
          customerId,
          status: s.status,
          priceId,
          amount,
          isPro,
        };

        subById.set(s.id, snap);

        const existing = subByCustomer.get(customerId);
        const isPriority = ['active', 'trialing', 'past_due'].includes(s.status);
        if (customerId && (!existing || isPriority)) {
          subByCustomer.set(customerId, snap);
        }
      }
    }

    const validInvoices = invoiceData.success && invoiceData.invoices ? invoiceData.invoices : [];
    const diagnostics =
      invoiceData.success && invoiceData.diagnostics
        ? { env: invoiceData.diagnostics.environment, count: invoiceData.diagnostics.rawCount }
        : { env: 'UNKNOWN', count: 0 };

    const stripeMatchedInvoices = validInvoices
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
    const offlineLedgerEntries = rawOfflinePayments
      .filter((p: any) => storeById.has(p.storefront_id))
      .map((p: any) => {
        const store = storeById.get(p.storefront_id);
        const amt = Number(p.amount) || 0;
        const created = p.created_at ? new Date(p.created_at) : new Date();
        return {
          id: `offline_${p.id}`,
          date: created.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          }),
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

    const strictLedger = [...stripeMatchedInvoices, ...offlineLedgerEntries].sort(
      (a: any, b: any) =>
        new Date(b.createdAt || b.date || 0).getTime() -
        new Date(a.createdAt || a.date || 0).getTime()
    );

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
        if (inv.paymentSource === 'STRIPE') {
          stripeCollectedThisMonth += paidAmt;
        }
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

    const enrichedStorefronts = activeStores.map((store: any) => {
      const rawStatus = (store.status || '').toUpperCase().trim();
      const bucket = classifyStorefront(store);
      const isCashPass = String(store.billing_method || 'STRIPE').toUpperCase() === 'CASH';
      const cashPassStatus = isCashPass
        ? String(store.cash_pass_status || (store.paid_through_date ? 'PAID' : 'PLEDGED_UNPAID')).toUpperCase()
        : null;

      const isPledgedUnpaid = isCashPass && cashPassStatus === 'PLEDGED_UNPAID';
      const handoffOverdue = isPledgedUnpaid && isDateExpired(store.cash_payment_due_date);
      const passExpired = isCashPass && cashPassStatus === 'PAID' && isDateExpired(store.paid_through_date);
      const isPastDue =
        ['PAST_DUE', 'PAYMENT_FAILED'].includes(rawStatus) || passExpired || handoffOverdue;

      const liveSub = !isCashPass
        ? (store.stripe_subscription_id && subById.get(store.stripe_subscription_id)) ||
          (store.stripe_customer_id && subByCustomer.get(store.stripe_customer_id)) ||
          null
        : null;

      const dbTier = store.plan_tier || 'Standard';
      const dbIsPro =
        dbTier.toLowerCase().includes('pro') || dbTier.toLowerCase().includes('professional');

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

      const ltv = storeInvoices.reduce(
        (sum: number, inv: any) => sum + (Number(inv.amount) || 0),
        0
      );

      let actualPaid = expectedPrice;
      let originalPrice = expectedPrice;
      let isPromo = false;
      let promoDetails = '';

      if (isCashPass) {
        gross += expectedPrice;
        net += actualPaid;
        if (isPastDue) atRiskAmount += actualPaid;
      } else {
        gross += expectedPrice;

        if (storeInvoices.length > 0) {
          const latestInv = storeInvoices[0];
          const invAmount =
            latestInv.amount !== undefined && latestInv.amount !== null
              ? Number(latestInv.amount)
              : null;
          const invSubtotal =
            latestInv.subtotal !== undefined && latestInv.subtotal !== null
              ? Number(latestInv.subtotal)
              : null;

          const invoiceMatchesCurrentPlan =
            invSubtotal !== null && Math.abs(invSubtotal - expectedPrice) < 0.01;

          if (invoiceMatchesCurrentPlan && invAmount !== null) {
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
        stripeExpectedNet += actualPaid;
      }

      return {
        ...store,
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

    if (dbTierSyncs.length > 0) {
      await Promise.all(
        dbTierSyncs.map((sync) =>
          supabase
            .from('storefronts')
            .update({ plan_tier: sync.plan_tier, updated_at: new Date().toISOString() })
            .eq('id', sync.id)
        )
      ).catch((err) => console.error('PLAN TIER SELF-HEAL ERROR:', err));
    }

    const upcomingThisMonth = Math.max(0, stripeExpectedNet - stripeCollectedThisMonth);

    monthlySeries.forEach((m) => {
      if (m.isCurrent) {
        m.expected = Math.max(net, m.cleared + upcomingThisMonth);
        m.remaining = upcomingThisMonth;
        m.atRisk = atRiskAmount;
      } else {
        m.expected = m.cleared;
      }
    });

    return {
      success: true as const,
      enrichedStorefronts,
      globalInvoices: strictLedger,
      monthlySeries,
      metrics: {
        gross,
        net,
        discount: Math.max(0, gross - net),
        foundation,
        pro,
        activeCount: enrichedStorefronts.length,
        collectedThisMonth,
        upcomingThisMonth,
        cashPassCount,
      } satisfies LedgerMetrics,
      health: {
        live,
        pipeline,
        paused,
        pastDue,
        atRiskAmount,
      } satisfies LedgerHealth,
      diagnostics,
      warning: invoiceData.error || null,
    };
  } catch (error: any) {
    console.error('LEDGER SNAPSHOT ERROR:', error);
    return { success: false as const, error: error.message || 'Failed to compute ledger snapshot.' };
  }
}