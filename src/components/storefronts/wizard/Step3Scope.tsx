/* src/components/storefronts/wizard/Step3Scope.tsx */
'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Shield,
  Wallet,
  Wrench,
  Zap,
  AlertTriangle,
} from 'lucide-react';
import { WIZARD_COPY } from '@/config/wizard';
import { useWizard } from './core/WizardContext';
import { submitStorefrontApplication } from '@/app/actions/storefront_applications';

const PILLAR_ICONS = [
  { Icon: Wrench, color: 'text-amber-400' },
  { Icon: Wallet, color: 'text-emerald-400' },
  { Icon: Zap, color: 'text-cyan-400' },
];

export default function Step3Scope() {
  const router = useRouter();
  const { formData, updateForm, prevStep } = useWizard();
  const copy = WIZARD_COPY.STEP_3;
  const successCopy = WIZARD_COPY.SUCCESS;

  const [isPledged, setIsPledged] = useState(Boolean(formData.isPledged));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async () => {
    setErrorMessage(null);
    setIsSubmitting(true);

    updateForm({
      targetPlan: 'standard',
      priorityQueue: false,
      isPledged: true,
    });

    try {
      const payload = new FormData();
      payload.append('name', formData.name || '');
      payload.append('email', formData.email || '');
      payload.append('projectName', formData.businessName || '');
      payload.append('socials', JSON.stringify(formData.socialHandles || {}));
      payload.append('selectedPlan', 'standard');
      payload.append('priorityQueue', 'false');

      const result = await submitStorefrontApplication(payload);

      if (result.success) {
        setIsSubmitted(true);
        setTimeout(() => router.push('/'), 4500);
      } else {
        throw new Error(result.error || copy.ALERTS?.ERROR);
      }
    } catch (error: unknown) {
      console.error('Submission Failed:', error);
      const msg =
        error instanceof Error
          ? error.message
          : copy.ALERTS?.ERROR || 'Submission failed. Please try again.';
      setErrorMessage(msg);
      setIsSubmitting(false);
    }
  };

  // IN-CARD SUCCESS STATE (replaces raw browser alert)
  if (isSubmitted) {
    return (
      <div className="max-w-xl mx-auto py-8 text-center space-y-6 animate-in fade-in zoom-in-95 duration-500">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-500/15 border border-emerald-400/40 flex items-center justify-center text-emerald-400 shadow-[0_0_30px_rgba(52,211,153,0.22)]">
          <CheckCircle2 size={32} strokeWidth={2.2} />
        </div>

        <div className="space-y-2.5">
          <h3 className="text-3xl sm:text-4xl tracking-tight leading-tight">
            <span className="font-light text-zinc-200">{successCopy.TITLE_START}</span>
            <span className="font-bold text-transparent bg-clip-text bg-linear-to-r from-cyan-400 to-emerald-300">
              {successCopy.TITLE_HIGHLIGHT}
            </span>
          </h3>
          <p className="text-sm sm:text-base text-zinc-300 leading-relaxed max-w-md mx-auto">
            {successCopy.DESCRIPTION}
          </p>
        </div>

        <div className="pt-2 flex flex-col items-center gap-3">
          <Link
            href="/"
            className="group inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-xl text-sm font-bold bg-linear-to-r from-cyan-400 via-teal-300 to-emerald-300 text-zinc-950 shadow-[0_0_24px_rgba(34,211,238,0.25)] hover:shadow-[0_0_34px_rgba(34,211,238,0.45)] transition-all"
          >
            {successCopy.BUTTON}
            <ArrowRight size={15} className="group-hover:translate-x-0.5 transition-transform" />
          </Link>
          <p className="text-xs font-mono text-zinc-500">{successCopy.REDIRECT}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto animate-in fade-in duration-500 flex flex-col space-y-7 pt-2">
      
      {/* HEADER */}
      <div className="space-y-2.5 text-center">
        <h3 className="text-3xl sm:text-4xl tracking-tight leading-tight">
          <span className="font-light text-zinc-200">{copy.TITLE_MAIN}</span>
          <span className="font-bold text-cyan-400">{copy.TITLE_HIGHLIGHT}</span>
        </h3>
        <p className="text-sm sm:text-base text-zinc-400 max-w-xl mx-auto font-normal leading-relaxed">
          {copy.SUBTITLE_START}
          <span className="text-white font-semibold">{copy.SUBTITLE_HIGHLIGHT}</span>
          {copy.SUBTITLE_END}
        </p>
      </div>

      {/* LIVE CAPACITY BANNER */}
      <div className="w-full rounded-2xl bg-amber-500/8 border border-amber-400/30 p-5 flex items-start gap-4 relative overflow-hidden">
        <div className="p-2.5 bg-amber-500/15 rounded-xl shrink-0 border border-amber-400/30">
          <AlertTriangle className="text-amber-400 w-5 h-5 animate-pulse" />
        </div>
        <div className="text-left">
          <h4 className="text-xs font-mono font-semibold text-amber-400 uppercase tracking-wider mb-1">
            {copy.CAPACITY_BANNER?.STATUS || 'Live engine status: at capacity'}
          </h4>
          <p className="text-xs sm:text-sm text-amber-100/80 leading-relaxed">
            {copy.CAPACITY_BANNER?.BODY}
          </p>
        </div>
      </div>

      {/* RULES OF ENGAGEMENT */}
      <div className="w-full space-y-3">
        <p className="text-xs font-mono font-semibold text-cyan-400 uppercase tracking-widest pl-1">
          {copy.PILLARS_TITLE}
        </p>

        <div className="flex flex-col gap-3">
          {(copy.PILLARS || []).map((pillar, idx) => {
            const { Icon, color } = PILLAR_ICONS[idx] || PILLAR_ICONS[0];
            return (
              <div
                key={pillar.title}
                className="bg-[#0d1017] p-4 sm:p-5 rounded-2xl border border-white/10 flex items-start gap-3.5"
              >
                <div className="p-2.5 bg-[#07080a] rounded-xl border border-white/10 shrink-0 mt-0.5">
                  <Icon size={17} className={color} />
                </div>
                <div className="text-left">
                  <h4 className="text-sm font-semibold text-white tracking-tight mb-1">
                    {pillar.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                    {pillar.body}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ACCESSIBLE PLEDGE CHECKBOX */}
      <button
        type="button"
        role="checkbox"
        aria-checked={isPledged}
        onClick={() => setIsPledged(!isPledged)}
        className={`w-full text-left p-5 rounded-2xl border-2 cursor-pointer transition-all duration-300 group ${
          isPledged
            ? 'bg-emerald-950/25 border-emerald-400/80 shadow-[0_0_24px_rgba(16,185,129,0.14)]'
            : 'bg-[#0d1017] border-white/15 hover:border-white/30'
        }`}
      >
        <div className="flex items-center gap-4">
          <span
            className={`shrink-0 w-7 h-7 rounded-full border-2 flex items-center justify-center transition-colors duration-200 ${
              isPledged
                ? 'bg-emerald-400 border-emerald-400 text-zinc-950'
                : 'border-zinc-600 text-transparent group-hover:border-zinc-400'
            }`}
          >
            <CheckCircle2 size={16} className={isPledged ? 'opacity-100' : 'opacity-0'} strokeWidth={3} />
          </span>
          <span
            className={`text-sm sm:text-base font-semibold leading-snug transition-colors ${
              isPledged ? 'text-emerald-300' : 'text-zinc-300 group-hover:text-white'
            }`}
          >
            {copy.PLEDGE.CHECKBOX_LABEL}
          </span>
        </div>
      </button>

      {/* INLINE ERROR BANNER (if submission fails) */}
      {errorMessage && (
        <div className="rounded-xl bg-rose-500/10 border border-rose-400/35 px-4 py-3 text-xs sm:text-sm text-rose-300 text-left">
          {errorMessage}
        </div>
      )}

      {/* FOOTER ACTIONS */}
      <div className="w-full flex items-center justify-between gap-4 pt-6 border-t border-white/10 shrink-0">
        <button
          type="button"
          onClick={prevStep}
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 px-3 py-2 text-xs font-mono font-semibold uppercase tracking-wider text-zinc-400 hover:text-white cursor-pointer transition-colors disabled:opacity-50"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          {copy.ACTIONS.BACK}
        </button>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={!isPledged || isSubmitting}
          className={`inline-flex items-center justify-center gap-2.5 px-7 sm:px-9 py-3.5 rounded-xl text-sm font-bold transition-all duration-300 ${
            isPledged && !isSubmitting
              ? 'text-zinc-950 bg-linear-to-r from-emerald-400 via-teal-300 to-cyan-400 shadow-[0_0_24px_rgba(52,211,153,0.3)] hover:shadow-[0_0_36px_rgba(52,211,153,0.5)] cursor-pointer'
              : 'bg-white/5 border border-white/10 text-zinc-600 cursor-not-allowed'
          }`}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              {copy.ACTIONS.SUBMIT_LOADING}
            </>
          ) : (
            <>
              <Shield className="w-4 h-4" />
              {copy.ACTIONS.SUBMIT}
            </>
          )}
        </button>
      </div>
    </div>
  );
}
