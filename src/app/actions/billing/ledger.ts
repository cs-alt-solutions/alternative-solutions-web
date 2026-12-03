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

export async function getLedgerSnapshot() {
  try {
    const { supabase } = await verifyBillingAccess({ adminOnly: true });

    const { data: rawStores, error } = await supabase
      .from('storefronts')
      .select(
        'id, business_name, contact_email, plan_tier, created_at, status, is_template, stripe_subscription_id, stripe_customer_id, current_period_end'
      )
      .not('stripe_subscription_id', 'is', null)
      .order('created_at', { ascending: false });

    if (error) {
      return { success: false as const, error: `Database Error: ${error.message}` };
    }

    const activeStores = (rawStores || []).filter((store) => {
      const bucket = classifyStorefront(store);
      return bucket !== 'PROTOTYPE' && bucket !== 'IGNORED';
    });

    // Fetch live Stripe subscriptions & invoices in parallel so tier changes reflect immediately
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

        // Prefer active/past_due subscriptions over canceled ones per customer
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

    const strictLedger = validInvoices
      .map((inv: any) => {
        const matchedStore = activeStores.find(
          (s: any) =>
            (s.stripe_customer_id && inv.customerId && s.stripe_customer_id === inv.customerId) ||
            (s.stripe_subscription_id && inv.subscriptionId && s.stripe_subscription_id === inv.subscriptionId)
        );
        return {
          ...inv,
          storefrontName: matchedStore ? matchedStore.business_name : 'Unlinked Stripe Payment',
          isMatched: !!matchedStore,
        };
      })
      .filter((inv: any) => inv.isMatched);

    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    // Build chronological 12-month series ending on the current calendar month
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

    strictLedger.forEach((inv: any) => {
      if (inv.status && inv.status !== 'paid') return;
      const rawDate = inv.createdAt || inv.date;
      if (!rawDate) return;
      const invDate = new Date(rawDate);
      if (isNaN(invDate.getTime())) return;

      const paidAmt = Number(inv.amountPaid ?? inv.amount ?? 0);

      if (invDate.getMonth() === currentMonth && invDate.getFullYear() === currentYear) {
        collectedThisMonth += paidAmt;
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
    let foundation = 0;
    let pro = 0;
    let live = 0;
    let pipeline = 0;
    let paused = 0;
    let pastDue = 0;
    let atRiskAmount = 0;

    const dbTierSyncs: Array<{ id: string; plan_tier: string }> = [];

    const enrichedStorefronts = activeStores.map((store: any) => {
      const rawStatus = (store.status || '').toUpperCase().trim();
      const bucket = classifyStorefront(store);
      const isPastDue = ['PAST_DUE', 'PAYMENT_FAILED'].includes(rawStatus);

      const liveSub =
        (store.stripe_subscription_id && subById.get(store.stripe_subscription_id)) ||
        (store.stripe_customer_id && subByCustomer.get(store.stripe_customer_id)) ||
        null;

      const dbTier = store.plan_tier || 'Standard';
      const dbIsPro =
        dbTier.toLowerCase().includes('pro') || dbTier.toLowerCase().includes('professional');

      // Prefer live Stripe subscription tier over stale DB tier
      const isPro = liveSub && liveSub.status !== 'canceled' ? liveSub.isPro : dbIsPro;
      const displayTier = isPro ? 'Professional' : 'Standard';
      const expectedPrice =
        liveSub && liveSub.status !== 'canceled' && liveSub.amount !== null
          ? liveSub.amount
          : isPro
            ? 15
            : 5;

      // Queue automatic Supabase self-heal if Stripe tier changed out-of-band
      if (liveSub && liveSub.status !== 'canceled' && isPro !== dbIsPro) {
        dbTierSyncs.push({ id: store.id, plan_tier: displayTier });
      }

      if (isPro) pro++;
      else foundation++;

      if (isPastDue) pastDue++;
      else if (bucket === 'LIVE') live++;
      else if (bucket === 'ATTENTION') paused++;
      else pipeline++;

      gross += expectedPrice;

      const storeInvoices = strictLedger.filter(
        (inv: any) =>
          (store.stripe_customer_id && inv.customerId === store.stripe_customer_id) ||
          (store.stripe_subscription_id && inv.subscriptionId === store.stripe_subscription_id)
      );

      const ltv = storeInvoices.reduce((sum: number, inv: any) => sum + (Number(inv.amount) || 0), 0);

      let actualPaid = expectedPrice;
      let originalPrice = expectedPrice;
      let isPromo = false;
      let promoDetails = '';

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

        // Only apply invoice-level promo discounts if that invoice was billed at the CURRENT plan rate.
        // Prevents an older $5 invoice from masking a brand-new $15 Pro upgrade before the next renewal.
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

      return {
        ...store,
        plan_tier: displayTier,
        displayTier,
        bucket,
        expectedPrice: originalPrice,
        actualPaid,
        ltv,
        isPromo,
        promoDetails,
        isPastDue,
        invoices: storeInvoices,
      };
    });

    // Self-heal drifted plan_tier rows in Supabase so Details / Grid / Portal match immediately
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

    monthlySeries.forEach((m) => {
      if (m.isCurrent) {
        m.expected = net;
        m.remaining = Math.max(0, net - m.cleared);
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
        upcomingThisMonth: Math.max(0, net - collectedThisMonth),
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