/* src/app/actions/billing/ledger/index.ts */
'use server';

import { stripe, verifyBillingAccess } from '../security';
import { getGlobalInvoices } from '../invoices';
import { classifyStorefront } from '@/config/dashboard/overview';
import type { LedgerHealth, LedgerMetrics, MonthlyRevenuePoint } from './types';
import {
  buildMonthlySeries,
  buildStrictLedger,
  buildStripeSubscriptionMaps,
  enrichStorefronts,
} from './helpers';

export type { LedgerMetrics, LedgerHealth, MonthlyRevenuePoint };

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
      if (bucket === 'PROTOTYPE' || bucket === 'IGNORED' || bucket === 'TEST') return false;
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

    const { subById, subByCustomer } = buildStripeSubscriptionMaps(subsList?.data);
    const validInvoices = invoiceData.success && invoiceData.invoices ? invoiceData.invoices : [];
    const diagnostics =
      invoiceData.success && invoiceData.diagnostics
        ? { env: invoiceData.diagnostics.environment, count: invoiceData.diagnostics.rawCount }
        : { env: 'UNKNOWN', count: 0 };

    const strictLedger = buildStrictLedger(activeStores, validInvoices, rawOfflinePayments);
    const { monthlySeries, collectedThisMonth, stripeCollectedThisMonth } =
      buildMonthlySeries(strictLedger);
    const { enrichedStorefronts, dbTierSyncs, dbStatusSyncs, totals, health } = enrichStorefronts(
      activeStores,
      strictLedger,
      subById,
      subByCustomer
    );

    if (dbTierSyncs.length > 0 || dbStatusSyncs.length > 0) {
      await Promise.all([
        ...dbTierSyncs.map((sync) =>
          supabase
            .from('storefronts')
            .update({ plan_tier: sync.plan_tier, updated_at: new Date().toISOString() })
            .eq('id', sync.id)
        ),
        ...dbStatusSyncs.map((sync) =>
          supabase
            .from('storefronts')
            .update({ status: sync.status, updated_at: new Date().toISOString() })
            .eq('id', sync.id)
        ),
      ]).catch((err) => console.error('LEDGER SELF-HEAL ERROR:', err));
    }

    const upcomingThisMonth = Math.max(0, totals.stripeExpectedNet - stripeCollectedThisMonth);

    monthlySeries.forEach((m) => {
      if (m.isCurrent) {
        m.expected = Math.max(totals.net, m.cleared + upcomingThisMonth);
        m.remaining = upcomingThisMonth;
        m.atRisk = health.atRiskAmount;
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
        gross: totals.gross,
        net: totals.net,
        discount: Math.max(0, totals.gross - totals.net),
        foundation: totals.foundation,
        pro: totals.pro,
        activeCount: enrichedStorefronts.length,
        collectedThisMonth,
        upcomingThisMonth,
        cashPassCount: totals.cashPassCount,
      } satisfies LedgerMetrics,
      health: health satisfies LedgerHealth,
      diagnostics,
      warning: invoiceData.error || null,
    };
  } catch (error: any) {
    console.error('LEDGER SNAPSHOT ERROR:', error);
    return { success: false as const, error: error.message || 'Failed to compute ledger snapshot.' };
  }
}