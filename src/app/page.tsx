/* src/app/page.tsx */
import React from 'react';
import HomeHero, { HeroSpotlightSlide } from '@/components/home/HomeHero';
import { fetchPublicShowcaseBuilds } from '@/components/storefronts/LivePrototypes';
import PortalShowcase from '@/components/home/PortalShowcase';
import StorefrontOffer from '@/components/home/StorefrontOffer';
import FounderTeaser from '@/components/home/FounderTeaser';
import { WEBSITE_COPY } from '@/utils/glossary';

export const revalidate = 0;

export default async function HomePage() {
  const visibleBuilds = await fetchPublicShowcaseBuilds();
  const { HERO, WATERMARK_WINDOW } = WEBSITE_COPY.PUBLIC_SITE.HOME;

  // Temporary image resolver: borrows existing Supabase hero_image URLs by industry
  // (Zero extra files in /public — swap this block for a Supabase CMS query when Admin site controls go live)
  const usedImageUrls = new Set<string>();
  const availableHeroImages = visibleBuilds
    .map((site) => ({
      tag: (site.industry_tag || '').toLowerCase(),
      url: typeof site.hero_image === 'string' ? site.hero_image.trim() : '',
    }))
    .filter((item) => item.url !== '');

  const heroSlides: HeroSpotlightSlide[] = HERO.SPOTLIGHTS.map((spotlight) => {
    let resolvedUrl = spotlight.imageUrl.trim();

    if (!resolvedUrl) {
      const matched = availableHeroImages.find(
        (img) =>
          !usedImageUrls.has(img.url) &&
          spotlight.matchKeywords.some((kw) => img.tag.includes(kw))
      );
      const fallback = availableHeroImages.find((img) => !usedImageUrls.has(img.url));
      resolvedUrl = matched?.url || fallback?.url || '';
    }

    if (resolvedUrl) usedImageUrls.add(resolvedUrl);

    return {
      id: spotlight.id,
      industry: spotlight.industry,
      title: spotlight.title,
      description: spotlight.description,
      imageUrl: resolvedUrl,
      href: HERO.PREVIEW_LINK,
    };
  });

  return (
    <main className="flex flex-col w-full min-h-screen overflow-x-hidden font-sans bg-transparent text-white relative">
      <HomeHero slides={heroSlides} />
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