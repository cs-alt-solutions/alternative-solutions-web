/* src/components/portal/billing-plans/domain-concierge/builderGuides.ts */
import type { BuilderGuide } from './types';

export const OLD_BUILDER_GUIDES: BuilderGuide[] = [
  {
    id: 'weebly',
    label: 'Weebly / Square',
    loginLabel: 'Open Weebly',
    loginUrl: 'https://www.weebly.com/login',
    steps: [
      'Navigate to Website > Domains and click your active domain.',
      'Toggle off the Registrar Lock.',
      'Copy your Auth Code (save this in case you transfer later).',
      'Under Destination, click Edit site destination.',
      'Select Disconnect from my current site and hit Save.',
    ],
  },
  {
    id: 'wix',
    label: 'Wix',
    loginLabel: 'Open Wix',
    loginUrl: 'https://users.wix.com/signin',
    steps: [
      'Go to Settings > Website Settings > Manage Domain.',
      'To grab your transfer code, click Transfer Away from Wix and check your email for the Auth/EPP code.',
      'Click the three dots (More Actions) next to your domain.',
      'Select Disconnect.',
    ],
  },
  {
    id: 'squarespace',
    label: 'Squarespace',
    loginLabel: 'Open Squarespace',
    loginUrl: 'https://account.squarespace.com/',
    steps: [
      'Go to Settings > Domains and click your custom domain.',
      'Scroll down and uncheck Lock Domain.',
      'Copy the Transfer Authentication Code at the bottom of the page.',
      'Click Disconnect Domain.',
    ],
  },
  {
    id: 'godaddy',
    label: 'GoDaddy Website Builder',
    loginLabel: 'Open GoDaddy',
    loginUrl: 'https://sso.godaddy.com/',
    steps: [
      'Go to your Domain Portfolio and select your domain.',
      'Toggle off the Domain Lock.',
      'Click Transfer to Another Registrar if you want to save your Authorization Code.',
      'Go back to your Website Builder settings and select Unpublish or unassign the domain.',
    ],
  },
  {
    id: 'wordpress',
    label: 'WordPress.com',
    loginLabel: 'Open WordPress',
    loginUrl: 'https://wordpress.com/log-in',
    steps: [
      'Go to Upgrades > Domains in the left sidebar and click your custom domain.',
      'Toggle off the Transfer Lock.',
      'Request your Auth Code (Transfer Code) to save for later.',
      'Click Make Primary on your free .wordpress.com address to detach your custom domain.',
    ],
  },
  {
    id: 'other',
    label: 'Something Else',
    steps: [
      "Log into your old builder's dashboard and open the Domains or Settings tab.",
      'Turn off Domain Lock or Registrar Lock if you plan to move registrars.',
      'Copy your Authorization (Auth) Code so you hold the keys to your domain.',
      'Disconnect, unassign, or release the domain from your old site so DNS records can be updated.',
    ],
  },
];