/* src/components/dashboard/storefronts/editor/grid/InfrastructurePanel.tsx */
'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Globe,
  Server,
  Code,
  Eye,
  ExternalLink,
  Loader2,
  RefreshCw,
  Unlink,
  Check,
  Copy,
  ChevronDown,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { EDITOR_WORKSPACE_COPY } from '@/config/dashboard/editor';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';
import {
  addCustomDomainToVercel,
  verifyCustomDomainOnVercel,
  removeCustomDomainFromVercel,
} from '@/app/actions/domains';

export default function InfrastructurePanel({
  formData,
  setFormData,
}: {
  formData: any;
  setFormData: any;
}) {
  const copy = EDITOR_WORKSPACE_COPY.GRID_TAB.INFRASTRUCTURE;

  const [domainStatus, setDomainStatus] = useState<{
    checkedDomain: string;
    attached: boolean;
    verified: boolean;
    misconfigured: boolean;
    verification?: any[];
    recommendedIPv4?: string;
    recommendedCNAME?: string;
  } | null>(null);
  const [isBinding, setIsBinding] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  const [showDns, setShowDns] = useState(false);
  const [copiedRecord, setCopiedRecord] = useState<string | null>(null);
  const [domainError, setDomainError] = useState<string | null>(null);

  const lastAutoCheckedRef = useRef<string>('');

  const cleanDomain = (formData.custom_domain || '')
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/\/.*$/, '')
    .toLowerCase();

  const targetUrl = cleanDomain
    ? `https://${cleanDomain}`
    : formData.slug
      ? `https://storefronts.alternativesolutions.io/${formData.slug}`
      : '';

  const checkDomainStatus = useCallback(
    async (domainToCheck: string) => {
      if (!formData?.id || !domainToCheck) {
        setDomainStatus(null);
        return;
      }
      setIsVerifying(true);
      setDomainError(null);
      try {
        const res = await verifyCustomDomainOnVercel(formData.id, domainToCheck);
        if (res.success) {
          setDomainStatus({
            checkedDomain: domainToCheck,
            attached: Boolean(res.attached),
            verified: Boolean(res.verified),
            misconfigured: Boolean(res.misconfigured),
            verification: res.verification || [],
            recommendedIPv4: res.recommendedIPv4,
            recommendedCNAME: res.recommendedCNAME,
          });
        } else if (res.error) {
          setDomainError(res.error);
        }
      } finally {
        setIsVerifying(false);
      }
    },
    [formData?.id]
  );

  useEffect(() => {
    const key = `${formData?.id || ''}:${cleanDomain}`;
    if (!formData?.id || !cleanDomain) {
      setDomainStatus(null);
      return;
    }
    if (lastAutoCheckedRef.current !== key && !domainStatus) {
      lastAutoCheckedRef.current = key;
      checkDomainStatus(cleanDomain);
    }
  }, [formData?.id, cleanDomain, domainStatus, checkDomainStatus]);

  const isBound = Boolean(domainStatus?.attached && domainStatus.checkedDomain === cleanDomain);
  const isVerified = Boolean(isBound && domainStatus?.verified);

  const handleBindDomain = async () => {
    if (!formData?.id || !cleanDomain) return;
    setIsBinding(true);
    setDomainError(null);
    try {
      const res = await addCustomDomainToVercel(formData.id, cleanDomain);
      if (res.success && res.data) {
        setFormData({ ...formData, custom_domain: res.data });
        lastAutoCheckedRef.current = `${formData.id}:${res.data}`;
        await checkDomainStatus(res.data);
        if (!res.verified) setShowDns(true);
      } else {
        setDomainError(res.error || 'Failed to bind domain to Vercel.');
      }
    } finally {
      setIsBinding(false);
    }
  };

  const handleDisconnectDomain = async () => {
    if (!formData?.id || !cleanDomain) return;
    const ok = window.confirm(`Disconnect ${cleanDomain} from Vercel and clear it from this storefront?`);
    if (!ok) return;

    setIsRemoving(true);
    setDomainError(null);
    try {
      const res = await removeCustomDomainFromVercel(formData.id, cleanDomain);
      if (res.success) {
        setFormData({ ...formData, custom_domain: '' });
        setDomainStatus(null);
        lastAutoCheckedRef.current = '';
        setShowDns(false);
      } else {
        setDomainError(res.error || 'Failed to disconnect domain.');
      }
    } finally {
      setIsRemoving(false);
    }
  };

  const copyDnsValue = async (key: string, value: string) => {
    await navigator.clipboard.writeText(value);
    setCopiedRecord(key);
    setTimeout(() => setCopiedRecord(null), 1600);
  };

  const dnsRecords = [
    { key: 'a-record', type: 'A', host: '@', value: domainStatus?.recommendedIPv4 || '76.76.21.21' },
    { key: 'cname-record', type: 'CNAME', host: 'www', value: domainStatus?.recommendedCNAME || 'cname.vercel-dns.com' },
    ...(domainStatus?.verification || []).map((v: any, idx: number) => ({
      key: `verify-${idx}`,
      type: v.type || 'TXT',
      host: v.domain || '@',
      value: v.value || '',
    })),
  ];

  return (
    <div className={DASHBOARD_UI.PANEL}>
      {/* HEADER */}
      <div className={`${DASHBOARD_UI.PANEL_HEADER} pb-3 border-b border-zinc-800/70`}>
        <div className="flex items-center gap-2">
          <Server size={15} className="text-zinc-300" />
          <h3 className={DASHBOARD_UI.TEXT.SECTION_TITLE}>{copy.TITLE}</h3>
        </div>

        {targetUrl && (
          <a
            href={targetUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={DASHBOARD_UI.TEXT.ACTION_LINK}
          >
            Open URL <ExternalLink size={12} />
          </a>
        )}
      </div>

      {/* HAIRLINE-DIVIDED MODULES */}
      <div className={DASHBOARD_UI.LIST}>
        {/* 1. EDGE NETWORK DOMAIN */}
        <div className="py-3.5 first:pt-0 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <label className={`${DASHBOARD_UI.TEXT.EYEBROW} flex items-center gap-2`}>
              <Globe size={13} className="text-cyan-400" /> {copy.DOMAIN_LABEL}
            </label>

            {/* LIVE VERCEL STATUS BADGE */}
            <div className="flex items-center gap-1.5">
              {isVerifying ? (
                <span className="inline-flex items-center gap-1 text-[10px] font-mono text-zinc-400 uppercase">
                  <Loader2 size={11} className="animate-spin text-cyan-400" /> Checking Vercel...
                </span>
              ) : isVerified ? (
                <span className={`${DASHBOARD_UI.CONTROL.BADGE} font-bold inline-flex items-center gap-1 bg-emerald-500/10 text-emerald-400 border-emerald-500/30`}>
                  <CheckCircle2 size={11} /> Live &amp; Verified
                </span>
              ) : isBound ? (
                <span className={`${DASHBOARD_UI.CONTROL.BADGE} font-bold inline-flex items-center gap-1 bg-amber-500/10 text-amber-400 border-amber-500/30`}>
                  <Clock size={11} /> Bound · Pending DNS
                </span>
              ) : cleanDomain && domainStatus?.checkedDomain === cleanDomain ? (
                <span className={`${DASHBOARD_UI.CONTROL.BADGE} font-bold bg-zinc-900 text-zinc-400 border-zinc-700`}>
                  Not Bound to Vercel
                </span>
              ) : null}

              {cleanDomain && !isVerifying && (
                <button
                  type="button"
                  onClick={() => checkDomainStatus(cleanDomain)}
                  className="p-1 text-zinc-400 hover:text-cyan-400 transition-colors cursor-pointer"
                  title="Re-check Vercel DNS status"
                >
                  <RefreshCw size={12} />
                </button>
              )}
            </div>
          </div>

          {isBound ? (
            <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-zinc-900/70 border border-zinc-800">
              <div className="flex items-center gap-2 min-w-0">
                <span className={`w-2 h-2 rounded-full shrink-0 ${isVerified ? 'bg-emerald-400' : 'bg-amber-400 animate-pulse'}`} />
                <span className="text-sm font-mono font-semibold text-white truncate">
                  {cleanDomain}
                </span>
              </div>

              <button
                type="button"
                onClick={handleDisconnectDomain}
                disabled={isRemoving}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-zinc-950/80 hover:bg-rose-500/15 border border-zinc-800 hover:border-rose-500/40 text-[10px] font-black uppercase tracking-widest text-zinc-400 hover:text-rose-400 transition-colors cursor-pointer shrink-0 disabled:opacity-50"
                title="Disconnect domain from Vercel"
              >
                {isRemoving ? <Loader2 size={12} className="animate-spin" /> : <Unlink size={12} />}
                Disconnect
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <div className="relative flex-1 min-w-0">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-zinc-500 text-xs font-mono pointer-events-none">
                  {copy.DOMAIN_PREFIX}
                </span>
                <input
                  type="text"
                  value={formData.custom_domain || ''}
                  onChange={(e) => setFormData({ ...formData, custom_domain: e.target.value })}
                  placeholder={copy.DOMAIN_PLACEHOLDER}
                  className={`${DASHBOARD_UI.CONTROL.INPUT} pl-16 text-cyan-400`}
                />
              </div>

              <button
                type="button"
                onClick={handleBindDomain}
                disabled={isBinding || !cleanDomain}
                className={`${DASHBOARD_UI.CONTROL.BTN_PRIMARY} shrink-0 px-3.5`}
                title="Attach domain to Vercel and save to Supabase"
              >
                {isBinding ? <Loader2 size={13} className="animate-spin" /> : 'Bind'}
              </button>
            </div>
          )}

          {domainError && <p className="text-xs text-rose-400 font-mono">{domainError}</p>}

          {/* COLLAPSIBLE NAMECHEAP DNS RECORDS (Live from Vercel) */}
          {cleanDomain && !isVerified && (
            <div>
              <button
                type="button"
                onClick={() => setShowDns((prev) => !prev)}
                className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-zinc-400 hover:text-cyan-400 transition-colors cursor-pointer"
              >
                <ChevronDown
                  size={12}
                  className={`transition-transform ${showDns ? 'rotate-180' : ''}`}
                />
                {showDns ? 'Hide DNS Records' : 'View Namecheap DNS Records'}
              </button>

              {showDns && (
                <div className="mt-2.5 pt-2.5 border-t border-zinc-800/60 divide-y divide-zinc-800/50">
                  {dnsRecords.map((rec) => (
                    <div key={rec.key} className="py-2 flex items-center justify-between gap-2 text-xs font-mono">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-cyan-400 text-[10px] font-bold shrink-0">
                          {rec.type}
                        </span>
                        <span className="text-zinc-400 shrink-0">{rec.host}</span>
                        <span className="text-zinc-200 truncate">{rec.value}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyDnsValue(rec.key, rec.value)}
                        className="text-zinc-400 hover:text-white transition-colors cursor-pointer shrink-0 p-1"
                        title={`Copy ${rec.value}`}
                      >
                        {copiedRecord === rec.key ? (
                          <Check size={13} className="text-emerald-400" />
                        ) : (
                          <Copy size={13} />
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* 2. TEMPLATE ENGINE TOGGLE */}
        <div className="py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Code
              size={16}
              className={formData.is_template ? 'text-fuchsia-400 shrink-0' : 'text-zinc-500 shrink-0'}
            />
            <div className="min-w-0">
              <span className={`${DASHBOARD_UI.TEXT.BODY} block truncate`}>{copy.TEMPLATE_TITLE}</span>
              <span className={`${DASHBOARD_UI.TEXT.META} text-zinc-500 block truncate`}>
                {copy.TEMPLATE_SUBTITLE}
              </span>
            </div>
          </div>

          <label className="relative inline-flex items-center cursor-pointer group shrink-0">
            <input
              type="checkbox"
              className="sr-only peer"
              checked={formData.is_template || false}
              onChange={(e) => setFormData({ ...formData, is_template: e.target.checked })}
            />
            <div className="w-10 h-5 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-zinc-300 after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-fuchsia-500/25 peer-checked:border-fuchsia-400 peer-checked:after:bg-fuchsia-400 border border-zinc-700 group-hover:border-zinc-500" />
          </label>
        </div>

        {/* 3. DIRECTORY VISIBILITY TOGGLE */}
        <div className="py-3.5 last:pb-0 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Eye
              size={16}
              className={formData.is_published ? 'text-emerald-400 shrink-0' : 'text-zinc-500 shrink-0'}
            />
            <div className="min-w-0">
              <span className={`${DASHBOARD_UI.TEXT.BODY} block truncate`}>{copy.DIRECTORY_TITLE}</span>
              <span className={`${DASHBOARD_UI.TEXT.META} text-zinc-500 block truncate`}>
                {copy.DIRECTORY_SUBTITLE}
              </span>
            </div>
          </div>

          <label className="relative inline-flex items-center cursor-pointer group shrink-0">
            <input
              type="checkbox"
              className="sr-only peer"
              checked={formData.is_published || false}
              onChange={(e) => setFormData({ ...formData, is_published: e.target.checked })}
            />
            <div className="w-10 h-5 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-zinc-300 after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500/25 peer-checked:border-emerald-400 peer-checked:after:bg-emerald-400 border border-zinc-700 group-hover:border-zinc-500" />
          </label>
        </div>
      </div>
    </div>
  );
}