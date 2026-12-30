/* src/config/marketing/home.ts */
import { ROUTES } from '../routes';

export type PortalToolId = 'storefront' | 'share' | 'vault' | 'analytics';

export interface PortalToolItem {
  id: PortalToolId;
  accent: 'cyan' | 'fuchsia' | 'emerald' | 'amber';
  eyebrow: string;
  title: string;
  oneLiner: string;
  /** Future Admin/Supabase Storage video URL */
  videoSrc: string;
}

export interface HeroSpotlightConfig {
  id: string;
  industry: string;
  title: string;
  description: string;
  /** Future Admin/Supabase Storage image URL (falls back to temporary DB hero images when blank) */
  imageUrl: string;
  matchKeywords: string[];
}

export const PUBLIC_SITE = {
  HOME: {
    HERO: {
      TAG: 'Barebones websites · $5/mo · Zero contracts',
      TITLE_1: 'Stop building your business on',
      TITLE_2: 'rented social land.',
      SUBHEAD_LEAD: 'Algorithms change overnight.',
      SUBHEAD_BODY:
        'I build fast, custom websites from clean foundational code—and hand you your own easy Client Portal—for $5 a month. No contracts, no DIY headaches, just one real human.',
      CTA_PRIMARY: 'See pricing',
      CTA_PRIMARY_LINK: ROUTES.PUBLIC.PRICING,
      CTA_SECONDARY: 'See client sites',
      CTA_SECONDARY_LINK: ROUTES.PUBLIC.STOREFRONTS.ROOT,
      MICRO_COPY: 'No contracts · $0 due to apply · Built by Courtney',
      PREVIEW_LABEL: 'Built per industry on one adaptable engine',
      PREVIEW_CTA: 'See client sites',
      PREVIEW_LINK: ROUTES.PUBLIC.STOREFRONTS.ROOT,
      SPOTLIGHTS: [
        {
          id: 'trades',
          industry: 'Trades & Contracting',
          title: 'Service grids, project galleries & quote forms.',
          description:
            'No-nonsense layouts built so local customers see what you do and reach out in seconds.',
          imageUrl: '',
          matchKeywords: ['contract', 'trade', 'construction', 'service', 'home', 'repair'],
        },
        {
          id: 'agriculture',
          industry: 'Agriculture & Farms',
          title: 'Seasonal drops, farm stand hours & multi-lane hubs.',
          description:
            'Give every side of your operation its own clear home instead of cramming it into one messy feed.',
          imageUrl: '',
          matchKeywords: ['agri', 'farm', 'ranch', 'homestead', 'produce'],
        },
        {
          id: 'culinary',
          industry: 'Culinary & Food Trucks',
          title: 'Thumb-friendly menus, daily specials & catering leads.',
          description:
            'Real food photography and scannable menus—no making hungry customers pinch-zoom a blurry PDF.',
          imageUrl: '',
          matchKeywords: ['culinary', 'food', 'grill', 'bakery', 'cafe', 'restaurant'],
        },
        {
          id: 'creative',
          industry: 'Tattoo & Creative Studios',
          title: 'Visual lookbooks, studio bios & direct booking inquiries.',
          description:
            'Let your actual work take center stage without inquiries getting buried in social DMs.',
          imageUrl: '',
          matchKeywords: ['tattoo', 'art', 'photo', 'creative', 'studio', 'design', 'beauty'],
        },
      ] as HeroSpotlightConfig[],
      PEDESTAL: {
        TITLE: 'Adaptive',
        STATUS: 'Built Per Industry',
      },
    },

    LIVE_WORK: {
      TAG: 'Community spotlight · Real humans, real businesses',
      TITLE_1: 'Meet the humans behind the builds.',
      TITLE_2: 'Go support them.',
      SUBHEAD_BOLD: 'Every business below opted in to be featured.',
      SUBHEAD_REST:
        'Click around, discover someone doing great work, and send a real small business some love—Alternative Solutions just keeps the lights on under the hood.',
      LIVE_SECTION_TITLE: 'Featured Client Businesses',
      LIVE_SECTION_SUB: 'Real businesses running live right now—spotlighted by permission.',
      CONCEPT_TOGGLE_SHOW: 'Peek at experimental concept demos',
      CONCEPT_TOGGLE_HIDE: 'Hide experimental concept demos',
      CONCEPT_SECTION_TITLE: 'Experimental Concept Demos',
      CONCEPT_SECTION_SUB: 'Layout sandboxes and visual experiments built on the same engine.',
      EMPTY_TITLE: 'Client Spotlight Warming Up',
      EMPTY_DESC: 'Opted-in client businesses are rolling onto the directory now.',
      INVITE_PROMPT: 'Want your business spotlighted here once we launch your site?',
      INVITE_CTA: 'Start your build',
      INVITE_LINK: ROUTES.PUBLIC.STOREFRONTS.APPLY,
    },

    WATERMARK_WINDOW: {
      LABEL: 'One adaptable engine · Zero cookie-cutter templates',
    },

    PORTAL_SHOWCASE: {
      TAG: 'Your private client portal · Included with every build',
      TITLE: 'You don’t just get a website. You get your own Client Portal.',
      TITLE_1: 'You don’t just get a website.',
      TITLE_2: 'You get your own Client Portal.',
      SUBHEAD:
        'Log in from your phone or computer anytime to update your site, drop fresh photos, grab branded QR codes, check your traffic, or message me directly—zero tech degree required.',
      CARDS: [
        {
          id: 'storefront',
          accent: 'emerald',
          eyebrow: 'Live editor',
          title: 'Edit anytime—or pass it to me.',
          oneLiner: 'Tweak hours, text & photos yourself, or drop a request in my queue.',
          videoSrc: '',
        },
        {
          id: 'share',
          accent: 'fuchsia',
          eyebrow: 'QR studio',
          title: 'Print once. Keep forever.',
          oneLiner: 'Branded QR codes that never break—even when you upgrade to a .com.',
          videoSrc: '',
        },
        {
          id: 'vault',
          accent: 'amber',
          eyebrow: 'Media vault',
          title: 'Snap it. Drop it. Done.',
          oneLiner: 'Drop fresh photos straight from your phone into organized site folders.',
          videoSrc: '',
        },
        {
          id: 'analytics',
          accent: 'cyan',
          eyebrow: 'Analytics',
          title: 'See who’s showing up.',
          oneLiner: 'Plain-English visitor counts and top traffic sources—zero spreadsheets.',
          videoSrc: '',
        },
      ] as PortalToolItem[],
      ALSO_INCLUDED_LABEL: 'Also included:',
      ALSO_INCLUDED_ITEMS: [
        'Dashboard Overview',
        'Direct Support Desk',
        'Stripe Billing & Rate Lock',
      ],
    },

    PRICING: {
      TAG: 'No agency bloat · No 12-month traps',
      TITLE: 'Two simple plans. Zero surprises.',
      TITLE_1: 'Two simple plans.',
      TITLE_2: 'Zero surprises.',
      SUBHEAD: 'You only pick your tier after we approve your build.',
      CTA_LABEL: 'Apply to Start Your Build — $0 Due Today',
      CTA_NOTE: 'Nothing is charged when you apply. Cancel anytime once you’re live.',
      CTA_LINK: ROUTES.PUBLIC.STOREFRONTS.APPLY,
      PERKS: [
        {
          id: 'zero-traps',
          title: 'Zero contracts',
          desc: 'Cancel anytime—no fees, no awkward calls.',
        },
        {
          id: 'rate-lock',
          title: 'Rate locked for life',
          desc: 'Public prices rise later; yours stays put.',
        },
        {
          id: 'founding-crew',
          title: 'Founding crew perks',
          desc: 'Refer other small businesses—earn up to free hosting.',
        },
      ],
      WALKTHROUGH: {
        PROMPT: 'Want the step-by-step before you apply?',
        CTA: 'See how it works',
        LINK: ROUTES.PUBLIC.STOREFRONTS.APPLY,
      },
      TECH_FRIEND: {
        PROMPT: 'Sending this to your tech friend to make sure it’s legit?',
        CTA: 'See under the hood',
        LINK: ROUTES.PUBLIC.UNDER_THE_HOOD,
      },
    },

    FOUNDER_TEASER: {
      TAG: 'One human · Zero corporate BS',
      TITLE: 'Plot twist: there’s no billion-dollar tech empire here.',
      TITLE_1: 'Plot twist:',
      TITLE_2: 'there’s no billion-dollar tech empire here.',
      BODY: 'Just me—Courtney. No investors, no 12-month traps, and zero "please hold while I transfer you to someone who also can\'t help." Running your own business should feel exciting, not like a hostage situation—and fighting a website at midnight definitely shouldn\'t be the reason you scream into a pillow. I built this so real business owners get clean, custom tech from one human who actually gives a damn.',
      CTA: 'Meet the human behind it',
      LINK: ROUTES.PUBLIC.FOUNDER,
    },

    // Legacy keys kept intact so older subpages never break TS builds
    METHODOLOGY: {
      TAG: 'HOW IT WORKS',
      TITLE: 'HOW THE PLATFORM WORKS',
      STEPS: [
        { title: 'Apply', desc: 'Tell me what you do and drop your socials.' },
        { title: 'Build', desc: 'Your custom website is wired into the Alternative Solutions engine.' },
        { title: 'Launch', desc: 'Review your live preview, dial in tweaks, and go live for $5 or $15/mo.' },
      ],
    },
    PROBLEM_STATEMENT: {
      TAG: 'THE REALITY CHECK',
      TITLE: 'STOP RENTING YOUR DIGITAL PRESENCE.',
      DESC: 'If the algorithm shifts, your posts get buried and your customers cannot find you. A real website gives you a direct, permanent home.',
    },
    AUTHORITY_BANNER: {
      TEXT: 'POWERED BY MODERN INFRASTRUCTURE. ZERO AGENCY BLOAT. NO DIY HEADACHES.',
      STACK: [
        { name: 'NEXT.JS', desc: 'Modern web engine built for millisecond load speeds.' },
        { name: 'SUPABASE', desc: 'Secure cloud database and authenticated media storage.' },
        { name: 'VERCEL', desc: 'Global edge hosting with automatic SSL security.' },
        { name: 'STRIPE', desc: 'Bank-level encrypted billing—zero card data stored locally.' },
      ],
    },
    FLAGSHIP: {
      TAG: 'FOR THE SMALL BUSINESS',
      TITLE: 'MEET SHIFT STUDIO',
      DESC: 'Connect your raw materials, daily builds, and finances into one unified command center.',
      CTA: 'Explore Shift Studio',
      LINK: ROUTES.PUBLIC.PRODUCTS.SHIFT_STUDIO,
    },
    BENTO: {
      PRODUCT: {
        TAG: 'THE WORKSHOP',
        TITLE: 'PROTOTYPES & BUILDS.',
        DESC: 'Active development tools and experiments deployed in real time.',
        CTA: 'Enter The Ecosystem',
        LINK: ROUTES.PUBLIC.PRODUCTS.ROOT,
      },
      STORY: {
        TAG: 'ABOUT',
        TITLE: 'GOOD HUMANS ONLY.',
        DESC: 'Respect and integrity are the baseline. No exceptions.',
        CTA: 'Meet the Human Behind It',
        LINK: ROUTES.PUBLIC.FOUNDER,
      },
      BETA: {
        TAG: 'THE FOUNDATION',
        TITLE: 'START YOUR BUILD.',
        DESC: 'Custom websites for $5/mo with zero contracts.',
        CTA: 'Start Your Build',
        LINK: ROUTES.PUBLIC.STOREFRONTS.APPLY,
        BADGE: 'Taking New Builds',
      },
      TECH: {
        TAG: 'UNDER THE HOOD',
        TITLE: 'MODERN INFRASTRUCTURE',
        DESC: 'Enterprise-grade speed and security built for real small businesses.',
        CTA: '',
      },
    },
    LAUNCH_TELEMETRY: {
      COUNTDOWN_LABEL: 'FOUNDING CREW OPEN',
      COUNTDOWN_TARGET: '2026-04-01T00:00:00',
      SPOTS_LABEL: 'ACTIVE CAPACITY',
      SPOTS_REMAINING: 5,
      SPOTS_TOTAL: 5,
      CTA_URGENCY: 'Lock in your forever rate today.',
    },
  },
};