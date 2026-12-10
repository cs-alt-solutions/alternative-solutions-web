/* src/components/emails/CashPassOfferEmail.tsx */
import React from 'react';
import { Section, Text, Heading, Button, Hr, Link } from '@react-email/components';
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
  recommendedTerm = 6,
  options,
  personalNote,
}: {
  clientName?: string;
  projectName?: string;
  planTier?: string;
  recommendedTerm: CashPassTerm;
  options: PassLinkOption[];
  personalNote?: string;
}) {
  const copy = EMAIL_COPY.CASH_PASS_OFFER;
  const recommended = options.find((o) => o.term === recommendedTerm) || options[1] || options[0];
  const alternates = options.filter((o) => o.term !== recommended.term);

  const hasPersonalName =
    Boolean(clientName?.trim()) &&
    clientName!.trim().toLowerCase() !== projectName.trim().toLowerCase() &&
    clientName!.trim().toLowerCase() !== 'there';

  const greetingLine = hasPersonalName ? `${copy.GREETING} ${clientName!.trim()},` : 'Hey there,';

  return (
    <BaseEmailLayout>
      <Section className="bg-zinc-900/60 text-left p-6 md:p-8 border-b-2 border-emerald-500 rounded-t-xl -mt-10 -mx-10 mb-8">
        <Text className="text-emerald-400 font-mono text-xs uppercase tracking-widest m-0 mb-2">
          {copy.HEADER} • {copy.SUBHEADER}
        </Text>
        <Heading className="text-white text-2xl md:text-3xl font-bold tracking-tight m-0">
          {copy.HEADLINE}
        </Heading>
      </Section>

      <Text className="text-zinc-300 text-base leading-relaxed m-0 mb-5 font-light">
        {greetingLine}
        <br />
        <br />
        {copy.INTRO_START}
        <strong className="text-white font-bold">{projectName}</strong>
        {copy.INTRO_END}
      </Text>

      {personalNote?.trim() && (
        <Section className="bg-zinc-950 border border-zinc-800 border-l-4 border-l-cyan-400 rounded-r-xl p-4 mb-6">
          <Text className="text-zinc-200 text-sm leading-relaxed m-0 italic">
            &ldquo;{personalNote.trim()}&rdquo;
          </Text>
        </Section>
      )}

      <Section className="bg-zinc-950 border border-emerald-500/40 rounded-xl p-5 sm:p-6 mb-6 border-l-4 border-l-emerald-500 box-border overflow-hidden">
        <Text className="text-emerald-400 font-mono text-[11px] font-bold uppercase tracking-widest m-0 mb-2">
          Recommended Pick • {planTier}
        </Text>
        <Heading className="text-white text-2xl font-black m-0 mb-1">
          {recommended.term}-Month Pass — ${recommended.amount}
        </Heading>
        <Text className="text-zinc-400 text-xs m-0 mb-5">
          Takes you to your pass card to review &amp; confirm
        </Text>
        <Button
          href={recommended.url}
          className="bg-emerald-500 text-zinc-950 font-black text-xs uppercase tracking-widest px-4 py-4 rounded-xl no-underline block w-full text-center box-border"
        >
          {copy.CTA_BUTTON} &rarr;
        </Button>
      </Section>

      {alternates.length > 0 && (
        <Section className="bg-zinc-900/40 border border-zinc-800 rounded-xl p-5 mb-7 box-border">
          <Text className="text-zinc-400 font-mono text-[11px] uppercase tracking-widest m-0 mb-3">
            {copy.ALTERNATES_TITLE}
          </Text>
          {alternates.map((alt) => (
            <Text key={alt.term} className="text-sm text-zinc-300 m-0 mb-2">
              &rarr;{' '}
              <Link href={alt.url} className="text-cyan-400 font-bold underline">
                Open {alt.term}-Month Pass (${alt.amount})
              </Link>
            </Text>
          ))}
        </Section>
      )}

      <Text className="text-white font-bold text-xs uppercase tracking-wider m-0 mb-3">
        {copy.HOW_IT_WORKS_TITLE}
      </Text>
      {copy.RULES.map((rule, idx) => (
        <Text key={idx} className="text-zinc-400 text-sm leading-relaxed m-0 mb-3 font-light">
          • {rule}
        </Text>
      ))}

      <Hr className="border-zinc-800/80 my-8" />

      <Text className="text-zinc-400 text-sm m-0 mb-1 font-light">{copy.SIGN_OFF}</Text>
      <Text className="text-white font-bold text-base m-0">{copy.NAME}</Text>
      <Text className="text-cyan-400 font-mono text-xs m-0">{copy.TITLE}</Text>
    </BaseEmailLayout>
  );
}