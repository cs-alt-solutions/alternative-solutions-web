/* src/components/portal/billing-plans/BillingModule.tsx */
'use client';

import React, { useState, useEffect } from 'react';
import { CreditCard } from 'lucide-react';
import { supabase } from '@/utils/supabase';
import {
  createCustomerPortalSession,
  createProTierCheckout,
  getClientInvoices,
  getUpcomingInvoice,
} from '@/app/actions/billing';
import { PORTAL_COPY } from '@/config/clients/portal';
import { ROUTES } from '@/config/routes';
import { formatPaidThrough, getBillingMethod, getPlanPricing } from '@/utils/portal';
import PortalPageHeader from '../core/PortalPageHeader';
import PortalLoader from '../core/PortalLoader';
import ActivePlanCard from './ActivePlanCard';
import BillingControlsCard from './BillingControlsCard';
import BillingHistoryCard from './BillingHistoryCard';
import DomainUpsellCard from './DomainUpsellCard';
import DomainConcierge from './DomainConcierge';

export default function BillingModule({ clientId }: { clientId: string }) {
  const [store, setStore] = useState<any>(null);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [upcoming, setUpcoming] = useState<{ amount: string; date: string } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRedirecting, setIsRedirecting] = useState(false);

  const copy = PORTAL_COPY.billing;

  useEffect(() => {
    const init = async () => {
      const { data: storeData } = await supabase
        .from('storefronts')
        .select('*')
        .eq('id', clientId)
        .single();

      setStore(storeData);

      if (storeData?.stripe_customer_id && getBillingMethod(storeData) === 'STRIPE') {
        const [invoiceData, upcomingData] = await Promise.all([
          getClientInvoices(storeData.stripe_customer_id),
          getUpcomingInvoice(storeData.stripe_customer_id),
        ]);

        if (invoiceData.success) setInvoices(invoiceData.invoices || []);
        if (upcomingData.success && upcomingData.amount && upcomingData.date) {
          setUpcoming({
            amount: upcomingData.amount as string,
            date: upcomingData.date as string,
          });
        }
      }

      setIsLoading(false);
    };

    init();
  }, [clientId]);

  const handlePortalRedirect = async () => {
    if (!clientId) return;
    setIsRedirecting(true);

    if (store?.stripe_customer_id) {
      const { url } = await createCustomerPortalSession(store.stripe_customer_id, clientId);
      if (url) {
        window.location.href = url;
        return;
      }
    } else if (store?.contact_email) {
      const { url } = await createProTierCheckout(clientId, store.contact_email, '');
      if (url) {
        window.location.href = url;
        return;
      }
    }

    alert('Unable to connect to the billing portal right now. Please message Courtney in Support.');
    setIsRedirecting(false);
  };

  if (isLoading) {
    return <PortalLoader label="Syncing Billing & Plans..." accent="emerald" />;
  }

  const plan = getPlanPricing(store?.plan_tier);
  const billingMethod = getBillingMethod(store);
  const isOffline = billingMethod === 'CASH' || billingMethod === 'BARTER';
  const paidThrough = formatPaidThrough(store?.paid_through_date);
  const supportBillingUrl = `${ROUTES.PORTAL.SUPPORT(clientId)}?topic=${encodeURIComponent(
    'Billing & Subscription'
  )}`;

  return (
    <div className="max-w-6xl mx-auto animate-in fade-in duration-500 pb-12">
      <PortalPageHeader icon={CreditCard} title={copy.title} subtitle={copy.subtitle} accent="emerald" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          <ActivePlanCard
            planLabel={plan.label}
            monthlyPrice={plan.monthlyPrice}
            isPro={plan.isPro}
            billingMethod={billingMethod}
            stripeCustomerId={store?.stripe_customer_id}
            cashPassTerm={store?.cash_pass_term}
            upcoming={upcoming}
            paidThrough={paidThrough}
          />
          <BillingControlsCard
            billingMethod={billingMethod}
            planLabel={plan.label}
            isPro={plan.isPro}
            cashPassTerm={store?.cash_pass_term}
            hasStripeCustomer={Boolean(store?.stripe_customer_id)}
            isRedirecting={isRedirecting}
            supportBillingUrl={supportBillingUrl}
            onPortalRedirect={handlePortalRedirect}
          />
        </div>

        <div className="lg:col-span-5 space-y-6">
          {plan.isPro ? (
            <DomainConcierge clientId={clientId} store={store} onUpdate={setStore} />
          ) : (
            <DomainUpsellCard
              isOffline={isOffline}
              isRedirecting={isRedirecting}
              supportBillingUrl={supportBillingUrl}
              onPortalRedirect={handlePortalRedirect}
            />
          )}
          <BillingHistoryCard billingMethod={billingMethod} invoices={invoices} />
        </div>
      </div>
    </div>
  );
}/* src/components/portal/billing-plans/domain-concierge/types.ts */

export type ConciergeStep = 'initial' | 'diagnostic' | 'buy' | 'bind' | 'config';

export type DiagnosticState = 'builder' | 'parked' | 'social' | 'unknown' | null;

export interface BuilderGuide {
  id: string;
  label: string;
  loginLabel?: string;
  loginUrl?: string;
  steps: string[];
}