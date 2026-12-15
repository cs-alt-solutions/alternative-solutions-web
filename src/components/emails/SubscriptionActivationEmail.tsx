/* src/components/emails/SubscriptionActivationEmail.tsx */
import React from 'react';
import { Section, Text, Button } from '@react-email/components';
import BaseEmailLayout from '@/components/emails/BaseEmailLayout';
import { EMAIL_COPY } from '@/config/emails';

export default function SubscriptionActivationEmail({
  clientName = 'there',
  projectName = 'Your Storefront',
  checkoutUrl,
  planName = 'Foundation Plan',
  price = '$5.00/mo',
}: {
  clientName?: string;
  projectName?: string;
  checkoutUrl: string;
  planName?: string;
  price?: string;
}) {
  const copy = EMAIL_COPY.SUBSCRIPTION_ACTIVATION;

  return (
    <BaseEmailLayout
      showSignature
      header={{
        eyebrow: `${copy.HEADER} · ${copy.SUBHEADER}`,
        title: copy.TITLE,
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

      <Section className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 mb-6 border-l-4 border-l-emerald-500">
        <Text className="text-emerald-400 font-mono text-xs font-bold uppercase tracking-widest m-0 mb-3">
          {copy.DETAILS_TITLE}
        </Text>
        <Text className="text-zinc-300 text-sm m-0 mb-1.5 font-light">
          <strong className="text-white font-bold">{copy.PLAN_LABEL}</strong> {planName}
        </Text>
        <Text className="text-zinc-300 text-sm m-0 font-light">
          <strong className="text-white font-bold">{copy.PRICE_LABEL}</strong> {price}
        </Text>
      </Section>

      <Text className="text-white font-bold text-xs uppercase tracking-widest m-0 mb-2">
        {copy.NEXT_STEPS_TITLE}
      </Text>
      <Text className="text-zinc-300 text-sm leading-relaxed m-0 mb-7 font-light">
        {copy.NEXT_STEPS_BODY}
      </Text>

      <Button
        href={checkoutUrl}
        className="bg-emerald-500 text-zinc-950 font-black text-xs uppercase tracking-widest px-6 py-4 rounded-xl no-underline block w-full text-center"
      >
        {copy.CTA_BUTTON} &rarr;
      </Button>
    </BaseEmailLayout>
  );
}