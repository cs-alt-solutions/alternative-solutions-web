/* src/components/dashboard/overview/QuickQrCard.tsx */
'use client';

import React, { useState, useEffect } from 'react';
import { QrCode, Download, Loader2, ChevronDown, Filter, ExternalLink, Copy, Check } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { supabase } from '@/utils/supabase';
import { OVERVIEW_COPY, classifyStorefront } from '@/config/dashboard/overview';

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
    if (!clickableUrl) return;
    try {
      await navigator.clipboard.writeText(clickableUrl);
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
      downloadLink.download = `${filenamePrefix}_QR.png`;

      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
    }

    setTimeout(() => setIsDownloading(false), 1000);
  };

  return (
    <div className="bg-zinc-950/60 border border-zinc-800/70 rounded-2xl p-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-5">

      {/* LEFT: HEADER + CONTROLS + ACTIONS */}
      <div className="flex-1 min-w-0 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <QrCode size={14} className="text-cyan-400 shrink-0" />
            <h3 className="text-[11px] font-black text-white uppercase tracking-widest">
              {copy.TITLE}
            </h3>
          </div>

          <button
            type="button"
            onClick={() => setIncludeBuilds(!includeBuilds)}
            className={`flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-widest border transition-colors cursor-pointer shrink-0 ${
              includeBuilds
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
            }`}
          >
            <Filter size={9} />
            <span>{includeBuilds ? copy.TOGGLE_BUILDS_ON : copy.TOGGLE_BUILDS_OFF}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div className="relative">
            <select
              value={storeUrl}
              onChange={handleUrlSelect}
              disabled={isLoadingUrls}
              className="w-full bg-zinc-900/80 border border-zinc-800 rounded-lg pl-3 pr-8 py-2 text-xs font-mono text-cyan-400 focus:border-cyan-500 outline-none transition-colors appearance-none cursor-pointer disabled:opacity-50"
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
            <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
          </div>

          <input
            type="text"
            value={storeUrl}
            onChange={(e) => setStoreUrl(e.target.value)}
            className="w-full bg-zinc-900/50 border border-zinc-800 rounded-lg px-3 py-2 text-xs font-mono text-zinc-400 focus:text-cyan-400 focus:border-cyan-500 outline-none transition-colors"
            placeholder="https://"
          />
        </div>

        <div className="flex items-center gap-2 pt-0.5">
          <button
            type="button"
            onClick={handleDownloadQR}
            disabled={isDownloading || !clickableUrl}
            className="flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer disabled:opacity-50 bg-cyan-500/10 hover:bg-cyan-500 hover:text-zinc-950 border border-cyan-500/30 text-cyan-400"
          >
            {isDownloading ? <Loader2 size={13} className="animate-spin" /> : <Download size={13} />}
            {isDownloading ? copy.BTN_GENERATING : copy.BTN_EXPORT}
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            disabled={!clickableUrl}
            className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer disabled:opacity-50 bg-zinc-900/80 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white"
          >
            {copied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
            <span>{copied ? 'Copied' : 'Copy URL'}</span>
          </button>
        </div>
      </div>

      {/* RIGHT: COMPACT CLICKABLE QR PREVIEW */}
      <div className="sm:pl-5 sm:border-l border-zinc-800/60 flex items-center justify-center shrink-0">
        {clickableUrl ? (
          <a
            href={clickableUrl}
            target="_blank"
            rel="noopener noreferrer"
            title={`Open ${clickableUrl}`}
            className="flex flex-col items-center justify-center gap-1.5 p-2.5 rounded-xl hover:bg-zinc-900/70 transition-colors group/qr"
          >
            <QRCodeCanvas
              id="quick-qr-canvas"
              value={clickableUrl}
              size={88}
              bgColor="transparent"
              fgColor={primaryHex}
              level="H"
              includeMargin={false}
              className="transition-transform duration-200 group-hover/qr:scale-105"
            />
            <span className="flex items-center gap-1 text-[9px] font-mono uppercase tracking-widest text-zinc-500 group-hover/qr:text-cyan-400 transition-colors">
              Open <ExternalLink size={9} />
            </span>
          </a>
        ) : (
          <div className="w-24 h-24 flex items-center justify-center text-[10px] font-mono text-zinc-500 uppercase text-center">
            {copy.AWAITING_URL}
          </div>
        )}
      </div>

    </div>
  );
}