/* src/app/actions/billing/ledger.ts */
'use server';

import { verifyBillingAccess } from './security';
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

    // Include every non-prototype, non-canceled billed storefront (including PAST_DUE / ATTENTION)
    const activeStores = (rawStores || []).filter((store) => {
      const bucket = classifyStorefront(store);
      return bucket !== 'PROTOTYPE' && bucket !== 'IGNORED';
    });

    const invoiceData = await getGlobalInvoices();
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

    let collectedThisMonth = 0;
    strictLedger.forEach((inv: any) => {
      if (inv.status !== 'paid') return;
      const rawDate = inv.createdAt || inv.date;
      if (!rawDate) return;
      const invDate = new Date(rawDate);
      if (invDate.getMonth() === currentMonth && invDate.getFullYear() === currentYear) {
        collectedThisMonth += Number(inv.amountPaid ?? inv.amount ?? 0);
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

    const enrichedStorefronts = activeStores.map((store: any) => {
      const rawStatus = (store.status || '').toUpperCase().trim();
      const bucket = classifyStorefront(store);
      const isPastDue = ['PAST_DUE', 'PAYMENT_FAILED'].includes(rawStatus);

      const displayTier = store.plan_tier || 'Standard';
      const isPro =
        displayTier.toLowerCase().includes('pro') ||
        displayTier.toLowerCase().includes('professional');
      const expectedPrice = isPro ? 15 : 5;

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
        actualPaid =
          latestInv.amount !== undefined && latestInv.amount !== null
            ? Number(latestInv.amount)
            : expectedPrice;
        originalPrice =
          latestInv.subtotal !== undefined && latestInv.subtotal !== null
            ? Number(latestInv.subtotal)
            : expectedPrice;

        if (originalPrice > actualPaid) {
          isPromo = true;
          promoDetails = actualPaid === 0 ? '100% OFF' : 'DISCOUNT APPLIED';
        }
      }

      if (isPastDue) atRiskAmount += actualPaid;
      net += actualPaid;

      return {
        ...store,
        displayTier,
        expectedPrice: originalPrice,
        actualPaid,
        ltv,
        isPromo,
        promoDetails,
        isPastDue,
        invoices: storeInvoices,
      };
    });

    return {
      success: true as const,
      enrichedStorefronts,
      globalInvoices: strictLedger,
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