/* src/components/emails/CashPassReminderEmail.tsx */
import React from 'react';
import { Section, Text, Heading, Button, Hr } from '@react-email/components';
import BaseEmailLayout from '@/components/emails/BaseEmailLayout';
import { EMAIL_COPY } from '@/config/emails';

export default function CashPassReminderEmail({
  mode = 'MEETUP',
  clientName = 'there',
  projectName = 'Your Storefront',
  planTier = 'Standard',
  termMonths = 6,
  amountDue = 30,
  targetDate = 'Soon',
  portalUrl = 'https://alternativesolutions.io/login',
}: {
  mode: 'MEETUP' | 'RENEWAL';
  clientName?: string;
  projectName?: string;
  planTier?: string;
  termMonths?: number;
  amountDue?: number;
  targetDate?: string;
  portalUrl?: string;
}) {
  const copy = EMAIL_COPY.CASH_PASS_REMINDER;
  const isMeetup = mode === 'MEETUP';

  return (
    <BaseEmailLayout>
      <Section className="bg-zinc-900/60 text-left p-6 md:p-8 border-b-2 border-amber-500 rounded-t-xl -mt-10 -mx-10 mb-8">
        <Text className="text-amber-400 font-mono text-xs uppercase tracking-widest m-0 mb-2">
          {isMeetup ? copy.MEETUP_HEADER : copy.RENEWAL_HEADER} •{' '}
          {isMeetup ? copy.MEETUP_SUBHEADER : copy.RENEWAL_SUBHEADER}
        </Text>
        <Heading className="text-white text-2xl md:text-3xl font-bold tracking-tight m-0">
          {isMeetup ? copy.MEETUP_TITLE : copy.RENEWAL_TITLE}
        </Heading>
      </Section>

      <Text className="text-zinc-300 text-base leading-relaxed m-0 mb-6 font-light">
        Hey {clientName},
        <br />
        <br />
        {isMeetup ? copy.MEETUP_BODY_START : copy.RENEWAL_BODY_START}
        <strong className="text-white font-bold">{projectName}</strong>
        {isMeetup ? copy.MEETUP_BODY_END : copy.RENEWAL_BODY_END}
      </Text>

      <Section className="bg-zinc-950 border border-zinc-800 rounded-xl p-6 mb-6 border-l-4 border-l-amber-500">
        <Text className="text-amber-400 font-mono text-xs font-bold uppercase tracking-widest m-0 mb-3">
          Pass Summary
        </Text>
        <Text className="text-zinc-300 text-sm m-0 mb-1.5">
          <strong className="text-white">Plan:</strong> {planTier} Tier ({termMonths}-Month Cash Pass)
        </Text>
        <Text className="text-zinc-300 text-sm m-0 mb-1.5">
          <strong className="text-white">Amount:</strong> ${amountDue.toFixed(2)} upfront
        </Text>
        <Text className="text-zinc-300 text-sm m-0">
          <strong className="text-white">
            {isMeetup ? 'Handoff Window Ends:' : 'Paid Through:'}
          </strong>{' '}
          {targetDate}
        </Text>
      </Section>

      <Text className="text-zinc-400 text-sm leading-relaxed m-0 mb-8 font-light">
        {isMeetup ? copy.MEETUP_EXTENSION_NOTE : copy.RENEWAL_GRACE_NOTE}
      </Text>

      <Button
        href={portalUrl}
        className="bg-cyan-500 text-zinc-950 font-black text-xs uppercase tracking-widest px-8 py-4 rounded-xl no-underline inline-block w-full text-center"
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