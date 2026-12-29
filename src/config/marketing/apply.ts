/* src/config/marketing/apply.ts */
import { ROUTES } from '../routes';

export const APPLY_PAGE = {
  EYEBROW: 'Start your build · $0 due today',
  TITLE_1: 'Ready to own your',
  TITLE_2: 'corner of the internet?',
  SUBHEAD:
    'Here is exactly how this works—no hidden invoices, no surprise subscriptions, and zero corporate runaround. Read the quick breakdown below, then take two minutes to tell me about your business.',
  JUMP_CTA: 'Skip to the 2-minute application',
  REASSURANCE: [
    '$0 due today to apply',
    '$5/mo (or $15/mo with your own .com) once approved',
    'No contracts · Cancel anytime',
  ],
  STEPS_LABEL: 'Before you apply · How it actually works',
  STEPS: [
    {
      num: '01',
      title: 'Quick 2-minute apply',
      desc: 'Fill out the form below, drop your socials or photos, and hit submit. Nothing is charged today.',
    },
    {
      num: '02',
      title: 'Personal review & portal unlock',
      desc: 'I review every application personally within 3 business days. Once approved, I unlock your private Client Portal and you activate your $5/mo or $15/mo tier.',
    },
    {
      num: '03',
      title: 'I build, you review',
      desc: 'I do the heavy lifting and send you a private live preview link so you can test it on your phone and dial in any tweaks until it feels right.',
    },
    {
      num: '04',
      title: 'Go live & hold the keys',
      desc: 'Launch fast. Update text, hours, and photos anytime yourself inside your portal—or drop an update request into my queue. Cancel whenever you want.',
    },
  ],
  HUMAN_NOTE: {
    EYEBROW: 'One real human · Honest pace',
    TITLE: 'No chatbots. No phone trees. No corporate fluff.',
    BODY: 'You are working directly with me—Courtney—not a 24/7 call center. Self-serve updates in your portal happen immediately, and hands-off edit requests move through my real human build queue.',
    TECH_PROMPT: 'Want your tech friend to check the stack first?',
    TECH_CTA: 'See under the hood',
    TECH_LINK: ROUTES.PUBLIC.UNDER_THE_HOOD,
  },
  FORM_HEADER: {
    EYEBROW: 'Application',
    TITLE: 'Tell me about your business.',
    SUBHEAD: 'Takes about two minutes. No credit card required.',
  },
};