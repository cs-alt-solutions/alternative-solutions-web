/* src/config/plans.ts */

export interface SubscriptionPlan {
  id: string;
  name: string;
  price: string;
  period?: string;
  badge?: string;
  ctaLabel?: string;
  highlight?: boolean;
  stripeLink: string;
  description: string;
  features: string[];
}

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'standard',
    name: 'The Foundation',
    price: '$5',
    period: '/mo',
    badge: 'Most Popular to Start',
    ctaLabel: 'Start With $5/mo',
    highlight: true,
    stripeLink: 'https://support.alternativesolutions.io/b/standard_5',
    description:
      'Everything you need to get off rented social land and look legit online today.',
    features: [
      'Custom-built website tailored to your business (not a DIY blank canvas).',
      'Fast, secure managed hosting on your alternativesolutions.io link.',
      'Private Client Portal with your Media Drop Vault & Easy Live Editor.',
      'Never-Expire Branded QR Studio for business cards, menus & signage.',
      'Direct customer lead routing + real human support.',
    ],
  },
  {
    id: 'professional',
    name: 'The Pro',
    price: '$15',
    period: '/mo',
    badge: 'Your Own .com',
    ctaLabel: 'Start With $15/mo',
    highlight: false,
    stripeLink: 'https://support.alternativesolutions.io/b/professional_15',
    description:
      'Ready to put your own custom web address on your trucks, shirts, and business cards.',
    features: [
      'Everything included in The Foundation plan.',
      'Custom domain connection (yourbusiness.com — you always buy & own your name).',
      '100% hands-off DNS wiring & automatic SSL security handled for you.',
      'Seamless QR forwarding so anything you already printed never breaks.',
      'Priority support as your business expands.',
    ],
  },
];