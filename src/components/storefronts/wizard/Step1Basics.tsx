/* src/components/storefronts/wizard/Step1Basics.tsx */
'use client';

import React from 'react';
import { ArrowRight, User, Mail, Building2 } from 'lucide-react';
import { useWizard } from './core/WizardContext';
import { WIZARD_COPY } from '@/config/wizard';

export default function Step1Basics() {
  const { formData, updateForm, nextStep } = useWizard();
  const copy = WIZARD_COPY.STEP_1;

  // Strict Validation: Core 3 inputs
  const isStepValid =
    formData.name?.trim() !== '' &&
    formData.email?.trim() !== '' &&
    formData.businessName?.trim() !== '';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isStepValid) nextStep();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pt-2 flex flex-col max-w-2xl mx-auto"
    >
      {/* HEADER */}
      <div className="space-y-2.5 text-center">
        <h3 className="text-3xl sm:text-4xl tracking-tight leading-tight">
          <span className="font-light text-zinc-200">
            {copy.HEADER?.TITLE_MAIN || "Let's Build"}
          </span>
          <span className="font-bold text-cyan-400">
            {copy.HEADER?.TITLE_PUNCT || '.'}
          </span>
        </h3>
        <p className="text-sm sm:text-base text-zinc-400 max-w-lg mx-auto font-normal leading-relaxed">
          {copy.HEADER?.SUBTITLE ||
            "First things first—I just need a few basic details to see where you're at, and then I'll take it from there."}
        </p>
      </div>

      {/* CORE 3 FIELDS */}
      <div className="space-y-5 w-full">
        {/* ROW 1: NAME & EMAIL */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-2 text-left">
            <label
              htmlFor="wizard-name"
              className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold text-cyan-400 uppercase tracking-wider pl-0.5"
            >
              <User className="w-3.5 h-3.5" />
              {copy.LABELS?.NAME || 'Name'}
            </label>
            <input
              id="wizard-name"
              type="text"
              required
              autoComplete="name"
              value={formData.name || ''}
              onChange={(e) => updateForm({ name: e.target.value })}
              className="w-full bg-[#0d1017] border border-white/12 rounded-xl px-4 py-3.5 text-base text-white placeholder:text-zinc-600 focus:border-cyan-400/60 focus:bg-[#10141e] outline-none transition-all"
              placeholder={copy.PLACEHOLDERS?.NAME || 'John Doe'}
            />
          </div>

          <div className="space-y-2 text-left">
            <label
              htmlFor="wizard-email"
              className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold text-cyan-400 uppercase tracking-wider pl-0.5"
            >
              <Mail className="w-3.5 h-3.5" />
              {copy.LABELS?.EMAIL || 'Email Address'}
            </label>
            <input
              id="wizard-email"
              type="email"
              required
              autoComplete="email"
              value={formData.email || ''}
              onChange={(e) => updateForm({ email: e.target.value })}
              className="w-full bg-[#0d1017] border border-white/12 rounded-xl px-4 py-3.5 text-base text-white placeholder:text-zinc-600 focus:border-cyan-400/60 focus:bg-[#10141e] outline-none transition-all"
              placeholder={copy.PLACEHOLDERS?.EMAIL || 'john@example.com'}
            />
          </div>
        </div>

        {/* ROW 2: BUSINESS NAME */}
        <div className="space-y-2 text-left">
          <label
            htmlFor="wizard-business"
            className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold text-cyan-400 uppercase tracking-wider pl-0.5"
          >
            <Building2 className="w-3.5 h-3.5" />
            {copy.LABELS?.BUSINESS || 'Business Name'}
          </label>
          <input
            id="wizard-business"
            type="text"
            required
            autoComplete="organization"
            value={formData.businessName || ''}
            onChange={(e) => updateForm({ businessName: e.target.value })}
            className="w-full bg-[#0d1017] border border-white/12 rounded-xl px-4 py-3.5 text-base text-white placeholder:text-zinc-600 focus:border-cyan-400/60 focus:bg-[#10141e] outline-none transition-all"
            placeholder={copy.PLACEHOLDERS?.BUSINESS || 'e.g. Acme Corp'}
          />
        </div>
      </div>

      {/* FOOTER ACTIONS */}
      <div className="pt-6 border-t border-white/10 flex justify-end shrink-0">
        <button
          type="submit"
          disabled={!isStepValid}
          className="group inline-flex items-center justify-center w-full sm:w-auto gap-2.5 px-8 py-3.5 rounded-xl text-sm font-bold bg-linear-to-r from-cyan-400 via-teal-300 to-emerald-300 text-zinc-950 shadow-[0_0_24px_rgba(34,211,238,0.25)] hover:shadow-[0_0_34px_rgba(34,211,238,0.45)] transition-all duration-300 disabled:bg-none disabled:bg-white/5 disabled:border disabled:border-white/10 disabled:text-zinc-600 disabled:shadow-none disabled:cursor-not-allowed cursor-pointer"
        >
          {copy.ACTIONS?.NEXT || 'Continue'}
          <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>
    </form>
  );
}
