/* src/components/storefronts/LivePrototypes.tsx */
import React from 'react';
import Link from 'next/link';
import { TerminalSquare, ArrowRight } from 'lucide-react';
import { createClient } from '@/utils/supabase/server';
import { WEBSITE_COPY } from '@/utils/glossary';
import PrototypeGrid, { ShowcaseStorefront } from './PrototypeGrid';

export const revalidate = 0;

// Strictly live production client statuses for the public showcase
const LIVE_CLIENT_STATUSES = new Set(['ACTIVE', 'LIVE']);

// Explicit safe public column list — never serialize contact_email, Stripe IDs, or audit_notes
const PUBLIC_SHOWCASE_COLUMNS = [
  'id',
  'slug',
  'business_name',
  'tagline',
  'hero_image',
  'hero_layout',
  'theme_style',
  'brand_logo',
  'logo_url',
  'brand_color',
  'secondary_brand_color',
  'custom_domain',
  'industry_tag',
  'status',
  'is_template',
  'is_published',
  'capabilities',
  'about_bio',
  'created_at',
  'billing_method',
  'cash_pass_status',
].join(', ');

interface ShowcaseQueryRow extends ShowcaseStorefront {
  billing_method?: string | null;
  cash_pass_status?: string | null;
}

function isShowcaseVisible(site: ShowcaseQueryRow): boolean {
  if (site.is_template) {
    return Boolean(site.is_published);
  }

  if (!site.status) return false;
  const normalizedStatus = site.status.trim().toUpperCase();
  if (!LIVE_CLIENT_STATUSES.has(normalizedStatus)) return false;

  // Never display an unpaid Cash Pass offer on the public showcase
  const isUnpaidCashOffer =
    String(site.billing_method || '').trim().toUpperCase() === 'CASH' &&
    String(site.cash_pass_status || '').trim().toUpperCase() === 'OFFER_SENT';

  return !isUnpaidCashOffer;
}

export async function fetchPublicShowcaseBuilds(): Promise<ShowcaseStorefront[]> {
  const supabase = await createClient();

  const { data: rows, error } = await supabase
    .from('storefronts')
    .select(PUBLIC_SHOWCASE_COLUMNS)
    .order('created_at', { ascending: false });

  if (error) console.error('Supabase Error ->', error.message);

  // Strip internal billing check fields before serializing to Client Components
  return ((rows || []) as unknown as ShowcaseQueryRow[])
    .filter(isShowcaseVisible)
    .map(({ billing_method: _bm, cash_pass_status: _cps, ...publicFields }) => publicFields);
}

interface LivePrototypesProps {
  initialBuilds?: ShowcaseStorefront[];
}

export default async function LivePrototypes({ initialBuilds }: LivePrototypesProps) {
  const visibleBuilds = initialBuilds ?? (await fetchPublicShowcaseBuilds());
  const copy = WEBSITE_COPY.PUBLIC_SITE.HOME.LIVE_WORK;

  return (
    <section
      className="w-full py-20 md:py-28 relative z-20 scroll-mt-24 bg-[#0d1017] text-white border-y border-white/8"
      id="live-work"
    >
      <div className="max-w-7xl mx-auto px-6">
        
        {/* EDITORIAL HEADER WITH CHAMELEON ACCENT */}
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-mono font-semibold uppercase tracking-widest text-cyan-400 mb-3">
            {copy.TAG}
          </p>

          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08] text-white mb-4">
            {copy.TITLE_1}{' '}
            <span className="text-transparent bg-clip-text bg-linear-to-r from-cyan-400 via-fuchsia-400 to-emerald-300">
              {copy.TITLE_2}
            </span>
          </h2>

          <p className="text-base sm:text-lg text-zinc-400 leading-relaxed">
            <span className="font-semibold text-white">{copy.SUBHEAD_BOLD}</span>{' '}
            {copy.SUBHEAD_REST}
          </p>
        </div>

        {visibleBuilds.length === 0 ? (
          <div className="p-12 rounded-2xl border border-white/10 bg-[#07080a] flex flex-col items-center justify-center text-center">
            <TerminalSquare size={40} className="mb-4 text-cyan-400" />
            <h3 className="font-bold text-base mb-1">{copy.EMPTY_TITLE}</h3>
            <p className="text-xs font-mono text-zinc-400">{copy.EMPTY_DESC}</p>
          </div>
        ) : (
          <PrototypeGrid prototypes={visibleBuilds} />
        )}

        {/* CLEAN BOTTOM INVITE */}
        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-sm sm:text-base text-zinc-300">{copy.INVITE_PROMPT}</p>
          <Link
            href={copy.INVITE_LINK}
            className="inline-flex items-center gap-2 text-sm font-bold text-cyan-400 hover:text-fuchsia-300 shrink-0 transition-colors"
          >
            {copy.INVITE_CTA}
            <ArrowRight size={15} />
          </Link>
        </div>

      </div>
    </section>
  );
}