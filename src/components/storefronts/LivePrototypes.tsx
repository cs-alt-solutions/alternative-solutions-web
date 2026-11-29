/* src/components/storefronts/LivePrototypes.tsx */
import React from 'react';
import { TerminalSquare } from 'lucide-react';
import { createClient } from '@/utils/supabase/server';
import { STOREFRONTS } from '@/config/marketing/storefronts';
import { STOREFRONT_LIFECYCLE, StorefrontStatus } from '@/config/lifecycle';
import PrototypeGrid, { ShowcaseStorefront } from './PrototypeGrid';

export const revalidate = 0;

// Matches Repo 2's LiveRoster directory statuses so both pages stay 1:1
const DIRECTORY_VISIBLE_STATUSES = new Set([
  'ACTIVE',
  'LIVE',
  'IN_REVIEW',
  'IN REVIEW',
  'CONTENT_ASSEMBLY',
  'AWAITING_ASSETS',
]);

function isShowcaseVisible(site: ShowcaseStorefront): boolean {
  if (site.is_template) {
    return Boolean(site.is_published);
  }
  if (!site.status) return false;
  const normalized = site.status.toUpperCase();
  if (DIRECTORY_VISIBLE_STATUSES.has(normalized)) return true;

  const lifecycle = STOREFRONT_LIFECYCLE[normalized as StorefrontStatus];
  return Boolean(lifecycle?.isPubliclyVisible);
}

export default async function LivePrototypes() {
  const supabase = await createClient();

  const { data: rows, error } = await supabase
    .from('storefronts')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) console.error('Supabase Error ->', error.message);

  const visibleBuilds = ((rows || []) as ShowcaseStorefront[]).filter(isShowcaseVisible);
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