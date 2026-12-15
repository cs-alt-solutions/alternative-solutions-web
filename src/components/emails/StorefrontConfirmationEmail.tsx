/* src/components/emails/StorefrontConfirmationEmail.tsx */
import React from 'react';
import { Section, Text } from '@react-email/components';
import BaseEmailLayout from '@/components/emails/BaseEmailLayout';
import { EMAIL_COPY } from '@/config/emails';

export default function StorefrontConfirmationEmail({
  name = 'there',
  projectName = 'Your Storefront',
}: {
  name?: string;
  projectName?: string;
}) {
  const copy = EMAIL_COPY.STOREFRONT_CONFIRMATION;

  return (
    <BaseEmailLayout
      showSignature
      header={{
        eyebrow: copy.HEADER,
        title: `${copy.TITLE_START}${name}.`,
        subtitle: projectName,
        accent: 'cyan',
      }}
    >
      <Text className="text-zinc-300 text-base leading-relaxed m-0 mb-6 font-light">
        {copy.BODY_START}
        <strong className="text-white font-bold">{projectName}</strong>
        {copy.BODY_END}
      </Text>

      <Section className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 mb-6 border-l-4 border-l-cyan-400">
        <Text className="text-cyan-400 font-mono text-xs font-bold uppercase tracking-widest m-0 mb-2">
          {copy.PLEDGE_TITLE}
        </Text>
        <Text className="text-zinc-400 text-sm m-0 leading-relaxed font-light">
          {copy.PLEDGE_BODY}
        </Text>
      </Section>

      <Text className="text-white font-bold text-xs uppercase tracking-widest m-0 mb-2">
        {copy.NEXT_TITLE}
      </Text>
      <Text className="text-zinc-300 text-sm leading-relaxed m-0 font-light">
        {copy.NEXT_BODY}
      </Text>
    </BaseEmailLayout>
  );
}