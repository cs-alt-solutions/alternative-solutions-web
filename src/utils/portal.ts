/* src/utils/portal.ts */
import { STOREFRONT_LIFECYCLE, StorefrontStatus } from '@/config/lifecycle';

export type BillingMethod = 'STRIPE' | 'CASH';
export type CashPassTerm = 3 | 6 | 12;
export type CashPassStatus = 'OFFER_SENT' | 'PLEDGED_UNPAID' | 'PAID';

export interface ParsedAdminReply {
  id: string;
  text: string;
  date: string;
  read: boolean;
  isResolutionRequest?: boolean;
}

const DEFAULT_ENGINE_BASE_URL = 'https://storefronts.alternativesolutions.io';

export function isAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  const allowed = [
    process.env.ADMIN_EMAIL,
    process.env.NEXT_PUBLIC_ADMIN_EMAIL,
    'courtney@alternativesolutions.io',
  ]
    .filter((v): v is string => Boolean(v))
    .map((v) => v.trim().toLowerCase());

  return allowed.includes(normalized);
}

export function resolveStoreLogo(store?: {
  logo_url?: string | null;
  brand_logo?: string | null;
} | null): string | null {
  return store?.logo_url || store?.brand_logo || null;
}

export function isProTier(planTier?: string | null): boolean {
  if (!planTier) return false;
  return planTier.trim().toLowerCase().includes('pro');
}

export function getPlanPricing(planTier?: string | null) {
  const isPro = isProTier(planTier);
  const monthlyPrice = isPro ? 15 : 5;
  return {
    isPro,
    label: isPro ? 'Professional' : 'Standard',
    monthlyPrice,
    passPricing: {
      3: monthlyPrice * 3,
      6: monthlyPrice * 6,
      12: monthlyPrice * 12,
    },
  };
}

export function getBillingMethod(store?: {
  billing_method?: string | null;
} | null): BillingMethod {
  const raw = store?.billing_method?.trim().toUpperCase();
  return raw === 'CASH' ? 'CASH' : 'STRIPE';
}

export function getCashPassStatus(store?: {
  billing_method?: string | null;
  cash_pass_status?: string | null;
  paid_through_date?: string | null;
} | null): CashPassStatus | null {
  if (getBillingMethod(store) !== 'CASH') return null;
  const raw = store?.cash_pass_status?.trim().toUpperCase();
  if (raw === 'OFFER_SENT' || raw === 'PLEDGED_UNPAID' || raw === 'PAID') {
    return raw;
  }
  return store?.paid_through_date ? 'PAID' : 'PLEDGED_UNPAID';
}

export function formatDateCountdown(dateStr?: string | null): {
  formatted: string | null;
  isExpired: boolean;
  daysRemaining: number | null;
} {
  if (!dateStr) return { formatted: null, isExpired: false, daysRemaining: null };
  const parts = dateStr.split('T')[0].split('-').map(Number);
  const target =
    parts.length === 3 ? new Date(parts[0], parts[1] - 1, parts[2]) : new Date(dateStr);

  if (Number.isNaN(target.getTime())) {
    return { formatted: null, isExpired: false, daysRemaining: null };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diffMs = target.getTime() - today.getTime();
  const daysRemaining = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  return {
    formatted: target.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
    isExpired: daysRemaining < 0,
    daysRemaining,
  };
}

// Backwards-compatible alias
export const formatPaidThrough = formatDateCountdown;

export function resolveStoreUrls(
  store?: {
    slug?: string | null;
    custom_domain?: string | null;
    domain_verified?: boolean | null;
  } | null,
  options?: { isDev?: boolean; engineBaseUrl?: string }
) {
  const isDev = options?.isDev ?? false;
  const base =
    options?.engineBaseUrl ||
    (isDev
      ? process.env.NEXT_PUBLIC_ENGINE_URL || 'http://localhost:3001'
      : DEFAULT_ENGINE_BASE_URL);

  const slugPath = store?.slug ? `${base}/${store.slug}` : base;
  const hasCustomDomain = Boolean(store?.custom_domain);
  const isDomainReady = hasCustomDomain && store?.domain_verified !== false;
  const publicUrl = isDomainReady && !isDev ? `https://${store!.custom_domain}` : slugPath;
  const displayHost =
    isDomainReady && store?.custom_domain
      ? store.custom_domain
      : store?.slug
        ? `storefronts.alternativesolutions.io/${store.slug}`
        : 'Pending Setup';

  return {
    publicUrl,
    fallbackSlugUrl: slugPath,
    displayHost,
    hasCustomDomain,
    isDomainReady,
  };
}

export function parseAdminReplies(
  replyString: string | null | undefined,
  fallbackDate?: string
): ParsedAdminReply[] {
  if (!replyString) return [];
  const safeDate = fallbackDate || new Date().toISOString();
  try {
    const parsed = JSON.parse(replyString);
    if (Array.isArray(parsed)) {
      return parsed.map((msg: any, idx: number) => ({
        id: msg.id || `reply-${idx}`,
        text: msg.text || '',
        date: msg.date || safeDate,
        read: Boolean(msg.read),
        isResolutionRequest: Boolean(msg.isResolutionRequest),
      }));
    }
    return [{ id: 'legacy-1', text: replyString, date: safeDate, read: true }];
  } catch {
    return [{ id: 'legacy-2', text: replyString, date: safeDate, read: true }];
  }
}

export function getStatusDotClass(status?: string | null): string {
  const key = (status as StorefrontStatus) || 'PENDING_BUILD';
  const map: Record<StorefrontStatus, string> = {
    ONBOARDING: 'bg-amber-400',
    PENDING_BUILD: 'bg-zinc-400',
    BUILDING_CORE: 'bg-fuchsia-400',
    IN_REVIEW: 'bg-cyan-400',
    CONTENT_ASSEMBLY: 'bg-indigo-400',
    AWAITING_ASSETS: 'bg-violet-400',
    ON_HOLD: 'bg-rose-400',
    ACTIVE: 'bg-emerald-400',
    LIVE_TEST: 'bg-purple-400',
    MAINTENANCE: 'bg-yellow-400',
    PAST_DUE: 'bg-red-400',
    HIDDEN: 'bg-slate-400',
    CANCELED: 'bg-rose-500',
    PROTOTYPE: 'bg-fuchsia-400',
  };
  return map[key] || (STOREFRONT_LIFECYCLE[key] ? 'bg-cyan-400' : 'bg-zinc-400');
}