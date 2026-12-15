/* src/components/emails/FollowUpEmail.tsx */
import React from 'react';
import { Section, Text, Button } from '@react-email/components';
import BaseEmailLayout from '@/components/emails/BaseEmailLayout';
import { EMAIL_COPY } from '@/config/emails';

export interface FollowUpEmailProps {
  clientName: string;
  checkoutUrl: string;
  cancelUrl: string;
}

export default function FollowUpEmail({ clientName, checkoutUrl, cancelUrl }: FollowUpEmailProps) {
  const copy = EMAIL_COPY.FOLLOW_UP;

  return (
    <BaseEmailLayout
      showSignature
      header={{
        eyebrow: `${copy.HEADER} · ${copy.SUBHEADER}`,
        title: copy.TITLE,
        accent: 'amber',
      }}
    >
      <Text className="text-zinc-300 text-base leading-relaxed m-0 mb-4 font-light">
        {copy.GREETING} {clientName},
      </Text>
      <Text className="text-zinc-300 text-base leading-relaxed m-0 mb-4 font-light">
        {copy.BODY_1}
      </Text>
      <Text className="text-zinc-300 text-base leading-relaxed m-0 mb-7 font-light">
        {copy.BODY_2}
      </Text>

      <Section className="text-center">
        <Button
          href={checkoutUrl}
          className="bg-cyan-400 text-zinc-950 font-black text-xs uppercase tracking-widest px-6 py-4 rounded-xl no-underline block w-full text-center mb-3"
        >
          {copy.BTN_YES} &rarr;
        </Button>

        <Text className="text-zinc-500 font-mono text-[10px] uppercase tracking-widest m-0 mb-3">
          {copy.DIVIDER_TEXT}
        </Text>

        <Button
          href={cancelUrl}
          className="bg-zinc-950 border border-zinc-700 text-zinc-400 font-bold text-xs uppercase tracking-widest px-6 py-3.5 rounded-xl no-underline block w-full text-center"
        >
          {copy.BTN_NO}
        </Button>
      </Section>
    </BaseEmailLayout>
  );
}