/* src/components/emails/StagingAuditReceiptEmail.tsx */
import React from 'react';
import { Section, Text } from '@react-email/components';
import BaseEmailLayout from '@/components/emails/BaseEmailLayout';
import { EMAIL_COPY } from '@/config/emails';

export interface StagingAuditReceiptEmailProps {
  name?: string;
  businessName: string;
  clientEmail?: string;
  status: 'APPROVED' | 'CHANGES_REQUESTED';
  completedSteps: number[];
  sectionNotes: Record<number, string>;
  planTier?: string;
  recipientType?: 'client' | 'admin';
}

const AUDIT_SECTIONS = [
  { step: 0, title: 'Hero & First Impression' },
  { step: 1, title: 'Brand Story & About' },
  { step: 2, title: 'Services & Content Flow' },
  { step: 3, title: 'Contact Routing & Polish' },
];

export default function StagingAuditReceiptEmail({
  name = 'there',
  businessName = 'Your Storefront',
  clientEmail = '',
  status = 'APPROVED',
  sectionNotes = {},
  recipientType = 'client',
}: StagingAuditReceiptEmailProps) {
  const isApproved = status === 'APPROVED';
  const isAdmin = recipientType === 'admin';
  const copy = EMAIL_COPY.STAGING_RECEIPT;
  const statusTag = isApproved
    ? copy.STATUS_APPROVED
    : isAdmin
      ? copy.STATUS_CHANGES
      : copy.STATUS_LOGGED;

  return (
    <BaseEmailLayout
      showSignature={!isAdmin}
      header={{
        eyebrow: `${isAdmin ? copy.ADMIN_EYEBROW : copy.CLIENT_EYEBROW} · ${statusTag}`,
        title: isAdmin
          ? isApproved
            ? `${businessName} ${copy.ADMIN_APPROVED_TITLE}`
            : `${businessName} ${copy.ADMIN_CHANGES_TITLE}`
          : isApproved
            ? copy.CLIENT_APPROVED_TITLE
            : copy.CLIENT_CHANGES_TITLE,
        subtitle: isAdmin && clientEmail ? `${name} · ${clientEmail}` : businessName,
        accent: isApproved ? 'emerald' : 'amber',
      }}
    >
      <Text className="text-zinc-300 text-base leading-relaxed m-0 mb-6 font-light">
        {isAdmin
          ? `${name} ${copy.ADMIN_INTRO_SUFFIX.replace('{businessName}', businessName)}`
          : `${copy.CLIENT_INTRO_PREFIX}${name}${copy.CLIENT_INTRO_SUFFIX.replace(
              '{businessName}',
              businessName
            )}`}
      </Text>

      <Section className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 mb-6">
        <Text className="text-zinc-400 font-mono text-[11px] font-bold uppercase tracking-widest m-0 mb-4">
          {copy.CHECKLIST_TITLE}
        </Text>

        {AUDIT_SECTIONS.map((sec, index) => {
          const rawNote = sectionNotes[sec.step]?.trim();
          const hasNote = Boolean(rawNote && rawNote.length > 0);
          const isLast = index === AUDIT_SECTIONS.length - 1;

          return (
            <Section
              key={sec.step}
              className={isLast ? '' : 'border-b border-zinc-800/80 pb-3.5 mb-3.5'}
            >
              <Text className="text-sm m-0 leading-snug">
                <span className={hasNote ? 'text-amber-400 font-bold' : 'text-emerald-400 font-bold'}>
                  {hasNote ? '◆' : '✓'}
                </span>{' '}
                <strong className="text-white font-semibold">{sec.title}</strong>{' '}
                <span className="text-zinc-500 font-mono text-[11px]">
                  — {hasNote ? copy.SECTION_TWEAK_LABEL : copy.SECTION_APPROVED_LABEL}
                </span>
              </Text>

              {hasNote && (
                <Section className="mt-2.5 bg-zinc-900/90 border-l-2 border-amber-400 rounded-r-lg px-3.5 py-2.5">
                  <Text className="text-zinc-200 text-sm leading-relaxed m-0 italic">
                    &ldquo;{rawNote}&rdquo;
                  </Text>
                </Section>
              )}
            </Section>
          );
        })}
      </Section>

      <Section
        className={`bg-zinc-950 border border-zinc-800 rounded-xl p-5 border-l-4 ${
          isApproved ? 'border-l-emerald-500' : 'border-l-cyan-400'
        }`}
      >
        <Text className="text-white font-bold text-xs uppercase tracking-widest m-0 mb-2">
          {isAdmin ? copy.NEXT_STEP_ADMIN : copy.NEXT_STEP_CLIENT}
        </Text>
        <Text className="text-zinc-300 text-sm m-0 leading-relaxed font-light">
          {isAdmin
            ? isApproved
              ? copy.ADMIN_APPROVED
              : copy.ADMIN_CHANGES
            : isApproved
              ? copy.CLIENT_APPROVED
              : copy.CLIENT_CHANGES}
        </Text>
      </Section>
    </BaseEmailLayout>
  );
}