/* src/config/dashboard/website.ts */
import type { BlueprintPreset, ImagePosition } from '@/app/actions/industries';

export const WEBSITE_DASHBOARD_COPY = {
  HEADER: {
    BADGE: 'HQ SITE CONTROL',
    TITLE: 'MY WEBSITE',
    SUBTITLE:
      'Manage your master industry registry and homepage showcase. Live client builds automatically lead your hero.',
    VIEW_LIVE_BTN: 'View Live Homepage',
  },
  TABS: {
    INDUSTRIES: 'Industries & Hero',
  },
  RADAR: {
    TITLE: 'Showcase Photo Needed',
    BODY_PREFIX: 'You have live client build(s) in',
    BODY_SUFFIX:
      'without an HQ showcase photo yet. Upload your own image so the homepage hero shines without borrowing client photos.',
  },
  FILTERS: {
    ALL: 'All',
    BUILT: 'Built & Live',
    WANTED: 'Featured Wanted',
    OPEN: 'Open Roster',
  },
  PRESETS: [
    { id: 'DEFAULT' as BlueprintPreset, label: 'Standard Services', hint: 'Services, scope items, and quote/policy tabs.' },
    { id: 'Culinary' as BlueprintPreset, label: 'Culinary & Menu', hint: 'Menu categories, varieties, dietary options, and ordering URL.' },
    { id: 'Creative' as BlueprintPreset, label: 'Creative & Portfolio', hint: 'Packages, lookbook flow, deliverables, and travel terms.' },
  ],
  IMAGE_POSITIONS: [
    { id: 'top' as ImagePosition, label: 'Top' },
    { id: 'center' as ImagePosition, label: 'Center' },
    { id: 'bottom' as ImagePosition, label: 'Bottom' },
    { id: 'left' as ImagePosition, label: 'Left' },
    { id: 'right' as ImagePosition, label: 'Right' },
  ],
};