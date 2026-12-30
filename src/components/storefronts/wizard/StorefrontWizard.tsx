/* src/components/storefronts/wizard/StorefrontWizard.tsx */
'use client';

import React, { useEffect, useRef } from 'react';
import { WizardProvider, useWizard } from './core/WizardContext';
import WizardProgress from './core/WizardProgress';

import Step1Basics from './Step1Basics';
import Step2Network from './Step2Network';
import Step3Scope from './Step3Scope';

function WizardController() {
  const { currentStep } = useWizard();
  const containerRef = useRef<HTMLDivElement>(null);
  const hasMounted = useRef(false);

  // Smoothly re-align the wizard card when advancing/returning steps on mobile
  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true;
      return;
    }
    containerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [currentStep]);

  return (
    <div ref={containerRef} className="w-full max-w-5xl mx-auto scroll-mt-28">
      <WizardProgress />
      <div className="mt-8">
        {currentStep === 1 && <Step1Basics />}
        {currentStep === 2 && <Step2Network />}
        {currentStep === 3 && <Step3Scope />}
      </div>
    </div>
  );
}

export default function StorefrontWizard() {
  return (
    <WizardProvider>
      <WizardController />
    </WizardProvider>
  );
}
