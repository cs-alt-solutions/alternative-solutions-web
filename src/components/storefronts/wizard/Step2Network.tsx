/* src/components/storefronts/wizard/Step2Network.tsx */
'use client';

import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Instagram,
  Facebook,
  Twitter,
  Linkedin,
  Youtube,
  Link as LinkIcon,
  Hash,
  Search,
} from 'lucide-react';
import { WIZARD_COPY } from '@/config/wizard';
import { useWizard } from './core/WizardContext';

const NETWORKS = [
  { id: 'instagram', label: 'Instagram', icon: Instagram },
  { id: 'facebook', label: 'Facebook', icon: Facebook },
  { id: 'tiktok', label: 'TikTok', icon: Hash },
  { id: 'twitter', label: 'X (Twitter)', icon: Twitter },
  { id: 'linkedin', label: 'LinkedIn', icon: Linkedin },
  { id: 'youtube', label: 'YouTube', icon: Youtube },
  { id: 'other', label: 'Other Link', icon: LinkIcon },
];

export default function Step2Network() {
  const { formData, updateForm, nextStep, prevStep } = useWizard();
  const copy = WIZARD_COPY.STEP_2;

  const [internalStep, setInternalStep] = useState(1);
  const totalInternalSteps = 2;

  const activeSocials = formData.activeSocials || {};
  const socialHandles = formData.socialHandles || {};
  const selectedNetworks = NETWORKS.filter((n) => activeSocials[n.id]);
  const selectedNetworksCount = selectedNetworks.length;

  const toggleSocial = (network: string) => {
    updateForm({
      activeSocials: { ...activeSocials, [network]: !activeSocials[network] },
    });
  };

  const cleanAndSetHandle = (network: string, rawValue: string) => {
    let cleaned = rawValue;
    if (network !== 'other') {
      cleaned = rawValue
        .replace(/^https?:\/\/(www\.|m\.)?[^\/]+\//i, '')
        .replace(/^@/, '')
        .trim();
    }
    updateForm({ socialHandles: { ...socialHandles, [network]: cleaned } });
  };

  const canProceed = () => {
    if (internalStep === 1) return true;
    if (internalStep === 2) {
      return selectedNetworks.every(
        (net) => socialHandles[net.id] && socialHandles[net.id].trim() !== ''
      );
    }
    return false;
  };

  const handleNext = () => {
    if (internalStep === 1 && selectedNetworksCount === 0) {
      nextStep();
    } else if (internalStep < totalInternalSteps) {
      setInternalStep((prev) => prev + 1);
    } else {
      nextStep();
    }
  };

  const handleBack = () => {
    if (internalStep > 1) setInternalStep((prev) => prev - 1);
    else prevStep();
  };

  const nextButtonLabel =
    internalStep === 1 && selectedNetworksCount === 0
      ? 'Skip for now'
      : copy?.ACTIONS?.NEXT || 'Continue';

  return (
    <div className="max-w-2xl mx-auto animate-in fade-in duration-500 flex flex-col space-y-7 pt-2">
      
      {/* HEADER */}
      <div className="space-y-2.5 text-center">
        <h3 className="text-3xl sm:text-4xl tracking-tight leading-tight">
          <span className="font-light text-zinc-200">{copy?.TITLE_MAIN || 'Your '}</span>
          <span className="font-bold text-cyan-400">{copy?.TITLE_HIGHLIGHT || 'Network'}</span>
        </h3>
        <p className="text-sm sm:text-base text-zinc-400 max-w-lg mx-auto font-normal leading-relaxed">
          {copy?.SUBTITLE || 'Select the platforms where your brand lives.'}
        </p>
      </div>

      {/* STEP 2A: PLATFORM SELECTION */}
      {internalStep === 1 && (
        <div className="space-y-6 animate-in slide-in-from-bottom-4 fade-in duration-300">
          {/* SNOOP DISCLAIMER */}
          <div className="rounded-2xl bg-cyan-500/6 border border-cyan-400/20 p-4 sm:p-5 text-left">
            <div className="flex items-start gap-3.5">
              <div className="p-2.5 bg-cyan-500/12 border border-cyan-400/25 rounded-xl text-cyan-400 shrink-0">
                <Search size={17} />
              </div>
              <div>
                <h4 className="text-xs font-mono font-semibold text-cyan-400 uppercase tracking-wider mb-1">
                  {copy?.DISCLAIMER?.TITLE}
                </h4>
                <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                  {copy?.DISCLAIMER?.DESC}
                </p>
              </div>
            </div>
          </div>

          {/* PLATFORM GRID */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {NETWORKS.map((net) => {
              const isActive = Boolean(activeSocials[net.id]);
              const Icon = net.icon;
              return (
                <button
                  key={net.id}
                  type="button"
                  onClick={() => toggleSocial(net.id)}
                  className={`relative flex flex-col items-center justify-center gap-2.5 p-4 sm:p-5 rounded-2xl border transition-all duration-200 cursor-pointer ${
                    isActive
                      ? 'bg-cyan-500/10 border-cyan-400/60 text-cyan-300 shadow-[0_0_20px_rgba(34,211,238,0.14)]'
                      : 'bg-[#0d1017] border-white/10 text-zinc-400 hover:border-white/25 hover:text-zinc-200'
                  }`}
                >
                  {isActive && (
                    <span className="absolute top-2.5 right-2.5 w-4 h-4 rounded-full bg-cyan-400 text-zinc-950 flex items-center justify-center">
                      <Check size={11} strokeWidth={3} />
                    </span>
                  )}
                  <Icon className={`w-6 h-6 transition-colors ${isActive ? 'text-cyan-400' : 'text-zinc-400'}`} />
                  <span className="text-xs font-semibold tracking-tight">{net.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* STEP 2B: PROFILE LINKS / USERNAMES */}
      {internalStep === 2 && (
        <div className="animate-in slide-in-from-bottom-4 fade-in duration-300 w-full max-w-lg mx-auto space-y-5">
          {/* MOBILE CHEAT CODE */}
          <div className="p-4 bg-[#0d1017] border border-white/10 rounded-xl text-left">
            <p className="text-xs text-zinc-300 leading-relaxed">
              {copy?.MOBILE_HINT}
            </p>
          </div>

          <div className="space-y-4">
            {selectedNetworks.map((net, idx) => {
              const Icon = net.icon;
              return (
                <div key={net.id} className="space-y-1.5 text-left">
                  <label
                    htmlFor={`social-${net.id}`}
                    className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold text-cyan-400 uppercase tracking-wider pl-0.5"
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {net.label}
                  </label>
                  <input
                    id={`social-${net.id}`}
                    type={net.id === 'other' ? 'url' : 'text'}
                    value={socialHandles[net.id] || ''}
                    onChange={(e) => cleanAndSetHandle(net.id, e.target.value)}
                    className="w-full bg-[#0d1017] border border-white/12 rounded-xl px-4 py-3.5 text-base text-white placeholder:text-zinc-600 focus:border-cyan-400/60 focus:bg-[#10141e] outline-none transition-all"
                    placeholder={
                      net.id === 'other'
                        ? copy?.PLACEHOLDERS?.OTHER || 'https://yourwebsite.com'
                        : copy?.PLACEHOLDERS?.SOCIAL || '@username or profile link'
                    }
                    autoFocus={idx === 0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && canProceed()) {
                        e.preventDefault();
                        handleNext();
                      }
                    }}
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* FOOTER ACTIONS */}
      <div className="w-full flex items-center justify-between gap-4 pt-6 border-t border-white/10 shrink-0">
        <button
          type="button"
          onClick={handleBack}
          className="inline-flex items-center gap-2 px-3 py-2 text-xs font-mono font-semibold uppercase tracking-wider text-zinc-400 hover:text-white cursor-pointer transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          {copy?.ACTIONS?.BACK || 'Back'}
        </button>

        <button
          type="button"
          onClick={handleNext}
          disabled={!canProceed()}
          className="group inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-xl text-sm font-bold bg-linear-to-r from-cyan-400 via-teal-300 to-emerald-300 text-zinc-950 shadow-[0_0_24px_rgba(34,211,238,0.25)] hover:shadow-[0_0_34px_rgba(34,211,238,0.45)] transition-all duration-300 disabled:bg-none disabled:bg-white/5 disabled:border disabled:border-white/10 disabled:text-zinc-600 disabled:shadow-none disabled:cursor-not-allowed cursor-pointer"
        >
          <span>{nextButtonLabel}</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>
    </div>
  );
}
