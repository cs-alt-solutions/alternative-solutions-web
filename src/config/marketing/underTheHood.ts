/* src/config/marketing/underTheHood.ts */
import { ROUTES } from '../routes';

export const UNDER_THE_HOOD_PAGE = {
  EYEBROW: 'Under the hood · Barebones code',
  TITLE_1: 'Built for the skeptics',
  TITLE_2: '& tech friends.',
  INTRO:
    'If a small business owner just texted you this link asking "Hey, is this $5/mo website actually legit?"—welcome. No, I am not hosting their business off a dusty server in my closet, and no, it is not a fragile pile of 40 WordPress plugins waiting to get hacked. Here are the exact bones keeping every site fast, isolated, and online.',
  MASCOT_IMAGE: '/skeleton-chameleon.png',
  MASCOT_ALT: 'Alternative Solutions Barebones Code Skeleton Chameleon',
  STACK_LABEL: 'The core stack · Enterprise infrastructure, zero bloat',
  STACK: [
    {
      id: 'nextjs',
      name: 'Next.js',
      role: 'The Engine',
      accent: 'cyan' as const,
      desc: 'Modern server-rendered React architecture built for millisecond page loads, clean semantic HTML, and automatic mobile readiness.',
    },
    {
      id: 'vercel',
      name: 'Vercel',
      role: 'Global Edge Hosting',
      accent: 'emerald' as const,
      desc: 'Edge-cached worldwide delivery with automatic HTTPS/SSL certificates, instant rollbacks, and zero-downtime deployments.',
    },
    {
      id: 'supabase',
      name: 'Supabase',
      role: 'Database & Storage',
      accent: 'fuchsia' as const,
      desc: 'Managed PostgreSQL with Row-Level Security (RLS) policies and authenticated private buckets keeping client data strictly isolated.',
    },
    {
      id: 'stripe',
      name: 'Stripe',
      role: 'Encrypted Billing',
      accent: 'amber' as const,
      desc: 'PCI-compliant checkout and subscription portals. Zero credit card numbers ever touch or pass through our database.',
    },
  ],
  STANDARDS_LABEL: 'Architectural standards · Why $5/mo works without cutting corners',
  STANDARDS: [
    {
      title: 'Decoupled two-system architecture',
      desc: 'The main HQ (admin + client portals) and the public rendering engine are cleanly separated so live client sites stay lightweight, isolated, and fast.',
    },
    {
      title: 'Zero fragile plugin chains',
      desc: 'No third-party WordPress plugins breaking every Tuesday or opening security vulnerabilities—every module is custom-written on one unified codebase.',
    },
    {
      title: 'Built-in Google & social readiness',
      desc: 'Dynamic per-site metadata, clean URL structures, and mobile-first layouts come standard so local customers and search engines find sites cleanly.',
    },
    {
      title: 'True domain ownership (Zero hostages)',
      desc: 'Clients on the $15/mo Pro tier buy and own their own .com directly. I handle the DNS records and SSL routing—they keep 100% ownership of their name.',
    },
  ],
  CLOSER: {
    TITLE: 'Passed the tech-friend test?',
    SUBHEAD: 'See real businesses running live on this engine right now, or jump in for $0 due today.',
    PRIMARY_CTA: 'Start your build',
    PRIMARY_LINK: ROUTES.PUBLIC.STOREFRONTS.APPLY,
    SECONDARY_CTA: 'See client sites',
    SECONDARY_LINK: ROUTES.PUBLIC.STOREFRONTS.ROOT,
  },
};