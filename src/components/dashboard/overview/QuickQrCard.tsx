/* src/components/dashboard/overview/QuickQrCard.tsx */
'use client';

import React, { useState, useEffect } from 'react';
import {
  QrCode,
  Download,
  Loader2,
  ChevronDown,
  Filter,
  ExternalLink,
  Copy,
  Check,
  Tag,
} from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { supabase } from '@/utils/supabase';
import { OVERVIEW_COPY, classifyStorefront } from '@/config/dashboard/overview';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';
import { appendSourceTag, TRACKING_CHANNEL_OPTIONS } from '@/utils/trafficSource';

const HQ_BASE_URL = 'https://alternativesolutions.io';
const STOREFRONT_BASE_URL = 'https://storefronts.alternativesolutions.io';

const resolveToHex = (colorVal: string) => {
  if (!colorVal) return '#06b6d4';
  if (colorVal.startsWith('#')) return colorVal;

  const map: Record<string, string> = {
    cyan: '#06b6d4', 'cyan-400': '#22d3ee', 'cyan-500': '#06b6d4',
    fuchsia: '#d946ef', 'fuchsia-400': '#e879f9', 'fuchsia-500': '#d946ef',
    emerald: '#10b981', 'emerald-400': '#34d399', 'emerald-500': '#10b981',
    amber: '#f59e0b', 'amber-400': '#fbbf24', 'amber-500': '#f59e0b',
    rose: '#f43f5e', 'rose-400': '#fb7185', 'rose-500': '#f43f5e',
    indigo: '#6366f1', 'indigo-400': '#818cf8', 'indigo-500': '#6366f1',
    zinc: '#71717a', 'zinc-400': '#a1a1aa', 'zinc-500': '#71717a',
  };

  return map[colorVal.toLowerCase()] || map[`${colorVal.toLowerCase()}-500`] || '#06b6d4';
};

interface TargetSite {
  name: string;
  url: string;
  color: string;
  bucket: 'HQ' | 'LIVE' | 'BUILD';
}

