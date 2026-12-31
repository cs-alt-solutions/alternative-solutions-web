/* eslint-disable @next/next/no-img-element */
/* src/components/home/HomeHero.tsx */
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { WEBSITE_COPY } from '@/utils/glossary';
import { ArrowRight } from 'lucide-react';

export interface HeroSpotlightSlide {
  id: string;
  industry: string;
  title: string;
  description: string;
  imageUrl?: string | null;
  imagePosition?: string;
  href: string;
  status?: 'built' | 'wanted';
  liveCount?: number;
  ctaLabel?: string;
}

export interface OpenIndustryChip {
  id: string;
  label: string;
  href: string;
}

interface HomeHeroProps {
  slides?: HeroSpotlightSlide[];
  openIndustries?: OpenIndustryChip[];
}

const POSITION_MAP: Record<string, string> = {
  top: 'object-top',
  center: 'object-center',
  bottom: 'object-bottom',
  left: 'object-left',
  right: 'object-right',
};

export default function HomeHero({ slides = [], openIndustries = [] }: HomeHeroProps) {
  const { HERO } = WEBSITE_COPY.PUBLIC_SITE.HOME;
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const safeIndex = slides.length > 0 ? activeIndex % slides.length : 0;
  const previewOpenChips = openIndustries.slice(0, 6);
  const remainingOpenCount = Math.max(0, openIndustries.length - previewOpenChips.length);

  useEffect(() => {
    if (slides.length <= 1 || isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length, isPaused]);

  return (
    <section className="relative z-20 w-full bg-[#07080a] pt-28 md:pt-32 lg:pt-36 pb-20 md:pb-24 overflow-hidden">
      {/* SUBTLE MULTI-COLOR CHAMELEON AMBIENT GLOW */}
      <div className="absolute -top-24 right-0 w-136 h-136 bg-linear-to-br from-cyan-500/12 via-fuchsia-500/10 to-emerald-500/8 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          
          {/* LEFT COLUMN: HOOK & ACTIONS (5 COLS) */}
          <div className="lg:col-span-5 text-left min-w-0">
            <p className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-cyan-400 tracking-wide mb-5">
              <span className="w-2 h-2 rounded-full bg-linear-to-r from-cyan-400 to-fuchsia-400 animate-pulse" />
              {HERO.TAG}
            </p>

            <h1 className="text-4xl sm:text-5xl xl:text-[3.35rem] tracking-tight leading-[1.08] mb-6">
              <span className="font-light text-zinc-200">{HERO.TITLE_1}</span>{' '}
              <span className="font-extrabold text-transparent bg-clip-text bg-linear-to-r from-cyan-400 via-fuchsia-400 to-emerald-300 animate-text-gradient">
                {HERO.TITLE_2}
              </span>
            </h1>

            <p className="text-base sm:text-lg text-zinc-400 font-normal leading-relaxed">
              <span className="text-zinc-100 font-medium">{HERO.SUBHEAD_LEAD}</span>{' '}
              {HERO.SUBHEAD_BODY}
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
              <Link
                href={HERO.CTA_PRIMARY_LINK}
                className="group inline-flex items-center justify-center gap-2.5 px-7 py-4 text-sm font-bold rounded-xl bg-linear-to-r from-cyan-400 via-teal-300 to-emerald-300 text-zinc-950 shadow-[0_0_28px_rgba(34,211,238,0.28)] hover:shadow-[0_0_40px_rgba(34,211,238,0.48)] hover:scale-[1.02] transition-all duration-300"
              >
                {HERO.CTA_PRIMARY}
                <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform shrink-0" />
              </Link>

              <Link
                href={HERO.CTA_SECONDARY_LINK}
                className="inline-flex items-center justify-center px-7 py-4 text-sm font-semibold rounded-xl border border-white/15 text-zinc-200 hover:border-fuchsia-400/50 hover:bg-fuchsia-500/10 hover:text-white transition-all duration-200"
              >
                {HERO.CTA_SECONDARY}
              </Link>
            </div>

            <p className="mt-4 text-xs text-zinc-500">{HERO.MICRO_COPY}</p>
          </div>

          {/* RIGHT COLUMN: LIVE INDUSTRY SHOWCASE CROSSFADER (7 COLS) */}
          <div
            className="lg:col-span-7 w-full min-w-0"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            {slides.length > 0 ? (
              <div className="relative w-full">
                {/* Soft multi-color halo */}
                <div className="absolute -inset-px rounded-3xl bg-linear-to-br from-cyan-400/40 via-fuchsia-500/30 to-emerald-400/35 blur-xs opacity-70 pointer-events-none" />

                <div className="relative w-full rounded-3xl overflow-hidden bg-zinc-950 border border-white/10 shadow-[0_30px_90px_rgba(0,0,0,0.85)] h-88 sm:h-auto sm:aspect-16/10 sm:min-h-104 lg:min-h-116">
                  {slides.map((slide, idx) => {
                    const isActive = idx === safeIndex;
                    const hasImage = Boolean(slide.imageUrl && slide.imageUrl.trim());
                    const isWanted = slide.status === 'wanted';
                    const posClass = POSITION_MAP[slide.imagePosition || 'center'] || 'object-center';

                    return (
                      <Link
                        key={slide.id}
                        href={slide.href}
                        aria-hidden={!isActive}
                        tabIndex={isActive ? 0 : -1}
                        className={`group absolute inset-0 block transition-opacity duration-1000 ease-in-out ${
                          isActive
                            ? 'opacity-100 z-10 pointer-events-auto'
                            : 'opacity-0 z-0 pointer-events-none'
                        }`}
                      >
                        {hasImage ? (
                          <img
                            src={slide.imageUrl!}
                            alt={slide.industry}
                            className={`w-full h-full object-cover ${posClass} opacity-60 transition-transform duration-1000 group-hover:scale-105`}
                          />
                        ) : (
                          <div
                            className={`w-full h-full ${
                              isWanted
                                ? 'bg-linear-to-br from-fuchsia-950/70 via-zinc-950 to-cyan-950/50'
                                : 'bg-linear-to-br from-cyan-950/70 via-zinc-950 to-emerald-950/45'
                            }`}
                          />
                        )}

                        <div className="absolute inset-0 bg-linear-to-t from-[#07080a] via-[#07080a]/65 to-[#07080a]/20" />

                        {/* TOP BAR: PLAIN STATUS TELEMETRY (NON-BUTTON) + REAL CLICKABLE CTA PILL */}
                        <div className="absolute top-5 inset-x-5 sm:inset-x-7 z-20 flex items-center justify-between gap-3">
                          <span
                            className={`inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-mono font-bold uppercase tracking-[0.22em] drop-shadow ${
                              isWanted ? 'text-fuchsia-300' : 'text-cyan-300'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                isWanted ? 'bg-fuchsia-400' : 'bg-cyan-400'
                              }`}
                            />
                            {isWanted ? 'Help Me Build This' : 'Built & Live'}
                          </span>

                          <span
                            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-black/65 backdrop-blur-md border border-white/15 text-[11px] sm:text-xs font-semibold text-white transition-colors shrink-0 ${
                              isWanted
                                ? 'group-hover:bg-fuchsia-400 group-hover:text-zinc-950 group-hover:border-fuchsia-400'
                                : 'group-hover:bg-cyan-400 group-hover:text-zinc-950 group-hover:border-cyan-400'
                            }`}
                          >
                            <span>{slide.ctaLabel || HERO.PREVIEW_CTA}</span>
                            <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
                          </span>
                        </div>

                        {/* BOTTOM EDITORIAL CAPTION: INDUSTRY NAME AS BIG HERO HEADLINE */}
                        <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 z-20">
                          <h2 className="text-2xl sm:text-4xl lg:text-[2.5rem] font-extrabold tracking-tight text-white leading-[1.08] mb-2.5">
                            {slide.industry}
                          </h2>
                          <p className="text-sm sm:text-base font-semibold text-zinc-100 leading-snug mb-1.5 max-w-xl">
                            {slide.title}
                          </p>
                          {slide.description && (
                            <p className="text-xs sm:text-sm text-zinc-300 max-w-lg leading-relaxed">
                              {slide.description}
                            </p>
                          )}
                        </div>
                      </Link>
                    );
                  })}
                </div>

                {/* CLICKABLE PROGRESS BARS */}
                {slides.length > 1 && (
                  <div className="mt-4 flex items-center justify-between gap-4 px-1">
                    <div className="flex items-center gap-2 flex-1">
                      {slides.map((slide, idx) => {
                        const isActive = idx === safeIndex;
                        return (
                          <button
                            key={slide.id}
                            type="button"
                            onClick={() => setActiveIndex(idx)}
                            aria-label={`Preview ${slide.industry}`}
                            className={`h-1.5 rounded-full transition-all duration-500 cursor-pointer ${
                              isActive
                                ? 'flex-[2.2] bg-linear-to-r from-cyan-400 via-fuchsia-400 to-emerald-400'
                                : 'flex-1 bg-white/15 hover:bg-white/35'
                            }`}
                          />
                        );
                      })}
                    </div>

                    <span className="text-[11px] font-mono text-zinc-500 shrink-0">
                      {safeIndex + 1} / {slides.length}
                    </span>
                  </div>
                )}

                {/* OPEN INDUSTRIES INVITE STRIP ("HELP ME BUILD OUT MORE") */}
                {previewOpenChips.length > 0 && (
                  <div className="mt-4 pt-3.5 border-t border-white/10 flex flex-wrap items-center gap-x-2 gap-y-2 px-1">
                    <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-zinc-500 mr-1">
                      Next up — help me build:
                    </span>
                    {previewOpenChips.map((chip) => (
                      <Link
                        key={chip.id}
                        href={chip.href}
                        className="text-[11px] text-zinc-300 hover:text-cyan-300 px-2.5 py-1 rounded-lg bg-white/5 hover:bg-cyan-500/10 border border-white/10 hover:border-cyan-400/30 transition-colors"
                      >
                        {chip.label}
                      </Link>
                    ))}
                    {remainingOpenCount > 0 && (
                      <Link
                        href={HERO.CTA_PRIMARY_LINK}
                        className="text-[11px] font-mono text-cyan-400 hover:text-cyan-300 px-1.5 py-1 transition-colors"
                      >
                        +{remainingOpenCount} more →
                      </Link>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-3xl bg-[#0d1017] border border-white/10 p-10 text-center">
                <p className="text-sm text-zinc-400 mb-4">{HERO.PREVIEW_LABEL}</p>
                <Link
                  href={HERO.CTA_PRIMARY_LINK}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-cyan-400 hover:text-cyan-300"
                >
                  {HERO.CTA_PRIMARY}
                  <ArrowRight size={15} />
                </Link>
              </div>
            )}
          </div>

        </div>
      </div>
    </section>
  );
}