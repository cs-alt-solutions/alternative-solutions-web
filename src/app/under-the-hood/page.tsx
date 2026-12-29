/* src/app/under-the-hood/page.tsx */
import React from 'react';
import TechHero from '@/components/under-the-hood/TechHero';
import StackGrid from '@/components/under-the-hood/StackGrid';
import ArchitectureStandards from '@/components/under-the-hood/ArchitectureStandards';
import TechCloser from '@/components/under-the-hood/TechCloser';

export const metadata = {
  title: 'Under the Hood | Alternative Solutions',
  description:
    'The barebones architecture powering Alternative Solutions: Next.js, Vercel, Supabase, Stripe, and decoupled edge delivery.',
};

export default function UnderTheHoodPage() {
  return (
    <main className="relative z-20 min-h-screen w-full bg-[#07080a] text-white font-sans overflow-x-hidden">
      <TechHero />
      <StackGrid />
      <ArchitectureStandards />
      <TechCloser />
    </main>
  );
}