/* src/components/portal/billing-plans/DomainConcierge.tsx */
'use client';

import React, { useState, useRef, useEffect } from 'react';
import { addCustomDomainToVercel, removeCustomDomainFromVercel } from '@/app/actions/domains';
import { ROUTES } from '@/config/routes';
import type { ConciergeStep, DiagnosticState } from './domain-concierge/types';
import DomainStepInitial from './domain-concierge/DomainStepInitial';
import DomainStepDiagnostic from './domain-concierge/DomainStepDiagnostic';
import DomainStepBuy from './domain-concierge/DomainStepBuy';
import DomainStepBind from './domain-concierge/DomainStepBind';
import DomainStepConfig from './domain-concierge/DomainStepConfig';

export default function DomainConcierge({
  clientId,
  store,
  onUpdate,
}: {
  clientId: string;
  store: any;
  onUpdate: (store: any) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState<ConciergeStep>(store?.custom_domain ? 'config' : 'initial');
  const [diagnostic, setDiagnostic] = useState<DiagnosticState>(null);
  const [oldBuilder, setOldBuilder] = useState('');
  const [customDomain, setCustomDomain] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (step !== 'initial' && containerRef.current) {
      setTimeout(() => {
        containerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 50);
    }
  }, [step]);

  const handleDiagnosticSelect = (state: DiagnosticState) => {
    setDiagnostic(state);
    setStep(state === 'social' ? 'buy' : 'bind');
  };

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = customDomain
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, '')
      .replace(/\/.*$/, '');

    if (!cleaned) return;
    setIsConnecting(true);
    setError(null);

    const result = await addCustomDomainToVercel(clientId, cleaned);

    if (result.success) {
      const boundDomain = typeof result.data === 'string' ? result.data : cleaned;
      onUpdate({ ...store, custom_domain: boundDomain });
      setStep('config');
    } else {
      setError(result.error || 'Failed to bind domain. Please try again.');
    }
    setIsConnecting(false);
  };

  const handleRemove = async () => {
    if (!store?.custom_domain) return;
    if (
      !window.confirm(
        `Disconnect ${store.custom_domain}? Visitors will fall back to your storefronts.alternativesolutions.io link.`
      )
    ) {
      return;
    }

    setIsRemoving(true);
    const result = await removeCustomDomainFromVercel(clientId, store.custom_domain);
    if (result.success) {
      onUpdate({ ...store, custom_domain: null });
      setStep('initial');
      setDiagnostic(null);
      setOldBuilder('');
      setCustomDomain('');
    } else {
      alert(result.error || 'Failed to disconnect domain.');
    }
    setIsRemoving(false);
  };

  const supportDomainUrl = `${ROUTES.PORTAL.SUPPORT(clientId)}?topic=${encodeURIComponent(
    'Custom Domain'
  )}`;

  return (
    <div
      ref={containerRef}
      className="relative flex flex-col rounded-3xl p-6 bg-zinc-950 border border-cyan-500/30 shadow-[0_0_20px_rgba(6,182,212,0.05)] overflow-hidden transition-all"
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-full blur-[60px] pointer-events-none" />

      <div className="relative z-10">
        {step === 'initial' && (
          <DomainStepInitial
            onOwnsDomain={() => setStep('diagnostic')}
            onNeedsDomain={() => setStep('buy')}
          />
        )}

        {step === 'diagnostic' && (
          <DomainStepDiagnostic
            onSelect={handleDiagnosticSelect}
            onReset={() => setStep('initial')}
          />
        )}

        {step === 'buy' && (
          <DomainStepBuy
            diagnostic={diagnostic}
            onContinue={() => {
              setDiagnostic(null);
              setStep('bind');
            }}
            onReset={() => setStep('initial')}
          />
        )}

        {step === 'bind' && (
          <DomainStepBind
            diagnostic={diagnostic}
            oldBuilder={oldBuilder}
            customDomain={customDomain}
            isConnecting={isConnecting}
            error={error}
            onOldBuilderChange={setOldBuilder}
            onDomainChange={setCustomDomain}
            onSubmit={handleConnect}
            onReset={() => setStep('initial')}
          />
        )}

        {step === 'config' && store?.custom_domain && (
          <DomainStepConfig
            domain={store.custom_domain}
            diagnostic={diagnostic}
            isRemoving={isRemoving}
            supportDomainUrl={supportDomainUrl}
            onRemove={handleRemove}
          />
        )}
      </div>
    </div>
  );
}