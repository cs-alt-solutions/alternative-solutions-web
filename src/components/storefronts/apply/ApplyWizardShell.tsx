/* src/components/storefronts/apply/ApplyWizardShell.tsx */
import React from 'react';
import StorefrontWizard from '@/components/storefronts/wizard/StorefrontWizard';
import { APPLY_PAGE } from '@/config/marketing/apply';

export default function ApplyWizardShell() {
  return (
    <section id="apply-form" className="py-14 md:py-24 px-4 sm:px-6 scroll-mt-24 bg-[#07080a]">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8 text-center">
          <p className="text-xs font-mono font-semibold uppercase tracking-widest text-cyan-400 mb-2">
            {APPLY_PAGE.FORM_HEADER.EYEBROW}
          </p>
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white mb-2">
            {APPLY_PAGE.FORM_HEADER.TITLE}
          </h2>
          <p className="text-sm text-zinc-400">
            {APPLY_PAGE.FORM_HEADER.SUBHEAD}
          </p>
        </div>

        {/* Pure opaque container guarantees zero watermark bleed-through */}
        <div className="relative w-full bg-[#090b10] border border-white/12 rounded-3xl overflow-hidden shadow-[0_24px_80px_rgba(0,0,0,0.85)]">
          <div className="h-1 w-full bg-linear-to-r from-cyan-400 via-fuchsia-400 to-emerald-400" />
          <div className="p-5 sm:p-9 md:p-11">
            <StorefrontWizard />
          </div>
        </div>
      </div>
    </section>
  );
}
