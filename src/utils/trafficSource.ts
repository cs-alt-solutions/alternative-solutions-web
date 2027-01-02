/* src/utils/trafficSource.ts */

const TAG_LABELS: Record<string, string> = {
  qr: 'QR Code',
  qrcode: 'QR Code',
  'qr-code': 'QR Code',
  'qr-card': 'QR Code (Card)',
  'qr-flyer': 'QR Code (Flyer)',
  card: 'Business Card',
  flyer: 'Flyer / Print',
  ig: 'Instagram',
  instagram: 'Instagram',
  'ig-bio': 'Instagram Bio',
  'ig-dm': 'Instagram DM',
  fb: 'Facebook',
  facebook: 'Facebook',
  'fb-group': 'Facebook Group',
  'fb-dm': 'Facebook DM',
  tt: 'TikTok',
  tiktok: 'TikTok',
  li: 'LinkedIn',
  linkedin: 'LinkedIn',
  yt: 'YouTube',
  youtube: 'YouTube',
  x: 'X / Twitter',
  twitter: 'X / Twitter',
  pin: 'Pinterest',
  pinterest: 'Pinterest',
  nextdoor: 'Nextdoor',
  yelp: 'Yelp',
  google: 'Google',
  gbp: 'Google Business',
  email: 'Email',
  newsletter: 'Email',
  sms: 'Text / SMS',
  text: 'Text / SMS',
  dm: 'Direct Message',
  client: 'Client Site',
  'client-site': 'Client Site',
  referral: 'Referral Link',
};

const HOST_RULES: [RegExp, string][] = [
  [/instagram\.com/i, 'Instagram'],
  [/(?:facebook|fb)\.com/i, 'Facebook'],
  [/google\./i, 'Google'],
  [/bing\.com/i, 'Bing'],
  [/duckduckgo\.com/i, 'DuckDuckGo'],
  [/yahoo\.com/i, 'Yahoo'],
  [/(?:^|\.)(?:t\.co|twitter\.com|x\.com)$/i, 'X / Twitter'],
  [/(?:linkedin\.com|lnkd\.in)/i, 'LinkedIn'],
  [/tiktok\.com/i, 'TikTok'],
  [/(?:youtube\.com|youtu\.be)/i, 'YouTube'],
  [/(?:pinterest\.com|pin\.it)/i, 'Pinterest'],
  [/nextdoor\.com/i, 'Nextdoor'],
  [/yelp\.com/i, 'Yelp'],
  [/reddit\.com/i, 'Reddit'],
  [/(?:chatgpt\.com|openai\.com)/i, 'ChatGPT'],
  [/perplexity\.ai/i, 'Perplexity'],
];

export const TRACKING_CHANNEL_OPTIONS = [
  { value: 'qr', label: 'QR Code (?src=qr)' },
  { value: 'qr-card', label: 'Business Card QR (?src=qr-card)' },
  { value: 'qr-flyer', label: 'Flyer / Print QR (?src=qr-flyer)' },
  { value: 'ig', label: 'Instagram (?src=ig)' },
  { value: 'fb', label: 'Facebook (?src=fb)' },
  { value: 'sms', label: 'Text / DM (?src=sms)' },
  { value: 'email', label: 'Email (?src=email)' },
  { value: '', label: 'Clean URL (No Tag)' },
] as const;

function formatTagLabel(rawTag: string): string {
  const cleaned = rawTag.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
  if (!cleaned) return 'Direct';
  if (TAG_LABELS[cleaned]) return TAG_LABELS[cleaned];
  return cleaned
    .split(/[-_]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function detectInAppBrowser(): string | null {
  if (typeof navigator === 'undefined') return null;
  const ua = navigator.userAgent || '';
  if (/Instagram/i.test(ua)) return 'Instagram';
  if (/FBAN|FBAV|FB_IAB|Messenger/i.test(ua)) return 'Facebook';
  if (/TikTok|BytedanceWebview|musical_ly/i.test(ua)) return 'TikTok';
  if (/LinkedInApp/i.test(ua)) return 'LinkedIn';
  if (/Pinterest/i.test(ua)) return 'Pinterest';
  if (/Snapchat/i.test(ua)) return 'Snapchat';
  return null;
}

export function appendSourceTag(rawUrl: string, tag: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed || !tag.trim()) return trimmed;
  try {
    const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const url = new URL(normalized);
    if (
      !url.searchParams.has('src') &&
      !url.searchParams.has('utm_source') &&
      !url.searchParams.has('ref')
    ) {
      url.searchParams.set('src', tag.trim());
    }
    return url.toString();
  } catch {
    return trimmed;
  }
}

export function resolveTrafficSource(options?: { stripTagFromUrl?: boolean }): {
  source: string;
  hasExplicitTag: boolean;
} {
  if (typeof window === 'undefined') {
    return { source: 'Direct', hasExplicitTag: false };
  }

  // Layer 1: URL Nametag (?src=, ?utm_source=, ?ref=)
  try {
    const currentUrl = new URL(window.location.href);
    const paramKey = ['src', 'utm_source', 'ref'].find((k) => currentUrl.searchParams.get(k));
    if (paramKey) {
      const rawVal = currentUrl.searchParams.get(paramKey) || '';
      const source = formatTagLabel(rawVal);

      if (options?.stripTagFromUrl) {
        currentUrl.searchParams.delete(paramKey);
        const nextUrl = `${currentUrl.pathname}${currentUrl.search}${currentUrl.hash}`;
        window.history.replaceState(null, '', nextUrl);
      }

      return { source, hasExplicitTag: true };
    }
  } catch {
    // Continue to referrer fallback
  }

  // Layer 2: Browser Referrer (Other Websites, Google, Social)
  if (typeof document !== 'undefined' && document.referrer) {
    try {
      const refUrl = new URL(document.referrer);
      const currentHost = window.location.hostname.replace(/^www\./i, '').toLowerCase();
      const refHost = refUrl.hostname.replace(/^www\./i, '').toLowerCase();

      if (refHost === currentHost) {
        return { source: 'Internal', hasExplicitTag: false };
      }

      for (const [pattern, label] of HOST_RULES) {
        if (pattern.test(refHost)) {
          return { source: label, hasExplicitTag: false };
        }
      }

      if (refHost) {
        return { source: refHost, hasExplicitTag: false };
      }
    } catch {
      if (/android-app:\/\/com\.instagram/i.test(document.referrer)) {
        return { source: 'Instagram', hasExplicitTag: false };
      }
      if (/android-app:\/\/com\.google/i.test(document.referrer)) {
        return { source: 'Google', hasExplicitTag: false };
      }
      if (/android-app:\/\/com\.linkedin/i.test(document.referrer)) {
        return { source: 'LinkedIn', hasExplicitTag: false };
      }
    }
  }

  // Layer 3: Mobile In-App Browser Detection
  const inApp = detectInAppBrowser();
  if (inApp) {
    return { source: inApp, hasExplicitTag: false };
  }

  return { source: 'Direct', hasExplicitTag: false };
}