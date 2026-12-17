/* src/app/actions/billing/invoices.ts */
'use server';

import Stripe from 'stripe';
import { stripe, verifyBillingAccess, extractStripeCustomerId } from './security';

const formatShortDate = (unixTs: number) =>
  new Date(unixTs * 1000).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

export async function getClientInvoices(customerId: string) {
  try {
    const cleanCustomerId = customerId?.trim();
    if (!cleanCustomerId) return { success: false, error: 'No Customer ID provided.' };
    await verifyBillingAccess({ customerId: cleanCustomerId });

    const invoices = await stripe.invoices.list({ customer: cleanCustomerId, limit: 12 });

    const formattedInvoices = invoices.data.map((inv) => {
      const displayCents = inv.status === 'paid' ? inv.amount_paid : inv.amount_due;
      return {
        id: inv.id,
        date: formatShortDate(inv.created),
        createdAt: new Date(inv.created * 1000).toISOString(),
        amount: (displayCents / 100).toFixed(2),
        amountPaid: (inv.amount_paid / 100).toFixed(2),
        amountDue: (inv.amount_due / 100).toFixed(2),
        status: inv.status,
        pdfUrl: inv.invoice_pdf,
        hostedUrl: inv.hosted_invoice_url,
      };
    });

    return { success: true, invoices: formattedInvoices };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function getUpcomingInvoice(customerId: string, subscriptionId?: string) {
  try {
    const cleanCustomerId = customerId?.trim();
    if (!cleanCustomerId) return { success: false, error: 'No Customer ID provided.' };
    await verifyBillingAccess({ customerId: cleanCustomerId });

    let verifiedSubscriptionId: string | undefined;
    if (subscriptionId?.trim()) {
      const sub = await stripe.subscriptions.retrieve(subscriptionId.trim());
      if (extractStripeCustomerId(sub.customer) !== cleanCustomerId) {
        return { success: false, error: 'Unauthorized: Subscription does not belong to this customer.' };
      }
      verifiedSubscriptionId = sub.id;
    }

    const upcoming = await stripe.invoices.createPreview({
      customer: cleanCustomerId,
      ...(verifiedSubscriptionId ? { subscription: verifiedSubscriptionId } : {}),
    });

    const targetDate = upcoming.next_payment_attempt || upcoming.period_end || upcoming.created;
    return {
      success: true,
      amount: (upcoming.amount_due / 100).toFixed(2),
      date: formatShortDate(targetDate),
    };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function getClientBillingOverview(
  customerId?: string | null,
  subscriptionId?: string | null
) {
  try {
    const cleanCustomerId = customerId?.trim() || undefined;
    const cleanSubId = subscriptionId?.trim() || undefined;

    await verifyBillingAccess({ customerId: cleanCustomerId, adminOnly: !cleanCustomerId });

    if (!cleanCustomerId && !cleanSubId) {
      return {
        success: true,
        hasBilling: false,
        subscription: null,
        lastInvoice: null,
        upcomingInvoice: null,
        hasPaymentIssue: false,
      };
    }

    let sub: Stripe.Subscription | null = null;
    if (cleanSubId) {
      try {
        const fetched = await stripe.subscriptions.retrieve(cleanSubId);
        if (cleanCustomerId && extractStripeCustomerId(fetched.customer) !== cleanCustomerId) {
          return {
            success: false,
            error: 'Unauthorized: Subscription does not belong to this customer.',
          };
        }
        sub = fetched;
      } catch {
        sub = null;
      }
    }

    if (!sub && cleanCustomerId) {
      const subList = await stripe.subscriptions.list({
        customer: cleanCustomerId,
        status: 'all',
        limit: 1,
      });
      sub = subList.data[0] || null;
    }

    let lastInvoice = null;
    let upcomingInvoice = null;

    if (cleanCustomerId) {
      const invoices = await stripe.invoices.list({ customer: cleanCustomerId, limit: 3 });
      const latest = invoices.data[0];
      if (latest) {
        lastInvoice = {
          id: latest.id,
          date: formatShortDate(latest.created),
          amountPaid: (latest.amount_paid / 100).toFixed(2),
          amountDue: (latest.amount_due / 100).toFixed(2),
          status: latest.status,
          hostedUrl: latest.hosted_invoice_url || null,
          pdfUrl: latest.invoice_pdf || null,
        };
      }

      if (sub && ['active', 'trialing', 'past_due'].includes(sub.status)) {
        try {
          const preview = await stripe.invoices.createPreview({
            customer: cleanCustomerId,
            subscription: sub.id,
          });
          const targetTs = preview.next_payment_attempt || preview.period_end || preview.created;
          upcomingInvoice = {
            amount: (preview.amount_due / 100).toFixed(2),
            date: formatShortDate(targetTs),
          };
        } catch {
          upcomingInvoice = null;
        }
      }
    }

    const firstItem = sub?.items?.data?.[0];
    const periodEndTs =
      (sub as any)?.current_period_end || (firstItem as any)?.current_period_end || null;

    const formattedSub = sub
      ? {
          id: sub.id,
          status: sub.status,
          planAmount: ((firstItem?.price?.unit_amount || 0) / 100).toFixed(2),
          interval: firstItem?.price?.recurring?.interval || 'month',
          currentPeriodEnd: periodEndTs ? formatShortDate(periodEndTs) : null,
          cancelAtPeriodEnd: Boolean(sub.cancel_at_period_end),
          tier:
            firstItem?.price?.id === process.env.STRIPE_PRICE_ID_PROFESSIONAL
              ? 'PROFESSIONAL'
              : sub.metadata?.tier || 'FOUNDATION',
        }
      : null;

    const hasPaymentIssue = Boolean(
      (formattedSub && ['past_due', 'unpaid', 'incomplete'].includes(formattedSub.status)) ||
        (lastInvoice && lastInvoice.status === 'open')
    );

    return {
      success: true,
      hasBilling: Boolean(formattedSub || lastInvoice),
      subscription: formattedSub,
      lastInvoice,
      upcomingInvoice,
      hasPaymentIssue,
    };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function getGlobalInvoices() {
  try {
    await verifyBillingAccess({ adminOnly: true });
    const isTestMode = process.env.STRIPE_SECRET_KEY?.includes('sk_test');

    const invoices = await stripe.invoices.list({
      limit: 100,
      expand: ['data.customer'],
    });

    const formattedInvoices = invoices.data.map((inv: any) => {
      const rawLineItem = inv.lines?.data?.[0]?.description || 'Storefront Subscription';
      const cleanLineItem = rawLineItem.split(' (at')[0].replace(/^1\s*[xX]\s*/, '').trim();
      const displayCents = inv.status === 'paid' ? inv.amount_paid : inv.amount_due;
      const rawSub =
        inv.subscription ||
        inv.parent?.subscription_details?.subscription ||
        inv.lines?.data?.[0]?.parent?.subscription_item_details?.subscription ||
        '';

      return {
        id: inv.id,
        date: formatShortDate(inv.created),
        createdAt: new Date(inv.created * 1000).toISOString(),
        amount: (displayCents / 100).toFixed(2),
        amountPaid: (inv.amount_paid / 100).toFixed(2),
        amountDue: (inv.amount_due / 100).toFixed(2),
        subtotal: (inv.subtotal / 100).toFixed(2),
        status: inv.status,
        customerEmail: inv.customer_email || inv.customer?.email || 'Unknown Client',
        customerName: inv.customer_name || inv.customer?.name || 'No Name',
        customerId: typeof inv.customer === 'string' ? inv.customer : inv.customer?.id || '',
        subscriptionId: typeof rawSub === 'string' ? rawSub : rawSub?.id || '',
        pdfUrl: inv.invoice_pdf,
        hostedUrl: inv.hosted_invoice_url,
        lineItem: cleanLineItem,
      };
    });

    return {
      success: true,
      invoices: formattedInvoices,
      diagnostics: {
        environment: isTestMode ? 'TEST MODE' : 'LIVE MODE',
        rawCount: invoices.data.length,
      },
    };
  } catch (error: any) {
    console.error('STRIPE GLOBAL API ERROR:', error);
    return { success: false, error: error.message };
  }
}