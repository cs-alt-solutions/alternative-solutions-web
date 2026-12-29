/* eslint-disable @next/next/no-img-element */
/* src/components/core/GlobalWatermark.tsx */
'use client';

import React from 'react';
import { usePathname } from 'next/navigation';

export default function GlobalWatermark() {
  const pathname = usePathname();

  // Hide in command environments
  if (
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/login') ||
    pathname.startsWith('/sandbox') ||
    pathname.startsWith('/portal')
  ) {
    return null;
  }

  return (
    <div className="fixed inset-0 pointer-events-none select-none touch-none z-0 flex items-center justify-center overflow-hidden">
      <div className="relative w-[76vw] max-w-170 aspect-square opacity-[0.09]">
        <img
          src="/logo.png"
          alt=""
          className="w-full h-full object-contain"
        />
      </div>
    </div>
  );
}