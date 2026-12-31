/* src/app/page.tsx */
import React from 'react';
import HomeHero, {
  HeroSpotlightSlide,
  OpenIndustryChip,
} from '@/components/home/HomeHero';
import PortalShowcase from '@/components/home/PortalShowcase';
import StorefrontOffer from '@/components/home/StorefrontOffer';
import FounderTeaser from '@/components/home/FounderTeaser';
import { WEBSITE_COPY } from '@/utils/glossary';
import { ROUTES } from '@/config/routes';
import { createClient } from '@/utils/supabase/server';
import type { IndustryRecord } from '@/app/actions/industries';

export const revalidate = 0;

export default async function HomePage() {
  const { HERO, WATERMARK_WINDOW } = WEBSITE_COPY.PUBLIC_SITE.HOME;
  const supabase = await createClient();

  const [{ data: industryRows }, { data: storefrontRows }] = await Promise.all([
    supabase
      .from('industries')
      .select('*')
      .eq('is_system_fallback', false)
      .order('sort_order', { ascending: true })
      .order('label', { ascending: true }),
    supabase
      .from('storefronts')
      .select('industry_tag, status, is_template'),
  ]);

  // Count strictly LIVE, non-template client builds per industry (zero client image borrowing)
  const liveCountByIndustry = new Map<string, number>();
  for (const site of storefrontRows || []) {
    if (site.is_template) continue;
    const status = (site.status || '').toUpperCase();
    if (status === 'ACTIVE' || status === 'LIVE') {
      const tag = site.industry_tag || 'General';
      liveCountByIndustry.set(tag, (liveCountByIndustry.get(tag) || 0) + 1);
    }
  }

  const allIndustries = (industryRows || []) as IndustryRecord[];

  const builtIndustries = allIndustries.filter(
    (ind) => (liveCountByIndustry.get(ind.id) || 0) > 0
  );
  const openIndustriesAll = allIndustries.filter(
    (ind) => (liveCountByIndustry.get(ind.id) || 0) === 0
  );
  const wantedIndustries = openIndustriesAll.filter((ind) => ind.is_wanted);

  const builtSlides: HeroSpotlightSlide[] = builtIndustries.map((ind) => ({
    id: ind.id,
    industry: ind.label,
    title: ind.hero_headline || ind.description || 'Custom-built storefront architecture.',
    description: ind.hero_description || '',
    imageUrl: ind.image_url || null,
    imagePosition: ind.image_position || 'center',
    href: HERO.PREVIEW_LINK,
    status: 'built',
    liveCount: liveCountByIndustry.get(ind.id) || 1,
    ctaLabel: HERO.PREVIEW_CTA,
  }));

  const wantedSlides: HeroSpotlightSlide[] = wantedIndustries.map((ind) => ({
    id: ind.id,
    industry: ind.label,
    title: ind.hero_headline || `Be the first ${ind.label} build on the grid.`,
    description:
      ind.hero_description ||
      'Help me build out this industry—barter the build and launch fast.',
    imageUrl: ind.image_url || null,
    imagePosition: ind.image_position || 'center',
    href: ROUTES.PUBLIC.START,
    status: 'wanted',
    liveCount: 0,
    ctaLabel: 'Be the first',
  }));

  const heroSlides: HeroSpotlightSlide[] = [...builtSlides, ...wantedSlides];

  const openIndustryChips: OpenIndustryChip[] = openIndustriesAll.map((ind) => ({
    id: ind.id,
    label: ind.label,
    href: ROUTES.PUBLIC.START,
  }));

  return (
    <main className="flex flex-col w-full min-h-screen overflow-x-hidden font-sans bg-transparent text-white relative">
      <HomeHero slides={heroSlides} openIndustries={openIndustryChips} />
      <PortalShowcase />

      <div className="relative z-10 w-full h-44 md:h-52 bg-[#07080a]/55 flex items-center justify-center px-6">
        <p className="text-[11px] font-mono uppercase tracking-[0.28em] text-zinc-400 text-center">
          {WATERMARK_WINDOW.LABEL}
        </p>
      </div>

      <StorefrontOffer />
      <FounderTeaser />
    </main>
  );
}