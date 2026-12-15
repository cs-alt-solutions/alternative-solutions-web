/* src/components/emails/CashPassReminderEmail.tsx */
import React from 'react';
import { Section, Text, Button } from '@react-email/components';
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
    <BaseEmailLayout
      showSignature
      header={{
        eyebrow: `${isMeetup ? copy.MEETUP_HEADER : copy.RENEWAL_HEADER} · ${
          isMeetup ? copy.MEETUP_SUBHEADER : copy.RENEWAL_SUBHEADER
        }`,
        title: isMeetup ? copy.MEETUP_TITLE : copy.RENEWAL_TITLE,
        subtitle: projectName,
        accent: isMeetup ? 'cyan' : 'amber',
      }}
    >
      <Text className="text-zinc-300 text-base leading-relaxed m-0 mb-6 font-light">
        {copy.GREETING} {clientName},
        <br />
        <br />
        {isMeetup ? copy.MEETUP_BODY_START : copy.RENEWAL_BODY_START}
        <strong className="text-white font-bold">{projectName}</strong>
        {isMeetup ? copy.MEETUP_BODY_END : copy.RENEWAL_BODY_END}
      </Text>

      <Section
        className={`bg-zinc-950 border border-zinc-800 rounded-xl p-5 mb-5 border-l-4 ${
          isMeetup ? 'border-l-cyan-400' : 'border-l-amber-500'
        }`}
      >
        <Text
          className={`font-mono text-xs font-bold uppercase tracking-widest m-0 mb-3 ${
            isMeetup ? 'text-cyan-400' : 'text-amber-400'
          }`}
        >
          {copy.SUMMARY_TITLE}
        </Text>
        <Text className="text-zinc-300 text-sm m-0 mb-1.5">
          <strong className="text-white">{copy.PLAN_PREFIX}</strong> {planTier} Tier ({termMonths}
          {EMAIL_COPY.CASH_PASS_OFFER.TIERS_TERM_SUFFIX} · {copy.TERM_LABEL})
        </Text>
        <Text className="text-zinc-300 text-sm m-0 mb-1.5">
          <strong className="text-white">{copy.AMOUNT_PREFIX}</strong> ${amountDue.toFixed(2)}{' '}
          {copy.AMOUNT_SUFFIX}
        </Text>
        <Text className="text-zinc-300 text-sm m-0">
          <strong className="text-white">
            {isMeetup ? copy.MEETUP_DATE_LABEL : copy.RENEWAL_DATE_LABEL}
          </strong>{' '}
          {targetDate}
        </Text>
      </Section>

      <Text className="text-zinc-400 text-sm leading-relaxed m-0 mb-7 font-light">
        {isMeetup ? copy.MEETUP_EXTENSION_NOTE : copy.RENEWAL_GRACE_NOTE}
      </Text>

      <Button
        href={portalUrl}
        className={`${
          isMeetup ? 'bg-cyan-400' : 'bg-amber-400'
        } text-zinc-950 font-black text-xs uppercase tracking-widest px-6 py-4 rounded-xl no-underline block w-full text-center`}
      >
        {copy.CTA_BUTTON} &rarr;
      </Button>
    </BaseEmailLayout>
  );
}