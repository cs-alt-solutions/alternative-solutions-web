/* src/components/portal/core/AppIframe.tsx */
'use client';

import React, { useState, useEffect } from 'react';
import { Loader2, ExternalLink } from 'lucide-react';
import { getPortalTheme } from './theme';

export default function AppIframe({
  url,
  liveUrl,
  title,
  clientId,
}: {
  url: string;
  liveUrl?: string;
  title?: string;
  clientId?: string;
}) {
  const [isLoading, setIsLoading] = useState(true);
  const currentTheme = getPortalTheme(clientId);

  useEffect(() => {
    setIsLoading(true);
  }, [url]);

  const popoutUrl = liveUrl || url.split('?')[0];

  return (
    <div className="relative w-full h-full bg-zinc-950 border border-white/5 rounded-2xl overflow-hidden flex flex-col group shadow-2xl isolate">
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-0 opacity-5">
        <img
          src="/logo.png"
          alt="Alternative Solutions Watermark"
          className="w-96 h-96 object-contain grayscale"
        />
      </div>

      {/* Browser Bar */}
      <div className="h-10 bg-zinc-900/80 border-b border-zinc-800/80 flex items-center justify-between px-4 shrink-0 backdrop-blur-md relative z-20">
        <div className="flex gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-zinc-800" />
          <div className="w-2.5 h-2.5 rounded-full bg-zinc-800" />
          <div className="w-2.5 h-2.5 rounded-full bg-zinc-800" />
        </div>
        <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest truncate px-3">
          {title || 'Live Preview'}
        </span>
        <a
          href={popoutUrl}
          target="_blank"
          rel="noreferrer"
          className={`text-zinc-500 ${currentTheme.hoverText} transition-colors`}
          title="Open live site in new tab"
        >
          <ExternalLink size={14} />
        </a>
      </div>

      {isLoading && (
        <div className="absolute inset-0 top-10 flex flex-col items-center justify-center bg-zinc-950/90 backdrop-blur-md z-10">
          <Loader2 size={32} className={`${currentTheme.text} animate-spin mb-4`} />
          <span className={`text-xs font-mono ${currentTheme.text} uppercase tracking-widest animate-pulse`}>
            Loading Live Preview...
          </span>
        </div>
      )}

      <iframe
        key={url}
        src={url}
        onLoad={() => setIsLoading(false)}
        className="w-full h-full border-none flex-1 relative z-10 bg-transparent"
        allow="clipboard-read; clipboard-write"
      />
    </div>
  );
}