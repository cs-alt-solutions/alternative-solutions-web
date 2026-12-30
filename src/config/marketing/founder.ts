/* src/config/marketing/founder.ts */
import { ROUTES } from '../routes';

export interface FounderPillar {
  id: string;
  number: string;
  accent: 'cyan' | 'fuchsia' | 'emerald';
  eyebrow: string;
  title: string;
  asideNote?: string;
  paragraphs: string[];
  steps?: { label: string; detail: string }[];
  statHighlight?: { value: string; text: string };
  chips?: string[];
  closingLine?: string;
}

export const FOUNDER = {
  ABOUT: {
    EYEBROW: 'About · One real human',
    TITLE_1: 'Spoiler alert: running a business doesn’t have to feel like',
    TITLE_2: 'permanent survival mode.',
    INTRO:
      'Look, shit happens. Running your own thing is messy, unpredictable, and definitely comes with days where you want to slam your laptop shut and pretend none of it exists until tomorrow. That part is normal.',
    PILLARS: [
      {
        id: 'connected',
        number: '01',
        accent: 'cyan',
        eyebrow: 'The real problem',
        title: 'Most of the chaos isn’t your fault.',
        paragraphs: [
          'Everybody is so busy just trying to survive the daily grind that nobody notices how connected everything already is. Smart tools, clean workflows, and common-sense ideas from totally different industries are sitting right next to each other, ready to work together.',
          'Instead, big tech hands you six disconnected apps, charges you $30+ a month, and leaves you arguing with a support chat at midnight. Yeah, hard pass.',
        ],
      },
      {
        id: 'human-nerd',
        number: '02',
        accent: 'fuchsia',
        eyebrow: 'Human-behavior nerd',
        title: 'I never fit in just one lane.',
        asideNote:
          'Side note: yes, I say "human" instead of "people." It’s just a Courtney thing—I genuinely like the word better.',
        paragraphs: [
          'Standard classrooms and my differently wired brain were never best friends—and honestly, rigid 9-to-5s weren’t much different. When a workplace insists on doing things the hard way "just because that’s how it’s always been done" and refuses to adapt, I don’t stay stuck.',
        ],
        steps: [
          { label: 'Learn fast', detail: 'Step into an operation and map how every piece actually moves.' },
          { label: 'Spot the friction', detail: 'Find five cleaner ways to fix the broken bottlenecks slowing everyone down.' },
          { label: 'Carry it forward', detail: 'Take everything I mastered and put it to work somewhere better.' },
        ],
        statHighlight: {
          value: '90%',
          text: 'of what I build—and how I build it—comes straight from lived, real-world experience across industries.',
        },
        closingLine:
          'Knowledge is power, and finally understanding how my brain operates turned all of those paths into the exact reason I can step into almost any business, spot the connections everyone else misses, and build systems that actually make life easier.',
      },
      {
        id: 'one-human',
        number: '03',
        accent: 'emerald',
        eyebrow: 'Zero corporate BS',
        title: 'One real human in your corner.',
        paragraphs: [
          'Alternative Solutions is just me—Courtney—building independently on coffee, sarcasm, and an unapologetic belief that running a business should actually feel good.',
        ],
        chips: [
          'Zero outside investors',
          'Zero endless phone trees',
          'Zero $3,000 gatekeeping',
        ],
        closingLine:
          'Just clean, connected tools that grow with you—so you can step out of survival mode and actually enjoy what you’re building.',
      },
    ] as FounderPillar[],
    SNAPSHOT: {
      EYEBROW: 'The short version',
      STATUS: 'Independent · Real human',
      ITEMS: [
        { label: 'Founder', value: 'Courtney' },
        { label: 'Funding', value: '100% independent · Zero VC money' },
        { label: 'Primary fuel', value: 'Coffee, curiosity & sarcasm' },
        { label: 'Approach', value: 'Barebones custom code · Zero agency bloat' },
        { label: 'Office crew', value: '5 cats & one opinionated kid' },
      ],
    },
    BOUNDARY: {
      EYEBROW: 'The ground rules',
      TITLE: 'Three non-negotiables.',
      TITLE_1: 'Three',
      TITLE_2: 'non-negotiables.',
      SUBHEAD: 'Keep it honest, keep it human, and nobody gets locked into anything they hate.',
      BUBBLES: [
        {
          id: 'good-humans',
          accent: 'fuchsia' as const,
          title: 'Good humans only',
          desc: 'Respect and integrity are the baseline. If you treat your team or your customers like garbage, I’m not the builder for you—good tools should amplify good humans.',
        },
        {
          id: 'zero-hostage',
          accent: 'cyan' as const,
          title: 'Zero gatekeeping or hostage tech',
          desc: 'No holding your domain hostage, no hiding behind confusing tech jargon to keep you dependent, and no contracts trapping you if you ever want to walk away.',
        },
        {
          id: 'human-pace',
          accent: 'emerald' as const,
          title: 'Real-human pace',
          desc: 'Built around real life—not 24/7 hustle-culture guilt. Honest communication, clean systems you actually understand, and tools meant to make your day lighter.',
        },
      ],
    },
    CLOSER: {
      TITLE: 'Want a real website from someone who actually gives a damn?',
      PRIMARY_CTA: 'Start your build',
      PRIMARY_LINK: ROUTES.PUBLIC.STOREFRONTS.APPLY,
      SECONDARY_CTA: 'See what’s under the hood',
      SECONDARY_LINK: ROUTES.PUBLIC.UNDER_THE_HOOD,
    },
  },

  // Legacy keys preserved so any older imports never break TypeScript
  HEADER: { TAG: 'ABOUT', TITLE_1: 'BUILT BY', TITLE_2: 'A HUMAN.' },
  CONTENT: {
    INTRO:
      'Running a business doesn’t have to feel like permanent survival mode.',
    THE_HYBRID:
      'I build clean, connected websites independently—powered by lived real-world experience, curiosity, and zero corporate nonsense.',
    BOX_TAG: 'GOOD HUMANS ONLY',
    BOX_QUOTE:
      'Respect and integrity are the baseline. Good tools should amplify good humans.',
    P3: 'No venture capital, no 12-month traps, and no corporate phone trees.',
    THE_MINDSET_TITLE: 'KNOWLEDGE IS POWER',
    THE_MINDSET: 'Real-world experience beats investor theory every single time.',
    NEURO_LINK_TEXT: '',
    NEURO_LINK_URL: '',
  },
  STATS: {
    TITLE: 'THE SHORT VERSION',
    ROLE: 'Founder',
    CLASS: 'Independent',
    WIRING: 'Human-First',
    FUEL: 'Coffee & Sarcasm',
    CO_WORKERS: '5 Cats & an Opinionated Kid',
  },
  FOOTER: { TITLE: 'Ready to build something real?', CTA: 'Start Your Build' },
};