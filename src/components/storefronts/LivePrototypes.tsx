/* src/components/storefronts/LivePrototypes.tsx */
import React from 'react';
import { TerminalSquare } from 'lucide-react';
import { createClient } from '@/utils/supabase/server';
import { STOREFRONTS } from '@/config/marketing/storefronts';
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

export default async function LivePrototypes() {
  const supabase = await createClient();

  const { data: rows, error } = await supabase
    .from('storefronts')
    .select(PUBLIC_SHOWCASE_COLUMNS)
    .order('created_at', { ascending: false });

  if (error) console.error('Supabase Error ->', error.message);

  // Strip internal billing check fields before serializing to Client Components
  const visibleBuilds: ShowcaseStorefront[] = ((rows || []) as unknown as ShowcaseQueryRow[])
    .filter(isShowcaseVisible)
    .map(({ billing_method: _bm, cash_pass_status: _cps, ...publicFields }) => publicFields);

  const { GALLERY } = STOREFRONTS;

  return (
    <div className="w-full mt-20 mb-24 relative z-20" id="industry-builds">
      <div className="max-w-screen-2xl mx-auto px-6 text-center mb-12">
        <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter text-white mb-6">
          {GALLERY.TITLE_1}{' '}
          <span className="text-transparent bg-clip-text bg-[linear-gradient(to_right,#22d3ee,#d946ef,#67e8f9)] animate-text-gradient drop-shadow-[0_0_20px_rgba(34,211,238,0.4)]">
            {GALLERY.TITLE_2}
          </span>
        </h2>

        <div className="max-w-2xl mx-auto text-zinc-400 font-light text-base md:text-lg leading-relaxed">
          <p>
            <span className="text-white font-medium">{GALLERY.PITCH_BOLD}</span>{' '}
            {GALLERY.PITCH_REST}
          </p>
        </div>
      </div>

      {visibleBuilds.length === 0 ? (
        <div className="w-full max-w-3xl mx-auto p-12 rounded-3xl border border-zinc-800 flex flex-col items-center justify-center text-center bg-zinc-950 shadow-[0_20px_50px_rgba(0,0,0,0.9)]">
          <TerminalSquare size={48} className="text-cyan-400 mb-6 animate-pulse" />
          <h3 className="text-white font-black uppercase tracking-widest text-sm mb-2">
            {GALLERY.EMPTY_TITLE}
          </h3>
          <p className="text-zinc-500 text-xs font-mono uppercase tracking-wider">
            {GALLERY.EMPTY_DESC}
          </p>
        </div>
      ) : (
        <PrototypeGrid prototypes={visibleBuilds} />
      )}
    </div>
  );
}