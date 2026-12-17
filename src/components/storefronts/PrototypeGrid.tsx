/* src/components/storefronts/PrototypeGrid.tsx */
'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Globe, FlaskConical } from 'lucide-react';
import { STOREFRONTS } from '@/config/marketing/storefronts';
import ShowcaseCard from './ShowcaseCard';

export interface ShowcaseStorefront {
  id: string;
  slug: string;
  business_name: string;
  tagline?: string | null;
  hero_image?: string | null;
  hero_layout?: string | null;
  theme_style?: string | null;
  brand_logo?: string | null;
  logo_url?: string | null;
  brand_color?: string | null;
  secondary_brand_color?: string | null;
  custom_domain?: string | null;
  industry_tag?: string | null;
  status?: string | null;
  is_template?: boolean | null;
  is_published?: boolean | null;
  capabilities?: { title?: string; description?: string }[] | null;
  about_bio?: string | null;
  about_text?: string | null;
  created_at?: string | null;
}

const ALL_KEY = 'ALL';

export default function PrototypeGrid({ prototypes }: { prototypes: ShowcaseStorefront[] }) {
  const { GALLERY } = STOREFRONTS;
  const [activeIndustry, setActiveIndustry] = useState<string>(ALL_KEY);

  const engineUrl =
    process.env.NEXT_PUBLIC_STOREFRONTS_URL ||
    process.env.NEXT_PUBLIC_ENGINE_URL ||
    'https://storefronts.alternativesolutions.io';

  const industries = useMemo(() => {
    const unique = Array.from(
      new Set(
        prototypes
          .map((site) => (site.industry_tag || GALLERY.DEFAULT_INDUSTRY).trim())
          .filter(Boolean)
      )
    ).sort((a, b) => a.localeCompare(b));

    return [ALL_KEY, ...unique];
  }, [prototypes, GALLERY.DEFAULT_INDUSTRY]);

  const filteredBuilds = useMemo(() => {
    if (activeIndustry === ALL_KEY) return prototypes;
    return prototypes.filter(
      (site) => (site.industry_tag || GALLERY.DEFAULT_INDUSTRY).trim() === activeIndustry
    );
  }, [prototypes, activeIndustry, GALLERY.DEFAULT_INDUSTRY]);

  const liveClients = useMemo(
    () => filteredBuilds.filter((site) => !site.is_template),
    [filteredBuilds]
  );

  const conceptDemos = useMemo(
    () => filteredBuilds.filter((site) => Boolean(site.is_template)),
    [filteredBuilds]
  );

  return (
    <div className="w-full max-w-7xl mx-auto flex flex-col gap-12 px-6">
      {/* TOP INDUSTRY FILTER BAR */}
      <div className="w-full border-y border-white/10 py-3">
        <div className="flex items-center justify-start md:justify-center gap-2 overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] px-1">
          {industries.map((industry) => {
            const isActive = activeIndustry === industry;
            const label = industry === ALL_KEY ? GALLERY.ALL_LABEL : industry;

            return (
              <button
                key={industry}
                type="button"
                onClick={() => setActiveIndustry(industry)}
                className={`shrink-0 px-4 py-2 rounded-lg text-[11px] font-bold uppercase tracking-widest transition-all duration-300 cursor-pointer border ${
                  isActive
                    ? 'bg-cyan-400 text-black border-cyan-300 shadow-[0_0_18px_rgba(34,211,238,0.35)]'
                    : 'bg-zinc-950/90 text-zinc-400 border-zinc-800 hover:border-zinc-600 hover:text-white'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* SHELF 1: LIVE CLIENT STOREFRONTS */}
      {liveClients.length > 0 && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b border-emerald-500/20">
            <div>
              <div className="flex items-center gap-2.5 mb-1">
                <Globe className="w-4 h-4 text-emerald-400" />
                <h3 className="text-sm font-black uppercase tracking-widest text-white">
                  {GALLERY.LIVE_SECTION_TITLE}
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-mono font-bold text-emerald-300">
                  {liveClients.length}
                </span>
              </div>
              <p className="text-xs text-zinc-400 font-light">{GALLERY.LIVE_SECTION_SUB}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {liveClients.map((site) => (
              <ShowcaseCard key={site.id} site={site} engineUrl={engineUrl} />
            ))}
          </div>
        </div>
      )}

      {/* SHELF 2: INTERACTIVE CONCEPT DEMOS */}
      {conceptDemos.length > 0 && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b border-fuchsia-500/20">
            <div>
              <div className="flex items-center gap-2.5 mb-1">
                <FlaskConical className="w-4 h-4 text-fuchsia-400" />
                <h3 className="text-sm font-black uppercase tracking-widest text-white">
                  {GALLERY.CONCEPT_SECTION_TITLE}
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-fuchsia-500/15 border border-fuchsia-500/30 text-[10px] font-mono font-bold text-fuchsia-300">
                  {conceptDemos.length}
                </span>
              </div>
              <p className="text-xs text-zinc-400 font-light">{GALLERY.CONCEPT_SECTION_SUB}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {conceptDemos.map((site) => (
              <ShowcaseCard key={site.id} site={site} engineUrl={engineUrl} />
            ))}
          </div>
        </div>
      )}

      {/* Empty Filter State */}
      {filteredBuilds.length === 0 && (
        <div className="text-center py-16 border border-dashed border-zinc-800/80 rounded-2xl bg-zinc-950/90">
          <p className="text-zinc-500 font-mono text-xs uppercase tracking-widest">
            {GALLERY.SECTOR_EMPTY_PRE} {activeIndustry} {GALLERY.SECTOR_EMPTY_POST}
          </p>
        </div>
      )}

      {/* Open Invite Strip */}
      <div className="mt-2 flex flex-col sm:flex-row items-center justify-center gap-3 text-center text-xs text-zinc-400">
        <span>{GALLERY.INVITE_PROMPT}</span>
        <Link
          href={GALLERY.INVITE_LINK}
          className="inline-flex items-center gap-1.5 font-mono font-bold uppercase tracking-widest text-cyan-400 hover:text-cyan-300 transition-colors"
        >
          {GALLERY.INVITE_CTA} <ArrowRight size={13} />
        </Link>
      </div>
    </div>
  );
}