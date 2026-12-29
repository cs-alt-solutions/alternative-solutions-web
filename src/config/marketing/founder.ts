/* src/config/marketing/founder.ts */
import { ROUTES } from '../routes';

export const FOUNDER = {
  ABOUT: {
    EYEBROW: 'About · One real human',
    TITLE_1: 'Built slowly and independently',
    TITLE_2: 'on purpose.',
    INTRO:
      'There is no venture-backed boardroom or corporate phone tree behind Alternative Solutions—just me, Courtney, building clean digital foundations for everyday business owners who are tired of getting overcharged or ignored.',
    PILLARS: [
      {
        id: 'knowledge',
        accent: 'cyan' as const,
        eyebrow: 'Knowledge is power — not money',
        title: 'Real-world sense beats investor theory.',
        body: 'Look at how most big tech platforms actually get built: someone with a pile of cash throws money at a problem, and investors who have never lived the day-to-day reality make the final calls. That is why so much business software feels completely disconnected from the humans forced to use it. I did not take the traditional college-to-tech pipeline—growing up, my brain never fit the standard classroom box, and instead of anyone saying "let’s look at this from a different angle," it was treated like I wasn’t getting it. Learning on my own terms taught me that real-world experience beats theory every single time.',
      },
      {
        id: 'behavior',
        accent: 'fuchsia' as const,
        eyebrow: 'Human behavior over hype',
        title: 'My real obsession isn’t code—it’s people.',
        body: 'I pay attention to how humans actually think, why we make the choices we do, and how industries that look completely separate on the surface run on the exact same fundamentals. I take that curiosity, pair it with real-world grit, and build adaptable websites and tools that make sense to everyday owners—so you can actually understand your own systems, own your corner of the internet, and stop handing your reach over to platforms that don’t know you exist.',
      },
    ],
    BOUNDARY: {
      EYEBROW: 'The hard boundary',
      TITLE: 'Respect and integrity are the baseline.',
      QUOTE:
        '“I don’t care if you hand me a $55,000 check. If you treat your people like garbage, I will not build for you. I’d rather struggle than empower a bad leader.”',
      NOTE: 'Good tools should amplify good humans—never bad ones.',
    },
    SNAPSHOT: {
      EYEBROW: 'The short version',
      ITEMS: [
        { label: 'Founder', value: 'Courtney' },
        { label: 'Funding', value: '100% independent · Zero VC money' },
        { label: 'Approach', value: 'Barebones custom code · Zero agency bloat' },
        { label: 'Office crew', value: '5 cats & one opinionated kid' },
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
      'There is no venture-backed boardroom behind Alternative Solutions—just one human building clean, adaptable tools for everyday business owners.',
    THE_HYBRID:
      'I build slowly and independently on purpose—focusing on human behavior, real-world grit, and clean foundational systems.',
    BOX_TAG: 'THE HARD BOUNDARY',
    BOX_QUOTE:
      '"I don\'t care if you hand me a $55,000 check. If you treat your people like garbage, I will not build for you. I\'d rather struggle than empower a bad leader."',
    P3: 'No venture capital, no 12-month traps, and no corporate phone trees.',
    THE_MINDSET_TITLE: 'KNOWLEDGE OVER MONEY',
    THE_MINDSET: 'Real-world experience beats theory every single time.',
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