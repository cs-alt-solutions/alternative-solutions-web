/* src/components/MobileMenu.tsx */
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { WEBSITE_COPY, ROUTES } from '@/utils/glossary';
import { Menu, X, User } from 'lucide-react';

export default function MobileMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  const toggleMenu = () => setIsOpen(!isOpen);
  const closeMenu = () => setIsOpen(false);

  const isClientSitesActive = pathname === ROUTES.PUBLIC.STOREFRONTS.ROOT;
  const isAboutActive = pathname === ROUTES.PUBLIC.FOUNDER;
  const isApplyActive = pathname === ROUTES.PUBLIC.STOREFRONTS.APPLY;

  return (
    <div className="flex md:hidden items-center gap-4 shrink-0 relative z-50">
      
      {/* Quick Portal Link */}
      <Link
        href={ROUTES.PUBLIC.LOGIN}
        onClick={closeMenu}
        className="text-[10px] font-bold text-slate-400 hover:text-white transition-colors flex items-center gap-1 uppercase tracking-widest shrink-0"
      >
        <User size={12} /> <span className="hidden sm:inline">{WEBSITE_COPY.NAV.PORTAL}</span>
      </Link>

      {/* Hamburger Toggle Button */}
      <button
        type="button"
        onClick={toggleMenu}
        className="text-slate-300 hover:text-white transition-colors p-2 -mr-2 shrink-0 cursor-pointer"
        aria-label="Toggle menu"
      >
        {isOpen ? <X size={28} /> : <Menu size={28} />}
      </button>

      {/* Slide-Down Dropdown */}
      <div
        className={`fixed top-20 left-0 w-full bg-black/95 backdrop-blur-2xl border-b border-white/10 transition-all duration-300 overflow-hidden ${
          isOpen ? 'max-h-96 py-8 opacity-100' : 'max-h-0 py-0 opacity-0 pointer-events-none'
        }`}
      >
        <div className="flex flex-col items-center gap-6 px-6">
          <Link
            href={ROUTES.PUBLIC.STOREFRONTS.APPLY}
            onClick={closeMenu}
            className={`px-6 py-3 rounded-full border text-base font-black transition-all uppercase tracking-widest w-full text-center ${
              isApplyActive
                ? 'border-cyan-400 bg-cyan-400 text-zinc-950 shadow-[0_0_20px_rgba(34,211,238,0.4)]'
                : 'border-cyan-400/50 bg-cyan-500/15 text-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.15)]'
            }`}
          >
            {WEBSITE_COPY.NAV.START}
          </Link>

          <Link
            href={ROUTES.PUBLIC.STOREFRONTS.ROOT}
            onClick={closeMenu}
            className={`text-base font-black transition-all uppercase tracking-widest w-full text-center ${
              isClientSitesActive ? 'text-cyan-400' : 'text-slate-200 hover:text-cyan-400'
            }`}
          >
            {WEBSITE_COPY.NAV.LIVE_WORK}
          </Link>

          <Link
            href={ROUTES.PUBLIC.FOUNDER}
            onClick={closeMenu}
            className={`text-base font-black transition-all uppercase tracking-widest w-full text-center ${
              isAboutActive ? 'text-fuchsia-400' : 'text-slate-200 hover:text-fuchsia-400'
            }`}
          >
            {WEBSITE_COPY.NAV.ABOUT}
          </Link>

          <div className="w-12 h-px bg-white/10 my-1" />

          <Link
            href={ROUTES.PUBLIC.LOGIN}
            onClick={closeMenu}
            className="flex items-center justify-center gap-2 text-xs font-bold text-slate-400 hover:text-white transition-all uppercase tracking-widest w-full"
          >
            <User size={14} /> {WEBSITE_COPY.NAV.WORKSPACE}
          </Link>
        </div>
      </div>
    </div>
  );
}