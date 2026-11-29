/* src/config/plans.ts */

export interface SubscriptionPlan {
  id: string;
  name: string;
  price: string;
  period?: string;
  stripeLink: string;
  description: string;
  features: string[];
}

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'standard',
    name: 'The Standard',
    price: '$5',
    period: '/mo',
    stripeLink: 'https://support.alternativesolutions.io/b/standard_5',
    description: 'Your custom storefront live on the Alternative Solutions grid—zero DIY builders, zero maintenance.',
    features: [
      'Custom-built site tailored to your industry (menus, portfolios, FAQs, schedules & hubs).',
      'Private Client Portal with Media Vault & built-in QR Code Studio.',
      'Direct lead capture wired straight to your inbox.',
      'Lightning-fast hosting, security updates & your spot on the live directory.'
    ]
  },
  {
    id: 'professional',
    name: 'The Professional',
    price: '$15',
    period: '/mo',
    stripeLink: 'https://support.alternativesolutions.io/b/professional_15',
    description: 'Everything in Standard, wired directly to your own custom .com web address.',
    features: [
      'Everything included in The Standard plan.',
      'Guided help securing your custom .com domain.',
      '100% hands-off DNS wiring & SSL security managed for you.',
      'Ongoing architecture management as your business grows.'
    ]
  }
];