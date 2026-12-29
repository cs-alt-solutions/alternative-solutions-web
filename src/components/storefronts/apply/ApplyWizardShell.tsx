/* src/components/storefronts/apply/ApplyWizardShell.tsx */
import React from 'react';
import StorefrontWizard from '@/components/storefronts/wizard/StorefrontWizard';
import { APPLY_PAGE } from '@/config/marketing/apply';

export default function ApplyWizardShell() {
  return (
    <section id="apply-form" className="py-16 md:py-24 px-4 sm:px-6 scroll-mt-24 bg-[#07080a]">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8 text-center">
          <p className="text-xs font-mono font-semibold uppercase tracking-widest text-cyan-400 mb-2">
            {APPLY_PAGE.FORM_HEADER.EYEBROW}
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white mb-2">
            {APPLY_PAGE.FORM_HEADER.TITLE}
          </h2>
          <p className="text-sm text-zinc-400">
            {APPLY_PAGE.FORM_HEADER.SUBHEAD}
          </p>
        </div>

        {/* Pure opaque container guarantees zero watermark bleed-through */}
        <div className="w-full bg-black border border-white/12 p-6 sm:p-10 md:p-12 rounded-3xl shadow-[0_24px_80px_rgba(0,0,0,0.85)]">
          <StorefrontWizard />
        </div>
      </div>
    </section>
  );
}