export default function QuickQrCard() {
  const [storeUrl, setStoreUrl] = useState(HQ_BASE_URL);
  const [sourceTag, setSourceTag] = useState('qr');
  const [brandColor, setBrandColor] = useState('cyan-500');
  const [isDownloading, setIsDownloading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [allSites, setAllSites] = useState<TargetSite[]>([]);
  const [includeBuilds, setIncludeBuilds] = useState(false);
  const [isLoadingUrls, setIsLoadingUrls] = useState(true);

  const copy = OVERVIEW_COPY.QR;
  const primaryHex = resolveToHex(brandColor);

  const clickableUrl = storeUrl.trim()
    ? /^https?:\/\//i.test(storeUrl.trim())
      ? storeUrl.trim()
      : `https://${storeUrl.trim()}`
    : '';

  // Tagged URL used for both QR encoding and Copy URL
  const trackedUrl = clickableUrl ? appendSourceTag(clickableUrl, sourceTag) : '';

  useEffect(() => {
    const fetchStorefrontUrls = async () => {
      setIsLoadingUrls(true);
      try {
        const { data, error } = await supabase
          .from('storefronts')
          .select('business_name, slug, custom_domain, status, brand_color, is_template')
          .order('business_name', { ascending: true });

        if (!error && data) {
          const parsed: TargetSite[] = [];

          data.forEach((store) => {
            const bucket = classifyStorefront(store);
            if (bucket !== 'LIVE' && bucket !== 'HOLDING' && bucket !== 'WORKSHOP') return;

            const targetUrl = store.custom_domain
              ? `https://${store.custom_domain}`
              : `${STOREFRONT_BASE_URL}/${store.slug}`;

            parsed.push({
              name: store.business_name || store.slug || 'Unnamed Store',
              url: targetUrl,
              color: store.brand_color || 'cyan-500',
              bucket: bucket === 'LIVE' ? 'LIVE' : 'BUILD',
            });
          });

          setAllSites([
            { name: copy.HQ_OPTION, url: HQ_BASE_URL, color: 'cyan-500', bucket: 'HQ' },
            ...parsed,
          ]);
        }
      } catch (err) {
        console.error('Failed to fetch storefront URLs for QR Generator', err);
      } finally {
        setIsLoadingUrls(false);
      }
    };
    fetchStorefrontUrls();
  }, [copy.HQ_OPTION]);

  const liveSites = allSites.filter((s) => s.bucket === 'LIVE');
  const buildSites = allSites.filter((s) => s.bucket === 'BUILD');
  const visibleSites = includeBuilds
    ? allSites
    : allSites.filter((s) => s.bucket === 'HQ' || s.bucket === 'LIVE');

  const handleUrlSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedUrl = e.target.value;
    setStoreUrl(selectedUrl);

    const selectedClient = allSites.find((u) => u.url === selectedUrl);
    if (selectedClient?.color) {
      setBrandColor(selectedClient.color);
    }
  };

  const handleCopyLink = async () => {
    if (!trackedUrl) return;
    try {
      await navigator.clipboard.writeText(trackedUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch (err) {
      console.error('Failed to copy URL', err);
    }
  };

  const handleDownloadQR = async () => {
    setIsDownloading(true);
    const qrCanvas = document.getElementById('quick-qr-canvas') as HTMLCanvasElement;

    if (qrCanvas) {
      const finalCanvas = document.createElement('canvas');
      const ctx = finalCanvas.getContext('2d');
      if (!ctx) return;

      const padding = 40;
      const qrSize = qrCanvas.width;

      finalCanvas.width = qrSize + padding * 2;
      finalCanvas.height = qrSize + padding * 2;

      ctx.clearRect(0, 0, finalCanvas.width, finalCanvas.height);
      ctx.drawImage(qrCanvas, padding, padding);

      const pngUrl = finalCanvas.toDataURL('image/png').replace('image/png', 'image/octet-stream');
      const downloadLink = document.createElement('a');
      downloadLink.href = pngUrl;

      const selectedMatch = allSites.find((u) => u.url === storeUrl);
      const filenamePrefix = selectedMatch
        ? selectedMatch.name.replace(/[^a-zA-Z0-9]/g, '_')
        : 'Alt_Solutions';
      const tagSuffix = sourceTag ? `_${sourceTag}` : '';
      downloadLink.download = `${filenamePrefix}${tagSuffix}_QR.png`;

      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
    }

    setTimeout(() => setIsDownloading(false), 1000);
  };

  return (
    <div className={`${DASHBOARD_UI.PANEL} flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-5`}>

      {/* LEFT: HEADER + CONTROLS + ACTIONS */}
      <div className="flex-1 min-w-0 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <QrCode size={15} className="text-cyan-400 shrink-0" />
            <h3 className={DASHBOARD_UI.TEXT.SECTION_TITLE}>{copy.TITLE}</h3>
          </div>

          <button
            type="button"
            onClick={() => setIncludeBuilds(!includeBuilds)}
            className={`${DASHBOARD_UI.CONTROL.BADGE} flex items-center gap-1 font-bold transition-colors cursor-pointer shrink-0 ${
              includeBuilds
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
            }`}
          >
            <Filter size={10} />
            <span>{includeBuilds ? copy.TOGGLE_BUILDS_ON : copy.TOGGLE_BUILDS_OFF}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div className="relative">
            <select
              value={storeUrl}
              onChange={handleUrlSelect}
              disabled={isLoadingUrls}
              className={DASHBOARD_UI.CONTROL.SELECT}
            >
              {isLoadingUrls ? (
                <option value={storeUrl}>{copy.LOADING_TARGETS}</option>
              ) : (
                <>
                  <option value={HQ_BASE_URL}>{copy.HQ_OPTION}</option>

                  {liveSites.length > 0 && (
                    <optgroup label={copy.GROUP_LIVE} className="bg-zinc-950 text-emerald-400 font-sans font-bold">
                      {liveSites.map((site, idx) => (
                        <option key={`live-${idx}`} value={site.url} className="bg-zinc-900 text-white font-mono">
                          {site.name}
                        </option>
                      ))}
                    </optgroup>
                  )}

                  {includeBuilds && buildSites.length > 0 && (
                    <optgroup label={copy.GROUP_BUILDS} className="bg-zinc-950 text-amber-400 font-sans font-bold">
                      {buildSites.map((site, idx) => (
                        <option key={`build-${idx}`} value={site.url} className="bg-zinc-900 text-zinc-300 font-mono">
                          {site.name}
                        </option>
                      ))}
                    </optgroup>
                  )}

                  {!visibleSites.some((u) => u.url === storeUrl) && (
                    <option value={storeUrl}>{copy.CUSTOM_OPTION}</option>
                  )}
                </>
              )}
            </select>
            <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
          </div>

          <input
            type="text"
            value={storeUrl}
            onChange={(e) => setStoreUrl(e.target.value)}
            className={DASHBOARD_UI.CONTROL.INPUT}
            placeholder="https://"
          />
        </div>

        {/* Source Attribution Tag Selector */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-44">
            <Tag size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-cyan-400 pointer-events-none" />
            <select
              value={sourceTag}
              onChange={(e) => setSourceTag(e.target.value)}
              title="Automatically tag this QR code & copied link for Live Traffic source tracking"
              className={`${DASHBOARD_UI.CONTROL.SELECT} pl-7 text-[11px]`}
            >
              {TRACKING_CHANNEL_OPTIONS.map((opt) => (
                <option key={opt.label} value={opt.value} className="bg-zinc-900 text-white font-mono">
                  Track: {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
          </div>

          <button
            type="button"
            onClick={handleDownloadQR}
            disabled={isDownloading || !trackedUrl}
            className={DASHBOARD_UI.CONTROL.BTN_PRIMARY}
          >
            {isDownloading ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
            {isDownloading ? copy.BTN_GENERATING : copy.BTN_EXPORT}
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            disabled={!trackedUrl}
            className={DASHBOARD_UI.CONTROL.BTN_SECONDARY}
          >
            {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
            <span>{copied ? 'Copied' : 'Copy Link'}</span>
          </button>
        </div>
      </div>

      {/* RIGHT: COMPACT CLICKABLE QR PREVIEW */}
      <div className="sm:pl-5 sm:border-l border-zinc-800/60 flex items-center justify-center shrink-0">
        {trackedUrl ? (
          <a
            href={trackedUrl}
            target="_blank"
            rel="noopener noreferrer"
            title={`Open ${trackedUrl}`}
            className="flex flex-col items-center justify-center gap-1.5 p-2.5 rounded-xl hover:bg-zinc-900/70 transition-colors group/qr"
          >
            <QRCodeCanvas
              id="quick-qr-canvas"
              value={trackedUrl}
              size={88}
              bgColor="transparent"
              fgColor={primaryHex}
              level="H"
              includeMargin={false}
              className="transition-transform duration-200 group-hover/qr:scale-105"
            />
            <span className={`${DASHBOARD_UI.TEXT.META} flex items-center gap-1 uppercase tracking-widest text-zinc-500 group-hover/qr:text-cyan-400 transition-colors`}>
              {sourceTag ? `?src=${sourceTag}` : 'Open'} <ExternalLink size={10} />
            </span>
          </a>
        ) : (
          <div className={`w-24 h-24 flex items-center justify-center ${DASHBOARD_UI.TEXT.META} uppercase text-center`}>
            {copy.AWAITING_URL}
          </div>
        )}
      </div>

    </div>
  );
}