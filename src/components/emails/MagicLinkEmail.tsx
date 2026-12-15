/* src/components/emails/MagicLinkEmail.tsx */
import React from 'react';
import { Section, Text, Button } from '@react-email/components';
import BaseEmailLayout from '@/components/emails/BaseEmailLayout';
import { EMAIL_COPY } from '@/config/emails';

interface MagicLinkEmailProps {
  magicLink: string;
}

export default function MagicLinkEmail({ magicLink }: MagicLinkEmailProps) {
  const copy = EMAIL_COPY.MAGIC_LINK;

  return (
    <BaseEmailLayout
      showSignature
      header={{
        eyebrow: `${copy.HEADER} · ${copy.SUBHEADER}`,
        title: copy.TITLE,
        accent: 'cyan',
      }}
    >
      <Text className="text-zinc-300 text-base leading-relaxed m-0 mb-4 font-light">
        {copy.GREETING}
      </Text>
      <Text className="text-zinc-300 text-base leading-relaxed m-0 mb-6 font-light">
        {copy.INTRO} {copy.BODY}
      </Text>

      <Section className="mb-6">
        <Button
          href={magicLink}
          className="bg-cyan-400 text-zinc-950 font-black text-xs uppercase tracking-widest px-6 py-4 rounded-xl no-underline block w-full text-center"
        >
          {copy.CTA_BUTTON} &rarr;
        </Button>
      </Section>

      <Text className="text-zinc-500 text-xs leading-relaxed m-0">{copy.SECURITY_NOTE}</Text>
    </BaseEmailLayout>
  );
}