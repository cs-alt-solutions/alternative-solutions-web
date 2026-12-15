/* src/components/dashboard/storefronts/editor/capabilities/menu-card/MenuCardCheckoutLink.tsx */
'use client';

import React from 'react';
import { ExternalLink } from 'lucide-react';

interface MenuCardCheckoutLinkProps {
  checkoutUrl?: string;
  checkoutLabel?: string;
  copy: any;
  onChange: (field: 'checkoutUrl' | 'checkoutLabel', value: string) => void;
}

export default function MenuCardCheckoutLink({
  checkoutUrl,
  checkoutLabel,
  copy,
  onChange,
}: MenuCardCheckoutLinkProps) {
  const hasUrl = Boolean(checkoutUrl && checkoutUrl.trim());

  return (
    <div className="pt-1.5 border-t border-zinc-800/60 space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-1">
          <ExternalLink size={10} className={hasUrl ? 'text-emerald-400' : 'text-zinc-500'} />
          {copy.CHECKOUT_URL_LABEL}
        </span>
      </div>

      <input
        type="url"
        placeholder={copy.CHECKOUT_URL_PLACEHOLDER}
        value={checkoutUrl || ''}
        onChange={(e) => onChange('checkoutUrl', e.target.value)}
        className="w-full bg-black/50 border border-zinc-800 rounded px-2.5 py-1.5 text-[10px] font-mono text-emerald-300 placeholder:text-zinc-600 focus:border-emerald-500 outline-none"
      />

      {hasUrl ? (
        <input
          type="text"
          placeholder={copy.CHECKOUT_LABEL_PLACEHOLDER}
          value={checkoutLabel || ''}
          onChange={(e) => onChange('checkoutLabel', e.target.value)}
          className="w-full bg-black/50 border border-zinc-800 rounded px-2.5 py-1 text-[10px] text-white placeholder:text-zinc-600 focus:border-emerald-500 outline-none"
        />
      ) : (
        <p className="text-[9px] text-zinc-600 leading-snug">{copy.CHECKOUT_URL_HELPER}</p>
      )}
    </div>
  );
}