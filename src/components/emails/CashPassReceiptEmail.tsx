/* src/components/emails/CashPassReceiptEmail.tsx */
import React from 'react';
import { Section, Text, Button } from '@react-email/components';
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
    <BaseEmailLayout
      showSignature
      header={{
        eyebrow: `${copy.HEADER} · ${copy.SUBHEADER}`,
        title: copy.HEADLINE,
        subtitle: projectName,
        accent: 'emerald',
      }}
    >
      <Text className="text-zinc-300 text-base leading-relaxed m-0 mb-6 font-light">
        {copy.GREETING} {clientName},
        <br />
        <br />
        {copy.BODY_START}
        <strong className="text-white font-bold">{projectName}</strong>
        {copy.BODY_END}
      </Text>

      <Section className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 mb-7 border-l-4 border-l-emerald-500">
        <Text className="text-emerald-400 font-mono text-xs font-bold uppercase tracking-widest m-0 mb-3">
          {copy.RECEIPT_TITLE}
        </Text>
        <Text className="text-zinc-300 text-sm m-0 mb-1.5">
          <strong className="text-white">{copy.PASS_LABEL}</strong> {termMonths}-Month {planTier}{' '}
          {copy.PASS_SUFFIX}
        </Text>
        <Text className="text-zinc-300 text-sm m-0 mb-1.5">
          <strong className="text-white">{copy.AMOUNT_LABEL}</strong> ${amountPaid.toFixed(2)} (
          {paymentMethod})
        </Text>
        <Text className="text-zinc-300 text-sm m-0">
          <strong className="text-white">{copy.ACTIVE_THROUGH_LABEL}</strong> {paidThroughDate}
        </Text>
      </Section>

      <Button
        href={portalUrl}
        className="bg-emerald-500 text-zinc-950 font-black text-xs uppercase tracking-widest px-6 py-4 rounded-xl no-underline block w-full text-center"
      >
        {copy.CTA_BUTTON} &rarr;
      </Button>
    </BaseEmailLayout>
  );
}