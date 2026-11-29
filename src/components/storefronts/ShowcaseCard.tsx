/* eslint-disable @next/next/no-img-element */
/* src/components/storefronts/ShowcaseCard.tsx */
'use client';

import React from 'react';
import { Sparkles, BriefcaseBusiness, Store, FlaskConical, ExternalLink } from 'lucide-react';
import { STOREFRONTS } from '@/config/marketing/storefronts';
import { ShowcaseStorefront } from './PrototypeGrid';

const TAILWIND_HEX_MAP: Record<string, string> = {
  'slate-500': '#64748b',
  'red-500': '#ef4444',
  'rose-500': '#f43f5e',
  'orange-500': '#f97316',
  'amber-500': '#f59e0b',
  'yellow-400': '#facc15',
  'lime-400': '#a3e635',
  'emerald-500': '#10b981',
  'teal-500': '#14b8a6',
  'cyan-500': '#06b6d4',
  'blue-500': '#3b82f6',
  'indigo-500': '#6366f1',
  'violet-500': '#8b5cf6',
  'fuchsia-500': '#d946ef',
  'pink-500': '#ec4899',
};

const LIGHT_THEME_STYLES = new Set([
  'industrial-light',
  'neo',
  'cyberpunk-light',
  'minimal',
  'elegant',
  'organic',
  'editorial',
]);

function isLightThemeStyle(themeStyle?: string | null): boolean {
  if (!themeStyle) return false;
  const normalized = themeStyle.trim().toLowerCase();
  return LIGHT_THEME_STYLES.has(normalized) || normalized.endsWith('-light');
}

