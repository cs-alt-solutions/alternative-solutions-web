/* src/components/emails/CashPassOfferEmail.tsx */
import React from 'react';
import { Section, Text, Button } from '@react-email/components';
import BaseEmailLayout from '@/components/emails/BaseEmailLayout';
import { EMAIL_COPY } from '@/config/emails';
import type { CashPassTerm } from '@/utils/portal';

interface PassLinkOption {
  term: CashPassTerm;
  amount: number;
  url: string;
}

export default function CashPassOfferEmail({
  clientName,
  projectName = 'Your Storefront',
  planTier = 'Standard',
  options,
  personalNote,
}: {
  clientName?: string;
  projectName?: string;
  planTier?: string;
  recommendedTerm?: CashPassTerm;
  options: PassLinkOption[];
  personalNote?: string;
}) {
  const copy = EMAIL_COPY.CASH_PASS_OFFER;
  const primaryLink = options[0]?.url || 'https://alternativesolutions.io/login';

  const hasPersonalName =
    Boolean(clientName?.trim()) &&
    clientName!.trim().toLowerCase() !== projectName.trim().toLowerCase() &&
    clientName!.trim().toLowerCase() !== 'there';

  const greetingLine = hasPersonalName ? `${copy.GREETING} ${clientName!.trim()},` : 'Hey there,';

  return (
    <BaseEmailLayout
      showSignature
      header={{
        eyebrow: `${copy.HEADER} · ${copy.SUBHEADER}`,
        title: copy.HEADLINE,
        subtitle: projectName,
        accent: 'emerald',
      }}
    >
      <Text className="text-zinc-300 text-base leading-relaxed m-0 mb-5 font-light">
        {greetingLine}
        <br />
        <br />
        {copy.INTRO_START}
        <strong className="text-white font-bold">{projectName}</strong>
        {copy.INTRO_END}
      </Text>

      {personalNote?.trim() && (
        <Section className="bg-zinc-950 border border-zinc-800 border-l-4 border-l-cyan-400 rounded-xl p-4 mb-6">
          <Text className="text-zinc-200 text-sm leading-relaxed m-0 italic">
            &ldquo;{personalNote.trim()}&rdquo;
          </Text>
        </Section>
      )}

      <Section className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 mb-6 border-l-4 border-l-emerald-500">
        <Text className="text-emerald-400 font-mono text-[11px] font-bold uppercase tracking-widest m-0 mb-3">
          {copy.TIERS_LABEL} · {planTier}
        </Text>
        {options.map((opt, idx) => (
          <Text
            key={opt.term}
            className={`text-sm text-zinc-200 m-0 ${
              idx < options.length - 1 ? 'pb-2.5 mb-2.5 border-b border-zinc-800/80' : ''
            }`}
          >
            <strong className="text-white font-bold">
              {opt.term}
              {copy.TIERS_TERM_SUFFIX}
            </strong>
            <span className="text-zinc-400"> — </span>
            <span className="text-emerald-400 font-mono font-bold">${opt.amount}</span>
          </Text>
        ))}
        <Text className="text-zinc-400 text-xs mt-3 mb-0">{copy.TIERS_FOOTER_NOTE}</Text>
      </Section>

      <Section className="mb-7">
        <Button
          href={primaryLink}
          className="bg-emerald-500 text-zinc-950 font-black text-xs uppercase tracking-widest px-4 py-4 rounded-xl no-underline block w-full text-center"
        >
          {copy.CTA_BUTTON} &rarr;
        </Button>
      </Section>

      <Text className="text-white font-bold text-xs uppercase tracking-widest m-0 mb-3">
        {copy.HOW_IT_WORKS_TITLE}
      </Text>
      {copy.RULES.map((rule, idx) => (
        <Text key={idx} className="text-zinc-400 text-sm leading-relaxed m-0 mb-2.5 font-light">
          <span className="text-emerald-400 font-bold">&bull;</span>&nbsp;&nbsp;{rule}
        </Text>
      ))}
    </BaseEmailLayout>
  );
}