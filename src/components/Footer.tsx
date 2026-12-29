/* src/components/Footer.tsx */
'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { WEBSITE_COPY, ROUTES } from '@/utils/glossary';

export default function Footer() {
  const pathname = usePathname();

  // ARCHITECTURE RULE: Hide public footer in command environments
  if (
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/login') ||
    pathname.startsWith('/sandbox') ||
    pathname.startsWith('/portal')
  ) {
    return null;
  }

  const { LEGAL_ENTITY, TAGLINE, LINKS } = WEBSITE_COPY.GLOBAL_FOOTER;

  return (
    <footer className="relative z-20 w-full pt-14 pb-10 px-6 border-t border-white/10 bg-bg-app text-center flex flex-col items-center">
      
      {/* Primary Public Utility Row */}
      <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs font-bold tracking-widest uppercase text-zinc-300 mb-7">
        <Link href={ROUTES.PUBLIC.START} className="hover:text-cyan-400 transition-colors duration-200">
          {LINKS.START}
        </Link>
        <Link href={ROUTES.PUBLIC.ABOUT} className="hover:text-fuchsia-400 transition-colors duration-200">
          {LINKS.ABOUT}
        </Link>
        <Link href={ROUTES.PUBLIC.UNDER_THE_HOOD} className="text-cyan-400 hover:text-cyan-300 transition-colors duration-200">
          {LINKS.UNDER_THE_HOOD}
        </Link>
        <Link href={ROUTES.PUBLIC.LOGIN} className="hover:text-white transition-colors duration-200">
          {LINKS.PORTAL}
        </Link>
      </div>

      {/* Legal Navigation Row */}
      <div className="flex flex-wrap items-center justify-center gap-6 text-[10px] font-bold tracking-widest uppercase text-white/40 mb-5">
        <Link href="/legal/terms" className="hover:text-cyan-400 transition-colors duration-200">
          {LINKS.TERMS}
        </Link>
        <Link href="/legal/privacy" className="hover:text-cyan-400 transition-colors duration-200">
          {LINKS.PRIVACY}
        </Link>
        <Link href="/legal/disclaimer" className="hover:text-cyan-400 transition-colors duration-200">
          {LINKS.DISCLAIMER}
        </Link>
      </div>

      <p className="text-[10px] text-white/40 font-mono uppercase tracking-widest">
        © {new Date().getFullYear()} {LEGAL_ENTITY} {TAGLINE}
      </p>
    </footer>
  );
}