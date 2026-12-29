/* src/app/storefronts/page.tsx */
import React from 'react';
import LivePrototypes from '@/components/storefronts/LivePrototypes';

export const revalidate = 0;

export const metadata = {
  title: 'Client Sites | Alternative Solutions',
  description:
    'Meet the real small businesses running on the Alternative Solutions engine—featured by permission so you can go support them.',
};

export default function StorefrontsPage() {
  return (
    <main className="relative z-20 min-h-screen w-full bg-[#0d1017] text-white pt-16 font-sans overflow-x-hidden">
      <LivePrototypes />
    </main>
  );
}