/* src/components/emails/AssetReminderEmail.tsx */
import React from 'react';
import { Text, Button } from '@react-email/components';
import BaseEmailLayout from '@/components/emails/BaseEmailLayout';
import { EMAIL_COPY } from '@/config/emails';

export interface AssetReminderEmailProps {
  clientName: string;
  vaultUrl: string;
}

export default function AssetReminderEmail({ clientName, vaultUrl }: AssetReminderEmailProps) {
  const copy = EMAIL_COPY.ASSET_REMINDER;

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
        {copy.GREETING} {clientName},
      </Text>
      <Text className="text-zinc-300 text-base leading-relaxed m-0 mb-4 font-light">
        {copy.BODY_1}
      </Text>
      <Text className="text-zinc-300 text-base leading-relaxed m-0 mb-7 font-light">
        {copy.BODY_2}
      </Text>

      <Button
        href={vaultUrl}
        className="bg-cyan-400 text-zinc-950 font-black text-xs uppercase tracking-widest px-6 py-4 rounded-xl no-underline block w-full text-center"
      >
        {copy.CTA_BUTTON} &rarr;
      </Button>
    </BaseEmailLayout>
  );
}