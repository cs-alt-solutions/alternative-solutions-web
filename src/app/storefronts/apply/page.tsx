/* src/app/storefronts/apply/page.tsx */
import React from 'react';
import ApplyHero from '@/components/storefronts/apply/ApplyHero';
import ApplySteps from '@/components/storefronts/apply/ApplySteps';
import ApplyWizardShell from '@/components/storefronts/apply/ApplyWizardShell';

export const metadata = {
  title: 'Start Your Build | Alternative Solutions',
  description:
    'Apply for a custom barebones website for $5/mo. Zero contracts, $0 due today, built by one real human.',
};

export default function StorefrontApplicationPage() {
  return (
    <main className="relative z-20 min-h-screen w-full bg-[#07080a] text-white font-sans overflow-x-hidden">
      <ApplyHero />
      <ApplySteps />
      <ApplyWizardShell />
    </main>
  );
}