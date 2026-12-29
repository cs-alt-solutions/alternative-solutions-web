/* src/app/founder/page.tsx */
import React from 'react';
import FounderHero from '@/components/founder/FounderHero';
import FounderStory from '@/components/founder/FounderStory';
import FounderBoundary from '@/components/founder/FounderBoundary';
import FounderCloser from '@/components/founder/FounderCloser';

export const metadata = {
  title: 'About | Alternative Solutions',
  description:
    'Meet Courtney—the human behind Alternative Solutions. Built slowly and independently around real-world sense and human behavior.',
};

export default function FounderPage() {
  return (
    <main className="relative z-20 min-h-screen w-full bg-[#07080a] text-white font-sans overflow-x-hidden">
      <FounderHero />
      <FounderStory />
      <FounderBoundary />
      <FounderCloser />
    </main>
  );
}