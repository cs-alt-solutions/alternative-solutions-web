/* src/components/dashboard/analytics/types.ts */
export type Timeframe = '7d' | '30d';
export type TrafficViewMode = 'ALL' | 'HQ' | 'STOREFRONTS';

export const VERCEL_HQ_URL =
  'https://vercel.com/courtney-sulenskis-projects/alternative-solutions-web/analytics';
export const VERCEL_ENGINE_URL =
  'https://vercel.com/courtney-sulenskis-projects/portfolio-template-engine/analytics';

export interface CorePageDef {
  path: string;
  label: string;
  group: 'Primary' | 'Utility' | 'Legal';
  accent: 'cyan' | 'fuchsia' | 'emerald' | 'zinc';
}

export const CORE_HQ_PAGES: CorePageDef[] = [
  { path: '/', label: 'Home', group: 'Primary', accent: 'cyan' },
  { path: '/storefronts', label: 'Client Sites', group: 'Primary', accent: 'cyan' },
  { path: '/storefronts/apply', label: 'Start Your Build', group: 'Primary', accent: 'emerald' },
  { path: '/founder', label: 'About', group: 'Primary', accent: 'fuchsia' },
  { path: '/under-the-hood', label: 'Under the Hood', group: 'Utility', accent: 'cyan' },
  { path: '/login', label: 'Client Portal Login', group: 'Utility', accent: 'zinc' },
  { path: '/legal/terms', label: 'Terms of Service', group: 'Legal', accent: 'zinc' },
  { path: '/legal/privacy', label: 'Privacy Policy', group: 'Legal', accent: 'zinc' },
  { path: '/legal/disclaimer', label: 'Disclaimer', group: 'Legal', accent: 'zinc' },
];

export const CORE_PAGE_MAP = new Map(CORE_HQ_PAGES.map((p) => [p.path, p]));

export interface HqViewRow {
  path: string;
  visitor_hash: string | null;
  device_type: string | null;
  referrer: string | null;
  created_at: string;
}

export interface StorefrontViewRow {
  storefront_id: string;
  visitor_hash: string | null;
  device_type: string | null;
  referrer: string | null;
  created_at: string;
}

export interface PageStatRow {
  path: string;
  label: string;
  group: string;
  accent: 'cyan' | 'fuchsia' | 'emerald' | 'zinc';
  views: number;
  uniques: number;
  mobilePct: number;
}

export interface ReferrerStat {
  source: string;
  count: number;
}

export interface StoreStatRow {
  id: string;
  business_name: string;
  slug: string;
  custom_domain?: string | null;
  status?: string | null;
  is_template?: boolean | null;
  is_published?: boolean | null;
  last_login?: string | null;
  brand_logo?: string | null;
  bucket: string;
  pageViews: number;
  uniqueVisitors: number;
  mobilePct: number;
}