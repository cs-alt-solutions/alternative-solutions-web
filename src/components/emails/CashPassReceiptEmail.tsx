/* src/components/emails/CashPassReceiptEmail.tsx */
import React from 'react';
import { Section, Text, Heading, Button, Hr } from '@react-email/components';
import BaseEmailLayout from '@/components/emails/BaseEmailLayout';
import { EMAIL_COPY } from '@/config/emails';

export default function CashPassReceiptEmail({
  clientName = 'there',
  projectName = 'Your Storefront',
  planTier = 'Standard',
  termMonths = 6,
  amountPaid = 30,
  paymentMethod = 'Cash',
  paidThroughDate = '',
  portalUrl = 'https://alternativesolutions.io/login',
}: {
  clientName?: string;
  projectName?: string;
  planTier?: string;
  termMonths?: number;
  amountPaid?: number;
  paymentMethod?: string;
  paidThroughDate?: string;
  portalUrl?: string;
}) {
  const copy = EMAIL_COPY.CASH_PASS_RECEIPT;

  return (
    <BaseEmailLayout>
      <Section className="bg-zinc-900/60 text-left p-6 md:p-8 border-b-2 border-emerald-500 rounded-t-xl -mt-10 -mx-10 mb-8">
        <Text className="text-emerald-400 font-mono text-xs uppercase tracking-widest m-0 mb-2">
          {copy.HEADER} • {copy.SUBHEADER}
        </Text>
        <Heading className="text-white text-2xl md:text-3xl font-bold tracking-tight m-0">
          {copy.HEADLINE}
        </Heading>
      </Section>

      <Text className="text-zinc-300 text-base leading-relaxed m-0 mb-6 font-light">
        {copy.GREETING} {clientName},
        <br />
        <br />
        {copy.BODY_START}
        <strong className="text-white font-bold">{projectName}</strong>
        {copy.BODY_END}
      </Text>

      <Section className="bg-zinc-950 border border-zinc-800 rounded-xl p-6 mb-8 border-l-4 border-l-emerald-500">
        <Text className="text-emerald-400 font-mono text-xs font-bold uppercase tracking-widest m-0 mb-3">
          Receipt Details
        </Text>
        <Text className="text-zinc-300 text-sm m-0 mb-1.5">
          <strong className="text-white">Pass:</strong> {termMonths}-Month {planTier} Cash Pass
        </Text>
        <Text className="text-zinc-300 text-sm m-0 mb-1.5">
          <strong className="text-white">Amount Received:</strong> ${amountPaid.toFixed(2)} (
          {paymentMethod})
        </Text>
        <Text className="text-zinc-300 text-sm m-0">
          <strong className="text-white">Active Through:</strong> {paidThroughDate}
        </Text>
      </Section>

      <Button
        href={portalUrl}
        className="bg-emerald-500 text-zinc-950 font-black text-xs uppercase tracking-widest px-8 py-4 rounded-xl no-underline inline-block w-full text-center"
      >
        {copy.CTA_BUTTON}
      </Button>

      <Hr className="border-zinc-800/80 my-8" />

      <Text className="text-zinc-400 text-sm m-0 mb-1 font-light">{copy.SIGN_OFF}</Text>
      <Text className="text-white font-bold text-base m-0">{copy.NAME}</Text>
      <Text className="text-cyan-400 font-mono text-xs m-0">{copy.TITLE}</Text>
    </BaseEmailLayout>
  );
}