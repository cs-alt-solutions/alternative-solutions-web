/* src/components/storefronts/wizard/core/WizardProgress.tsx */
'use client';

import React from 'react';
import { useWizard } from './WizardContext';
import { Check } from 'lucide-react';
import { WIZARD_COPY } from '@/config/wizard';

export default function WizardProgress() {
  const { currentStep, totalSteps, setStep } = useWizard();

  const steps = WIZARD_COPY.PROGRESS_BAR;
  const progressPercentage = ((currentStep - 1) / (totalSteps - 1)) * 100;

  return (
    <div className="w-full pb-7 relative px-3 sm:px-8">
      <div className="relative flex justify-between w-full">
        
        {/* Inner Track Wrapper — inset half the node width to prevent overshooting */}
        <div className="absolute top-4 md:top-5 left-4 right-4 md:left-5 md:right-5 -translate-y-1/2 z-0">
          <div className="w-full h-0.5 bg-white/10 rounded-full" />
          <div
            className="absolute top-0 left-0 h-0.5 bg-linear-to-r from-cyan-400 via-teal-300 to-emerald-400 rounded-full transition-all duration-700 ease-out shadow-[0_0_12px_rgba(34,211,238,0.45)]"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>

        {/* Step Nodes */}
        {steps.map((step) => {
          const isCompleted = step.num < currentStep;
          const isActive = step.num === currentStep;

          return (
            <button
              key={step.num}
              type="button"
              disabled={!isCompleted}
              onClick={() => isCompleted && setStep(step.num)}
              className={`flex flex-col items-center relative z-10 ${
                isCompleted ? 'cursor-pointer group' : 'cursor-default'
              }`}
            >
              <div
                className={`w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center text-xs md:text-sm font-mono font-bold transition-all duration-500 ${
                  isActive
                    ? 'bg-[#090b10] border-2 border-cyan-400 text-cyan-400 shadow-[0_0_18px_rgba(34,211,238,0.35)] scale-105'
                    : isCompleted
                      ? 'bg-cyan-400 border-2 border-cyan-400 text-zinc-950 group-hover:scale-105'
                      : 'bg-[#090b10] border-2 border-white/15 text-zinc-500'
                }`}
              >
                {isCompleted ? <Check className="w-4 h-4 md:w-5 md:h-5" strokeWidth={3} /> : step.num}
              </div>

              <span
                className={`absolute top-10 md:top-12 text-[10px] md:text-[11px] font-mono uppercase tracking-wider whitespace-nowrap transition-colors duration-300 ${
                  isActive
                    ? 'text-cyan-400 font-semibold'
                    : isCompleted
                      ? 'text-zinc-300 group-hover:text-white'
                      : 'text-zinc-600'
                }`}
              >
                {step.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
