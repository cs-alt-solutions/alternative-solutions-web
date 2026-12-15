/* src/components/emails/AdminIntakeEmail.tsx */
import React from 'react';
import { Section, Text, Hr } from '@react-email/components';
import BaseEmailLayout from '@/components/emails/BaseEmailLayout';
import { EMAIL_COPY } from '@/config/emails';

export interface AdminIntakeEmailProps {
  name: string;
  email: string;
  socials?: string;
  businessName?: string;
  applicationNumber?: number;
}

function splitSocials(raw: string): string[] {
  return raw
    .split(/\s*[·|\n,]\s*/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export default function AdminIntakeEmail({
  name,
  email,
  socials,
  businessName,
  applicationNumber,
}: AdminIntakeEmailProps) {
  const copy = EMAIL_COPY.ADMIN_INTAKE;
  const displayBusiness = businessName || name || 'Unnamed Project';
  const socialLines = splitSocials(socials || copy.LABELS.SOCIALS_EMPTY);
  const hasMilestone = typeof applicationNumber === 'number';
  const milestoneLabel = hasMilestone
    ? `${copy.HEADER_TITLE} · ${copy.MILESTONE_PREFIX}${applicationNumber}`
    : copy.HEADER_TITLE;

  return (
    <BaseEmailLayout
      header={{
        eyebrow: milestoneLabel,
        title: displayBusiness,
        subtitle: name,
        accent: 'cyan',
      }}
    >
      <Section className="mb-6">
        <Text className="text-white text-base font-bold m-0 mb-2">{copy.GREETING}</Text>
        <Text className="text-zinc-300 text-sm leading-relaxed m-0 font-light">
          {hasMilestone
            ? `${copy.MILESTONE_PREFIX}${applicationNumber} ${copy.MILESTONE_LEAD_IN} ${copy.BODY}`
            : copy.BODY}
        </Text>
      </Section>

      <Section className="mb-6 bg-zinc-950/80 rounded-xl border border-zinc-800 border-l-4 border-l-cyan-400 p-5">
        <Text className="text-cyan-400 font-mono font-bold text-xs uppercase tracking-widest m-0 mb-4">
          {copy.SECTIONS.IDENTITY}
        </Text>
        <Text className="text-zinc-300 text-sm m-0 mb-2 font-light">
          <strong className="text-white font-bold">{copy.LABELS.BUSINESS_NAME}</strong>{' '}
          {displayBusiness}
        </Text>
        <Text className="text-zinc-300 text-sm m-0 mb-2 font-light">
          <strong className="text-white font-bold">{copy.LABELS.CONTACT}</strong> {name}
        </Text>
        <Text className="text-zinc-300 text-sm m-0 mb-3 font-light">
          <strong className="text-white font-bold">{copy.LABELS.EMAIL}</strong> {email}
        </Text>

        <Text className="text-white font-bold text-sm m-0 mt-3 mb-1.5">
          {copy.LABELS.SOCIALS}
        </Text>
        {socialLines.map((line, idx) => (
          <Text key={idx} className="text-cyan-300 font-mono text-xs m-0 mb-1">
            &bull;&nbsp;&nbsp;{line}
          </Text>
        ))}
      </Section>

      <Hr className="border-zinc-800 m-0 mb-5" />

      <Section className="text-center">
        <Text className="text-zinc-500 font-mono text-[10px] uppercase tracking-widest m-0">
          {copy.FOOTER_NOTE}
        </Text>
      </Section>
    </BaseEmailLayout>
  );
}