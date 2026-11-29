/* src/config/marketing/home.ts */
import { ROUTES } from '../routes';

export const PUBLIC_SITE = {
  HOME: {
    HERO: {
      TAG: "INDEPENDENT WEB PLATFORM • LIVE",
      TITLE_1: "STOP BUILDING YOUR BUSINESS",
      TITLE_2: "ON RENTED SOCIAL LAND.",
      SUBHEAD_LEAD: "Instagram and Facebook are great for getting seen—not for running your entire business.",
      SUBHEAD_BODY: "Skip the massive agency quotes and fragile DIY website builders. I build custom storefronts tailored to your industry—open to bartering the build—and keep them running fast for $5 or $15 a month.",
      CTA_PRIMARY: "Start Your Build",
      CTA_PRIMARY_LINK: ROUTES.PUBLIC.STOREFRONTS.APPLY,
      CTA_SECONDARY: "Meet The Architect",
      CTA_SECONDARY_LINK: ROUTES.PUBLIC.FOUNDER,
      MICRO_COPY: "Barter the Build. Keep It Live for $5/mo. Zero Corporate Bloat.",
      PEDESTAL: {
        TITLE: "Adaptive",
        STATUS: "Built Per Industry"
      }
    },
    METHODOLOGY: {
      TAG: "THE ARCHITECT'S APPROACH",
      TITLE: "HOW THE PLATFORM WORKS",
      STEPS: [
        { title: "Discovery", desc: "Tell me what you do and drop your socials or photos. I map out what your business actually needs." },
        { title: "Architecture", desc: "Your storefront is custom-wired into the Alternative Solutions engine—no fragile DIY plugins." },
        { title: "Deployment", desc: "You review your live preview, tweak until it feels right, and go live for $5 or $15 a month." }
      ]
    },
    PROBLEM_STATEMENT: {
      TAG: "THE REALITY CHECK",
      TITLE: "STOP RENTING YOUR DIGITAL PRESENCE.",
      DESC: "If the algorithm shifts, your posts get buried and your customers can't find you. A real website changes that. It gives you a direct, unfiltered connection to your audience—keeping your brand visible, your services easy to book, and your customers happy, no matter what social media decides to do today."
    },
    AUTHORITY_BANNER: {
      TEXT: "POWERED BY A CUSTOM-BUILT HOSTING ENGINE. ZERO AGENCY BLOAT. NO DIY HEADACHES.",
      STACK: [
        { name: "NEXT.JS", desc: "The engine. Makes the whole ecosystem load lightning fast." },
        { name: "SUPABASE", desc: "The Warehouse. Where all your data is locked down and secured." },
        { name: "VERCEL", desc: "The grid. Keeps the system online 24/7 without a hiccup." },
        { name: "STRIPE", desc: "The bank. Professional-grade checkout so you get paid safely." },
        { name: "GITHUB", desc: "The blueprint room. Where every line of code history is stored." },
        { name: "VS CODE", desc: "The workbench. Where the actual architecture is written." }
      ]
    },
    FLAGSHIP: {
      TAG: "FOR THE SMALL BUSINESS",
      TITLE: "MEET SHIFT STUDIO",
      DESC: "You are a solo powerhouse making things work from home, not a corporate warehouse backed by millions. Stop guessing your profit margins. Connect your raw materials, daily builds, and finances into one intelligent command center.",
      CTA: "Explore Shift Studio",
      LINK: ROUTES.PUBLIC.PRODUCTS.SHIFT_STUDIO
    },
    BENTO: {
      PRODUCT: {
        TAG: "THE WORKSHOP",
        TITLE: "PROTOTYPES & BUILDS.",
        DESC: "My active development grid. Explore the functional prototypes, internal tools, and experimental architecture deployed in real-time.",
        CTA: "Enter The Ecosystem",
        LINK: ROUTES.PUBLIC.PRODUCTS.ROOT
      },
      STORY: {
        TAG: "THE ARCHITECT",
        TITLE: "THE HARD BOUNDARY.",
        DESC: "Respect and integrity are the baseline. I don't care how big the check is; if you treat your people poorly, I will not build for you. Period.",
        CTA: "Read the Story",
        LINK: ROUTES.PUBLIC.FOUNDER
      },
      BETA: {
        TAG: "THE FOUNDATION",
        TITLE: "START YOUR BUILD.",
        DESC: "Stop fighting fragile DIY templates and $2,500 agency bills. Let's barter for the build and keep your custom storefront hosted and running for just $5/mo.",
        CTA: "Start Your Build",
        LINK: ROUTES.PUBLIC.STOREFRONTS.APPLY,
        BADGE: "Taking New Builds"
      },
      TECH: {
        TAG: "INTERNAL WIRING",
        TITLE: "AI AS A PARTNER",
        DESC: "No generic AI wrappers here. I operate as a hybrid architect, leveraging AI internally as a relentless coding partner to build scalable, bulletproof systems at lightspeed.",
        CTA: ""
      }
    },
    LAUNCH_TELEMETRY: {
      COUNTDOWN_LABEL: "BETA ACCESS INITIALIZING IN",
      COUNTDOWN_TARGET: "2026-04-01T00:00:00",
      SPOTS_LABEL: "EXCLUSIVE FUNDING SLOTS REMAINING",
      SPOTS_REMAINING: 19,
      SPOTS_TOTAL: 20,
      CTA_URGENCY: "Secure your legacy rate before the grid closes."
    }
  }
};