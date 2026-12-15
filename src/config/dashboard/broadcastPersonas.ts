/* src/config/dashboard/broadcastPersonas.ts */

export interface EmailPreviewPersona {
  id: string;
  label: string;
  businessName: string;
  clientName: string;
  email: string;
  slug: string;
  socials: string;
  isFake?: boolean;
}

export const FAKE_PREVIEW_PERSONAS: EmailPreviewPersona[] = [
  {
    id: 'fake-cosmic-waffle',
    label: 'Cosmic Waffle Co. (Test)',
    businessName: 'Cosmic Waffle Co.',
    clientName: 'Sam Rivera',
    email: 'sam@cosmicwaffle.test',
    slug: 'cosmic-waffle-co',
    socials: '@cosmicwaffleco · facebook.com/cosmicwaffleco',
    isFake: true,
  },
  {
    id: 'fake-neon-cactus',
    label: 'Neon Cactus Goods (Test)',
    businessName: 'Neon Cactus Goods',
    clientName: 'Maya Chen',
    email: 'maya@neoncactus.test',
    slug: 'neon-cactus-goods',
    socials: '@neoncactusgoods · instagram.com/neoncactusgoods',
    isFake: true,
  },
  {
    id: 'fake-midnight-wrench',
    label: 'Midnight Wrench Garage (Test)',
    businessName: 'Midnight Wrench Garage',
    clientName: 'Devon Brooks',
    email: 'devon@midnightwrench.test',
    slug: 'midnight-wrench',
    socials: '@midnightwrenchva',
    isFake: true,
  },
];

export function formatPreviewSubject(templateSubject: string, businessName: string): string {
  return templateSubject.replace(/\{businessName\}/g, businessName);
}