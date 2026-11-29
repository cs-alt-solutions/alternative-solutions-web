/* src/app/page.tsx */
import React from 'react';
import HomeHero from '@/components/home/HomeHero';
import StorefrontOffer from '@/components/home/StorefrontOffer';
import LivePrototypes from '@/components/storefronts/LivePrototypes';

export default function HomePage() {
  return (
    <main className="flex flex-col items-center w-full min-h-screen overflow-x-hidden font-sans bg-bg-app text-white relative pb-24">
      
      {/* VIBRANT CYAN/TEAL GLOW */}
      <div className="absolute top-[40%] left-1/2 -translate-x-1/2 w-200 h-200 bg-cyan-500/10 rounded-full blur-[150px] pointer-events-none" />

      {/* 1. Core Vision & Tech Stack */}
      <div className="w-full relative z-20">
        <HomeHero />
      </div>

      {/* 2. Barter-the-Build Offer & 3. Industry Showcase */}
      <div className="relative z-20 max-w-7xl mx-auto px-6 w-full mt-12">
        <StorefrontOffer />
        <section className="animate-in fade-in duration-1000 delay-300">
          <LivePrototypes />
        </section>
      </div>

    </main>
  );
}