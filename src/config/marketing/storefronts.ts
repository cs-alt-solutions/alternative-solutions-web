/* src/config/marketing/storefronts.ts */
import { SUBSCRIPTION_PLANS } from '../plans';
import { ROUTES } from '../routes';

export const STOREFRONTS = {
  HEADER: {
    TAG: "CUSTOM WEB BUILDS • ZERO AGENCY BLOAT",
    TITLE_1: "PROFESSIONAL",
    TITLE_2: "STOREFRONTS.",
    DESC: ""
  },
  THE_PLEDGE: {
    TITLE_1: "No Agency Bloat.",
    TITLE_2: "Zero Friction.",
    DESC: "You already put the work into your craft. Getting online shouldn't mean huge agency fees or wrestling with clunky DIY builders. I build custom storefronts for real businesses—open to bartering for what you make or do—and you just cover a flat $5 or $15 monthly plan to keep it hosted, fast, and backed by your own Client Portal."
  },
  REWARDS: {
    TITLE: "What Comes Under the Hood",
    RANKS: [
      {
        title: "Industry-Built Layouts",
        desc: "Menus, portfolios, multi-department hubs, schedules, FAQs, and direct inquiry forms—engineered around how your business actually operates."
      },
      {
        title: "Your Client Portal & QR Studio",
        desc: "Every build includes your own private workspace with a Media Vault, direct support desk, and an instant branded QR Code Studio."
      },
      {
        title: "Hands-Off Hosting & Domains",
        desc: "Start immediately on the Alternative Solutions grid for $5/mo, or connect your own .com for $15/mo with 100% of the technical DNS handled for you."
      }
    ]
  },
  STOREFRONT_OFFER: {
    TITLE: "LET'S BUILD IT.",
    SUBTITLE: "Get your business online today without the DIY headache.",
    TAG: "BARTER THE BUILD • SIMPLE MONTHLY HOSTING",
    OFFER_TITLE: "THE MANAGED STOREFRONT",
    DESC: "I don't believe independent businesses should have to drop thousands upfront just to get off Facebook. I build your custom site—whether we barter for what you make or do, or work out a simple trade—and you just pick a monthly plan to keep the engine hosted, fast, and maintained.",
    BARTER_NOTE_LABEL: "HOW THE BUILD WORKS",
    BARTER_NOTE_BODY: "Open to bartering goods, services, or local trades for the initial build. Once you love your live preview, you simply activate your $5 or $15/mo hosting plan.",
    TIERS: SUBSCRIPTION_PLANS,
    BTN_TEXT: "START YOUR BUILD",
    LINK: ROUTES.PUBLIC.STOREFRONTS.APPLY
  },
  ROSTER: {
    TAG: "THE GRID • LIVE PORTFOLIOS",
    TITLE: "ACTIVE CLIENTS",
    DESC: "See who is running their business on the Alternative Solutions Grid. (Clients can choose to remain anonymous).",
    EMPTY_STATE: "The grid is waiting. Be the first to start your build."
  },
  GALLERY: {
    TITLE_1: "Built for Your",
    TITLE_2: "Industry",
    PITCH_BOLD: "Real businesses and interactive concept demos—tailored to the trade.",
    PITCH_REST: "Hover any card to inspect what's under the hood, or click straight through to test-drive the live build.",
    ALL_LABEL: "All Industries",
    DEFAULT_INDUSTRY: "General",
    LIVE_SECTION_TITLE: "Live Client Storefronts",
    LIVE_SECTION_SUB: "Real independent businesses actively running on the Alternative Solutions platform.",
    CONCEPT_SECTION_TITLE: "Interactive Concept Demos",
    CONCEPT_SECTION_SUB: "Fully clickable sample websites built to showcase layouts across different trades—fictional brands, real code.",
    BADGE_CLIENT: "Live Site",
    BADGE_CONCEPT: "Concept Demo",
    BACK_STORY_LABEL: "The Story",
    BACK_SERVICES_LABEL: "Featured Services",
    BACK_EMPTY_SERVICES: "Exploring custom offerings...",
    CARD_CTA_CLIENT: "Visit Live Site",
    CARD_CTA_CULINARY: "Explore Menu",
    CARD_CTA_CONCEPT: "Try Concept Demo",
    FALLBACK_TAGLINE: "View custom storefront powered by Alternative Solutions.",
    EMPTY_TITLE: "No Active Builds Found",
    EMPTY_DESC: "Engine standing by for deployment.",
    SECTOR_EMPTY_PRE: "No builds deployed in",
    SECTOR_EMPTY_POST: "yet—want to be the first?",
    INVITE_PROMPT: "Don't see your industry yet?",
    INVITE_CTA: "Let's build the first one together",
    INVITE_LINK: ROUTES.PUBLIC.STOREFRONTS.APPLY,
    AESTHETICS: [
      "All Aesthetics",
      "Industrial",
      "Neo-Brutalist",
      "Cyberpunk",
      "Minimalist",
      "Elegant",
      "Organic",
      "Editorial",
      "Midnight Onyx"
    ],
    AESTHETIC_DESCRIPTIONS: {
      "All Aesthetics": "The complete amphitheater of interactive production sandboxes.",
      "Industrial": "Exposed steel, heavy typography, and zero fluff.",
      "Neo-Brutalist": "Loud, unapologetic, and deliberately rebellious design.",
      "Cyberpunk": "Neon-drenched telemetry engineered for high-velocity brands.",
      "Minimalist": "Clean whitespace, crisp typography, and zero distractions.",
      "Elegant": "Muted palettes and effortless luxury for high-ticket positioning.",
      "Organic": "Earthy tones and fluid structures grounded in real-world connection.",
      "Editorial": "Magazine-grade storytelling built to turn casual visitors into readers.",
      "Midnight Onyx": "Deep monochrome shadows for undeniable stealth-mode authority."
    }
  },
  FOOTER: {
    TITLE: "Ready to launch your website?",
    CTA: "Start Your Application"
  }
};