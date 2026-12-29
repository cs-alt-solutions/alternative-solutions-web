/* src/app/storefronts/page.tsx */
import React from 'react';
import LivePrototypes from '@/components/storefronts/LivePrototypes';

export const revalidate = 0;

export const metadata = {
  title: 'Client Sites | Alternative Solutions',
  description:
    'Browse real small business websites running live on the Alternative Solutions barebones engine.',
};

export default function StorefrontsPage() {
  return (
    <main className="relative z-20 min-h-screen w-full bg-[#0d1017] text-white pt-16 font-sans overflow-x-hidden">
      <LivePrototypes />
    </main>
  );
}