function resolveBrandHex(raw?: string | null, fallback = '#22d3ee'): string {
  if (!raw || typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  if (trimmed.startsWith('#')) return trimmed;
  return TAILWIND_HEX_MAP[trimmed] || fallback;
}

function getMastheadFinish(
  heroLayout?: string | null,
  brandColor?: string | null,
  secondaryColor?: string | null
): { isMasthead: boolean; textStyle: React.CSSProperties } {
  const [baseLayout = '', , colorKey = 'default'] = (heroLayout || '').split('--');
  const isMasthead = baseLayout === 'masthead' || baseLayout === 'masthead-wash';
  if (!isMasthead) return { isMasthead: false, textStyle: {} };

  const primaryHex = resolveBrandHex(brandColor, '#f5c518');
  const secondaryHex = resolveBrandHex(secondaryColor, primaryHex);

  const gradientStyle = (gradient: string): React.CSSProperties => ({
    backgroundImage: gradient,
    WebkitBackgroundClip: 'text',
    backgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    color: 'transparent',
    filter: 'drop-shadow(0 4px 16px rgba(0,0,0,0.6))',
  });

  if (colorKey === 'gold') {
    return {
      isMasthead: true,
      textStyle: gradientStyle('linear-gradient(180deg, #FFF4B8 0%, #F5C518 46%, #B47809 100%)'),
    };
  }
  if (colorKey === 'duotone') {
    return {
      isMasthead: true,
      textStyle: gradientStyle(`linear-gradient(180deg, ${primaryHex} 0%, ${secondaryHex} 100%)`),
    };
  }
  if (colorKey.startsWith('hex-')) {
    const parts = colorKey.slice(4).split('-').filter((h) => /^[0-9a-fA-F]{3,6}$/.test(h));
    if (parts.length >= 2) {
      return {
        isMasthead: true,
        textStyle: gradientStyle(`linear-gradient(180deg, #${parts[0]} 0%, #${parts[1]} 100%)`),
      };
    }
    if (parts.length === 1) {
      return { isMasthead: true, textStyle: { color: `#${parts[0]}` } };
    }
  }
  if (colorKey === 'primary') {
    return { isMasthead: true, textStyle: { color: primaryHex } };
  }

  return { isMasthead: true, textStyle: { color: primaryHex } };
}

interface ShowcaseCardProps {
  site: ShowcaseStorefront;
  engineUrl: string;
}

export default function ShowcaseCard({ site, engineUrl }: ShowcaseCardProps) {
  const { GALLERY } = STOREFRONTS;

  const isConcept = Boolean(site.is_template);
  const isLightTheme = isLightThemeStyle(site.theme_style);
  const brandLogo = typeof site.brand_logo === 'string' ? site.brand_logo.trim() : '';
  const heroImage = typeof site.hero_image === 'string' ? site.hero_image.trim() : '';
  const businessName = (site.business_name || 'Storefront').trim();
  const hasLogo = brandLogo !== '';
  const hasHero = heroImage !== '';
  const initial = businessName.charAt(0).toUpperCase();

  const pulseColor = resolveBrandHex(site.brand_color, isConcept ? '#d946ef' : '#10b981');
  const masthead = getMastheadFinish(site.hero_layout, site.brand_color, site.secondary_brand_color);
  const useMastheadMark = !hasLogo && masthead.isMasthead;

  const industryLabel = (site.industry_tag || GALLERY.DEFAULT_INDUSTRY).trim();
  const industryLower = industryLabel.toLowerCase();
  const isCulinary = industryLower === 'culinary';
  const isStoryDriven = isCulinary || industryLower === 'e-commerce' || industryLower === 'general';

  const rawServices = Array.isArray(site.capabilities) ? site.capabilities : [];
  const servicesToShow = rawServices.slice(0, 3);

  const storyText =
    (typeof site.about_bio === 'string' && site.about_bio.trim()) ||
    (typeof site.about_text === 'string' && site.about_text.trim()) ||
    site.tagline ||
    GALLERY.FALLBACK_TAGLINE;

  const targetUrl = site.custom_domain
    ? `https://${site.custom_domain}`
    : `${engineUrl}/${site.slug}`;

  const displayUrl = site.custom_domain
    ? site.custom_domain
    : `${engineUrl.replace(/^https?:\/\//, '')}/${site.slug}`;

  const ctaLabel = isConcept
    ? GALLERY.CARD_CTA_CONCEPT
    : isCulinary
      ? GALLERY.CARD_CTA_CULINARY
      : GALLERY.CARD_CTA_CLIENT;

  return (
    <div className="group relative h-88 w-full rounded-2xl perspective-[1000px]">
      <div className="relative w-full h-full transition-transform duration-700 transform-3d group-hover:transform-[rotateY(180deg)]">
        
        {/* ==================== FRONT FACE ==================== */}
        <a
          href={targetUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`absolute inset-0 w-full h-full rounded-2xl overflow-hidden bg-[#0a0a0c] backface-hidden cursor-pointer shadow-lg border ${
            isConcept
              ? 'border-dashed border-fuchsia-500/35'
              : 'border-emerald-500/30 shadow-emerald-500/5'
          }`}
        >
          {/* Top Accent Strip */}
          <div
            className="absolute top-0 inset-x-0 h-0.5 z-30"
            style={{ backgroundColor: isConcept ? '#d946ef' : pulseColor }}
          />

          {/* Status Pill */}
          {isConcept ? (
            <div className="absolute top-4 right-4 z-30 flex items-center gap-1.5 bg-fuchsia-950/85 backdrop-blur-md px-3 py-1.5 rounded-full border border-fuchsia-400/40 shadow-md">
              <FlaskConical className="w-3 h-3 text-fuchsia-300" />
              <span className="text-[10px] font-mono font-bold tracking-widest text-fuchsia-200 uppercase">
                {GALLERY.BADGE_CONCEPT}
              </span>
            </div>
          ) : (
            <div className="absolute top-4 right-4 z-30 flex items-center gap-2 bg-emerald-950/85 backdrop-blur-md px-3 py-1.5 rounded-full border border-emerald-400/40 shadow-md">
              <span
                className="w-2 h-2 rounded-full animate-pulse"
                style={{ backgroundColor: '#34d399', boxShadow: '0 0 10px #34d399' }}
              />
              <span className="text-[10px] font-mono font-bold tracking-widest text-emerald-200 uppercase">
                {GALLERY.BADGE_CLIENT}
              </span>
            </div>
          )}

          {/* Background Layer: Dimmed Hero Image */}
          <div className="absolute inset-0 z-0 bg-zinc-950">
            {hasHero && (
              <img
                src={heroImage}
                alt=""
                className={`w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110 ${
                  useMastheadMark ? 'opacity-20' : 'opacity-30'
                }`}
              />
            )}
            <div className="absolute inset-0 bg-linear-to-t from-[#050505] via-[#050505]/80 to-transparent" />
          </div>

          {/* Foreground Layer: Logo -> Masthead Wordmark -> Initial */}
          <div className="absolute inset-0 flex flex-col items-center justify-center px-6 pb-16 z-10">
            {hasLogo ? (
              isLightTheme ? (
                /* Soft feathered warm-ivory spotlight so dark-ink logos read crisply on dark cards */
                <div className="relative flex items-center justify-center w-68 h-48">
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        'radial-gradient(ellipse 50% 50% at 50% 50%, rgba(247, 244, 238, 0.96) 0%, rgba(247, 244, 238, 0.90) 60%, rgba(247, 244, 238, 0.40) 78%, rgba(247, 244, 238, 0) 100%)',
                    }}
                  />
                  <img
                    src={brandLogo}
                    alt={businessName}
                    className="relative z-10 max-w-[68%] max-h-[72%] object-contain transition-transform duration-700 group-hover:scale-110"
                  />
                </div>
              ) : (
                <img
                  src={brandLogo}
                  alt={businessName}
                  className="max-w-[55%] max-h-[55%] object-contain filter drop-shadow-[0_0_30px_rgba(0,0,0,0.85)] transition-transform duration-700 group-hover:scale-110"
                />
              )
            ) : useMastheadMark ? (
              <div className="w-full flex flex-col items-center text-center transition-transform duration-700 group-hover:scale-105">
                <span
                  style={masthead.textStyle}
                  className="block w-full font-serif uppercase tracking-[0.14em] text-3xl sm:text-4xl font-semibold leading-tight text-balance select-none py-1"
                >
                  {businessName}
                </span>
                <div className="w-24 flex items-center justify-center gap-2 mt-3 opacity-75">
                  <span className="h-px flex-1" style={{ backgroundColor: pulseColor }} />
                  <span className="w-1 h-1 rotate-45" style={{ backgroundColor: pulseColor }} />
                  <span className="h-px flex-1" style={{ backgroundColor: pulseColor }} />
                </div>
              </div>
            ) : (
              <div className="text-8xl font-black text-white/15 transition-colors duration-500 group-hover:text-white/25 select-none">
                {initial}
              </div>
            )}
          </div>

          {/* Bottom Details */}
          <div className="absolute inset-x-0 bottom-0 p-5 pt-16 z-20 flex flex-col justify-end text-left">
            {!useMastheadMark && (
              <h3 className="text-lg font-bold text-white mb-0.5 drop-shadow-md leading-tight line-clamp-2">
                {businessName}
              </h3>
            )}
            <p className="text-xs text-zinc-300 line-clamp-2 drop-shadow-md mt-0.5">
              {site.tagline || GALLERY.FALLBACK_TAGLINE}
            </p>
            <div className="mt-2.5 flex items-center gap-2">
              <span className="inline-block px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-zinc-300 bg-black/60 backdrop-blur-md rounded border border-zinc-700/60">
                {industryLabel}
              </span>
            </div>
          </div>
        </a>

        {/* ==================== BACK FACE (BUSINESS CARD) ==================== */}
        <div
          className={`absolute inset-0 w-full h-full rounded-2xl bg-[#0c0d10] p-7 flex flex-col justify-between backface-hidden transform-[rotateY(180deg)] shadow-xl text-left border ${
            isConcept
              ? 'border-dashed border-fuchsia-500/40 shadow-fuchsia-500/5'
              : 'border-emerald-500/35 shadow-cyan-500/5'
          }`}
        >
          {/* Card Back Header */}
          <div className="flex items-center gap-3">
            <div
              className={`w-12 h-12 shrink-0 flex items-center justify-center rounded-full border overflow-hidden ${
                hasLogo && isLightTheme
                  ? 'border-white/30 bg-[#F7F4EE]'
                  : 'border-zinc-700 bg-zinc-900'
              }`}
              style={{ boxShadow: `0 0 16px ${pulseColor}28` }}
            >
              {hasLogo ? (
                <img src={brandLogo} alt={businessName} className="w-full h-full object-contain p-1.5" />
              ) : useMastheadMark ? (
                <span
                  style={masthead.textStyle}
                  className="font-serif text-2xl font-semibold leading-none select-none px-1 py-0.5"
                >
                  {initial}
                </span>
              ) : isConcept ? (
                <FlaskConical className="w-5 h-5 text-fuchsia-400" />
              ) : (
                <BriefcaseBusiness className="w-5 h-5" style={{ color: pulseColor }} />
              )}
            </div>

            <div className="flex-1 min-w-0">
              <h3 className="text-base font-bold text-white leading-tight line-clamp-1">
                {businessName}
              </h3>
              <p className="text-[10px] font-mono text-zinc-500 lowercase leading-tight mt-1 truncate">
                {displayUrl}
              </p>
            </div>
          </div>

          {/* Card Back Body */}
          <div className="flex-1 pt-5 pb-3 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {isStoryDriven ? (
              <div>
                <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2.5 flex items-center gap-2">
                  <Store className="w-3.5 h-3.5 shrink-0" style={{ color: pulseColor }} />
                  {GALLERY.BACK_STORY_LABEL}
                </p>
                <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed line-clamp-5">
                  {storyText}
                </p>
              </div>
            ) : (
              <div>
                <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2.5 flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" style={{ color: pulseColor }} />
                  {GALLERY.BACK_SERVICES_LABEL}
                </p>
                <div className="space-y-2.5">
                  {servicesToShow.length > 0 ? (
                    servicesToShow.map((service, index) => (
                      <div key={index} className="flex gap-2.5">
                        <div
                          className="w-1.5 h-1.5 shrink-0 mt-1.5 rounded-full"
                          style={{ backgroundColor: pulseColor }}
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-zinc-100 leading-tight">
                            {service.title || 'Service'}
                          </p>
                          {service.description && (
                            <p className="text-xs text-zinc-400 leading-snug mt-0.5 line-clamp-2">
                              {service.description}
                            </p>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-zinc-500 italic">{GALLERY.BACK_EMPTY_SERVICES}</p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Card Back Footer CTA */}
          <div className="border-t border-zinc-800/80 pt-4 shrink-0">
            <a
              href={targetUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`w-full py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition flex items-center justify-center gap-2 ${
                isConcept
                  ? 'bg-fuchsia-500/15 border border-fuchsia-400/50 text-fuchsia-200 hover:bg-fuchsia-500 hover:text-black'
                  : 'bg-white text-black hover:bg-zinc-200'
              }`}
            >
              <span>{ctaLabel}</span>
              <ExternalLink size={13} />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}