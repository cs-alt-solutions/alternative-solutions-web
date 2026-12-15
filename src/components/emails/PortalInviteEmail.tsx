/* src/components/emails/PortalInviteEmail.tsx */
import React from 'react';
import { Section, Text, Button } from '@react-email/components';
import BaseEmailLayout from '@/components/emails/BaseEmailLayout';
import { EMAIL_COPY } from '@/config/emails';

export interface PortalInviteEmailProps {
  magicLink: string;
  clientName?: string;
  workspaceName?: string;
  businessName?: string;
  role?: string;
}

export default function PortalInviteEmail({
  clientName = 'there',
  workspaceName,
  businessName,
  magicLink = 'https://alternativesolutions.io/login',
  role = 'Client Owner',
}: PortalInviteEmailProps) {
  const copy = EMAIL_COPY.PORTAL_INVITE;
  const displayWorkspace = workspaceName || businessName || 'Your Workspace';

  return (
    <BaseEmailLayout
      showSignature
      header={{
        eyebrow: `${copy.HEADER} · ${copy.SUBHEADER}`,
        title: copy.TITLE,
        subtitle: displayWorkspace,
        accent: 'cyan',
      }}
    >
      <Text className="text-zinc-300 text-base leading-relaxed m-0 mb-6 font-light">
        {copy.GREETING} {clientName},
        <br />
        <br />
        {copy.INTRO_START}
        <strong className="text-white font-bold">{displayWorkspace}</strong>
        {copy.INTRO_MID}
        <strong className="text-cyan-400 font-semibold">{role}</strong>
        {copy.INTRO_END}
      </Text>

      <Section className="mb-4 bg-zinc-950 border border-zinc-800 border-l-4 border-l-cyan-400 rounded-xl p-5">
        <Text className="text-cyan-400 font-mono font-bold text-xs uppercase tracking-widest m-0 mb-2">
          {copy.USE_SPACE_TITLE}
        </Text>
        <Text className="text-zinc-300 text-sm leading-relaxed m-0 font-light">
          {copy.USE_SPACE_BODY}
        </Text>
      </Section>

      <Section className="mb-7 bg-zinc-950/60 border border-zinc-800 rounded-xl p-5">
        <Text className="text-white font-bold text-xs uppercase tracking-widest m-0 mb-2">
          {copy.HEADS_UP_TITLE}
        </Text>
        <Text className="text-zinc-400 text-sm leading-relaxed m-0 font-light">
          {copy.HEADS_UP_BODY}
        </Text>
      </Section>

      <Text className="text-zinc-200 text-sm font-semibold text-center m-0 mb-4">
        {copy.CTA_TEXT}
      </Text>
      <Button
        href={magicLink}
        className="bg-cyan-400 text-zinc-950 font-black text-xs uppercase tracking-widest px-6 py-4 rounded-xl no-underline block w-full text-center"
      >
        {copy.CTA_BUTTON} &rarr;
      </Button>
    </BaseEmailLayout>
  );
}