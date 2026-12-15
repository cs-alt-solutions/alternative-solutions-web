/* src/components/emails/StagingReviewEmail.tsx */
import React from 'react';
import { Section, Text, Button } from '@react-email/components';
import BaseEmailLayout from '@/components/emails/BaseEmailLayout';
import { EMAIL_COPY } from '@/config/emails';

export interface StagingReviewEmailProps {
  clientName?: string;
  businessName: string;
  previewUrl: string;
  storefrontId?: string;
}

export default function StagingReviewEmail({
  clientName = 'there',
  businessName = 'Your Storefront',
  previewUrl = 'https://alternativesolutions.io',
}: StagingReviewEmailProps) {
  const copy = EMAIL_COPY.STAGING_REVIEW;

  return (
    <BaseEmailLayout
      showSignature
      header={{
        eyebrow: `${copy.HEADER} · ${copy.SUBHEADER}`,
        title: copy.TITLE,
        subtitle: businessName,
        accent: 'cyan',
      }}
    >
      <Text className="text-zinc-300 text-base leading-relaxed m-0 mb-6 font-light">
        {copy.GREETING} {clientName}, {copy.BODY_1}
      </Text>

      <Section className="mb-7">
        <Button
          href={previewUrl}
          className="bg-cyan-400 text-zinc-950 font-black text-xs uppercase tracking-widest px-6 py-4 rounded-xl no-underline block w-full text-center"
        >
          {copy.CTA_BUTTON} &rarr;
        </Button>
      </Section>

      <Section className="bg-zinc-950 border border-zinc-800 border-l-4 border-l-cyan-400 rounded-xl p-5">
        <Text className="text-white font-bold text-xs uppercase tracking-widest m-0 mb-2">
          {copy.INSTRUCTIONS_TITLE}
        </Text>
        <Text className="text-zinc-400 text-xs leading-relaxed m-0 mb-4 font-light">
          {copy.INSTRUCTIONS_INTRO}
        </Text>
        <Text className="text-zinc-300 text-xs leading-relaxed m-0 mb-3 font-light">
          <strong className="text-cyan-400 font-semibold">{copy.INSTRUCTION_1_TITLE}:</strong>{' '}
          {copy.INSTRUCTION_1_BODY}
        </Text>
        <Text className="text-zinc-300 text-xs leading-relaxed m-0 mb-3 font-light">
          <strong className="text-cyan-400 font-semibold">{copy.INSTRUCTION_2_TITLE}:</strong>{' '}
          {copy.INSTRUCTION_2_BODY}
        </Text>
        <Text className="text-zinc-300 text-xs leading-relaxed m-0 font-light">
          <strong className="text-cyan-400 font-semibold">{copy.INSTRUCTION_3_TITLE}:</strong>{' '}
          {copy.INSTRUCTION_3_BODY}
        </Text>
      </Section>
    </BaseEmailLayout>
  );
}