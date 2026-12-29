/* src/config/marketing/global.ts */
import { ROUTES } from '../routes';

export const NAV = {
  BRAND: 'Alternative Solutions',
  LIVE_WORK: 'Client Sites',
  PRICING: 'Pricing',
  ABOUT: 'About',
  START: 'Start Your Build',
  PORTAL: 'Portal',
  UNDER_THE_HOOD: 'Under the Hood',

  // Legacy aliases kept intact so older subpages never break
  ECOSYSTEM: 'The Ecosystem',
  STORY: 'About',
  STOREFRONTS: 'Client Sites',
  WORKSPACE: 'Client Portal',
  BETA_CENTER: 'Start Your Build',
};

export const GLOBAL_FOOTER = {
  LEGAL_ENTITY: 'Alternative Solutions I/O LLC. All rights reserved.',
  TAGLINE: 'Built by a Human.',
  LINKS: {
    START: 'Start Your Build',
    ABOUT: 'About',
    UNDER_THE_HOOD: 'Under the Hood',
    PORTAL: 'Client Portal',
    TERMS: 'Terms of Service',
    PRIVACY: 'Privacy Policy',
    DISCLAIMER: 'Disclaimer',
  },
  CTA: {
    TITLE: 'READY TO OWN YOUR CORNER OF THE INTERNET?',
    DESC: 'Custom-built websites for $5/mo with zero contracts, zero agency bloat, and one real human in your corner.',
    BTN_TEXT: 'START YOUR BUILD',
    LINK: ROUTES.PUBLIC.STOREFRONTS.APPLY,
  },
};

export const GATEWAY = {
  TITLE: 'WELCOME',
  SUBTITLE: 'Select your workspace entry point.',
  CLIENT: {
    TITLE: 'Client Portal',
    DESC: 'Step into your custom-built workspace.',
  },
  MASTER: {
    TITLE: 'Team Access',
    DESC: 'Head back to the drafting table.',
  },
};