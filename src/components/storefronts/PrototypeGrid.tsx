/* src/components/storefronts/PrototypeGrid.tsx */
'use client';

import React, { useMemo, useState } from 'react';
import { Globe, FlaskConical, ChevronDown } from 'lucide-react';
import { WEBSITE_COPY } from '@/utils/glossary';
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

export default function PrototypeGrid({
  prototypes,
  surface = 'dark',
}: {
  prototypes: ShowcaseStorefront[];
  surface?: 'light' | 'dark';
}) {
  const { GALLERY } = STOREFRONTS;
  const homeCopy = WEBSITE_COPY.PUBLIC_SITE.HOME.LIVE_WORK;
  const isLight = surface === 'light';

  const [activeIndustry, setActiveIndustry] = useState<string>(ALL_KEY);
  const [showConcepts, setShowConcepts] = useState<boolean>(false);

  const engineUrl =
    process.env.NEXT_PUBLIC_STOREFRONTS_URL ||
    process.env.NEXT_PUBLIC_ENGINE_URL ||
    'https://storefronts.alternativesolutions.io';

  const allLiveClients = useMemo(
    () => prototypes.filter((site) => !site.is_template),
    [prototypes]
  );

  const allConceptDemos = useMemo(
    () => prototypes.filter((site) => Boolean(site.is_template)),
    [prototypes]
  );

  const industries = useMemo(() => {
    const source = allLiveClients.length > 0 ? allLiveClients : prototypes;
    const unique = Array.from(
      new Set(
        source
          .map((site) => (site.industry_tag || GALLERY.DEFAULT_INDUSTRY).trim())
          .filter(Boolean)
      )
    ).sort((a, b) => a.localeCompare(b));

    return [ALL_KEY, ...unique];
  }, [allLiveClients, prototypes, GALLERY.DEFAULT_INDUSTRY]);

  const filteredLiveClients = useMemo(() => {
    if (activeIndustry === ALL_KEY) return allLiveClients;
    return allLiveClients.filter(
      (site) => (site.industry_tag || GALLERY.DEFAULT_INDUSTRY).trim() === activeIndustry
    );
  }, [allLiveClients, activeIndustry, GALLERY.DEFAULT_INDUSTRY]);

  const liveGridCols =
    filteredLiveClients.length === 2 || filteredLiveClients.length === 4
      ? 'grid-cols-1 md:grid-cols-2'
      : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';

  return (
    <div className="w-full flex flex-col gap-8">
      
      {/* INDUSTRY FILTER BAR */}
      {industries.length > 2 && (
        <div
          className={`w-full border-y py-3 ${
            isLight ? 'border-zinc-900/10' : 'border-white/10'
          }`}
        >
          <div className="flex items-center justify-start gap-2 overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {industries.map((industry) => {
              const isActive = activeIndustry === industry;
              const label = industry === ALL_KEY ? GALLERY.ALL_LABEL : industry;

              return (
                <button
                  key={industry}
                  type="button"
                  onClick={() => setActiveIndustry(industry)}
                  className={`shrink-0 px-4 py-2 rounded-lg text-xs font-semibold transition-all duration-200 cursor-pointer border ${
                    isLight
                      ? isActive
                        ? 'bg-zinc-950 text-white border-zinc-950'
                        : 'bg-transparent text-zinc-600 border-zinc-900/15 hover:border-zinc-950 hover:text-zinc-950'
                      : isActive
                        ? 'bg-white text-zinc-950 border-white'
                        : 'bg-transparent text-zinc-400 border-white/10 hover:border-white/30 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* LIVE CLIENT WEBSITES */}
      {filteredLiveClients.length > 0 && (
        <div className="space-y-6">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <Globe
                className={`w-4 h-4 ${isLight ? 'text-teal-700' : 'text-emerald-400'}`}
              />
              <h3
                className={`text-xs font-mono font-bold uppercase tracking-widest ${
                  isLight ? 'text-zinc-900' : 'text-white'
                }`}
              >
                {homeCopy.LIVE_SECTION_TITLE} ({filteredLiveClients.length})
              </h3>
            </div>
            <p className={`hidden sm:block text-xs ${isLight ? 'text-zinc-500' : 'text-zinc-400'}`}>
              {homeCopy.LIVE_SECTION_SUB}
            </p>
          </div>

          <div className={`grid gap-7 ${liveGridCols}`}>
            {filteredLiveClients.map((site) => (
              <ShowcaseCard key={site.id} site={site} engineUrl={engineUrl} />
            ))}
          </div>
        </div>
      )}

      {/* COLLAPSIBLE EXPERIMENTAL CONCEPT DEMOS */}
      {allConceptDemos.length > 0 && (
        <div className="pt-2">
          <button
            type="button"
            onClick={() => setShowConcepts((prev) => !prev)}
            className={`inline-flex items-center gap-2.5 px-4 py-2.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
              isLight
                ? 'border-zinc-900/15 text-zinc-700 hover:border-zinc-950 hover:text-zinc-950'
                : 'border-white/15 text-zinc-300 hover:border-white/40 hover:text-white'
            }`}
          >
            <FlaskConical
              size={14}
              className={isLight ? 'text-fuchsia-700' : 'text-fuchsia-400'}
            />
            <span>
              {showConcepts
                ? homeCopy.CONCEPT_TOGGLE_HIDE
                : `${homeCopy.CONCEPT_TOGGLE_SHOW} (${allConceptDemos.length})`}
            </span>
            <ChevronDown
              size={14}
              className={`transition-transform duration-300 ${showConcepts ? 'rotate-180' : ''}`}
            />
          </button>

          {showConcepts && (
            <div className="mt-8 space-y-5 animate-in fade-in slide-in-from-top-3 duration-300">
              <div>
                <h3
                  className={`text-xs font-mono font-bold uppercase tracking-widest mb-1 ${
                    isLight ? 'text-fuchsia-700' : 'text-fuchsia-300'
                  }`}
                >
                  {homeCopy.CONCEPT_SECTION_TITLE}
                </h3>
                <p className={`text-xs ${isLight ? 'text-zinc-600' : 'text-zinc-400'}`}>
                  {homeCopy.CONCEPT_SECTION_SUB}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {allConceptDemos.map((site) => (
                  <ShowcaseCard key={site.id} site={site} engineUrl={engineUrl} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* EMPTY FILTER STATE */}
      {filteredLiveClients.length === 0 && !showConcepts && (
        <div
          className={`text-center py-14 border-y ${
            isLight ? 'border-zinc-900/10' : 'border-white/10'
          }`}
        >
          <p className={`font-mono text-xs uppercase tracking-widest ${isLight ? 'text-zinc-500' : 'text-zinc-400'}`}>
            {GALLERY.SECTOR_EMPTY_PRE} {activeIndustry} {GALLERY.SECTOR_EMPTY_POST}
          </p>
        </div>
      )}
    </div>
  );
}