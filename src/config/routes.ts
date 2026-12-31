/* src/config/routes.ts */
export const ROUTES = {
  // PUBLIC MARKETING & FRONTEND
  PUBLIC: {
    HOME: '/',
    FOUNDER: '/founder',
    UNDER_THE_HOOD: '/under-the-hood',
    PRICING: '/#pricing',
    LOGIN: '/login',
    STOREFRONTS: {
      ROOT: '/storefronts',
      APPLY: '/storefronts/apply',
    },
    PRODUCTS: {
      ROOT: '/products',
      SHIFT_STUDIO: '/products/shift-studio',
    },

    // Clean aliases mapped directly to your real folders (zero redirects)
    LIVE_WORK: '/storefronts',
    ABOUT: '/founder',
    START: '/storefronts/apply',
  },

  // COMMAND CENTER (INTERNAL DASHBOARD)
  DASHBOARD: {
    HOME: '/dashboard',
    WEBSITE: '/dashboard/website',
    TASKS: '/dashboard/tasks',
    STOREFRONTS: '/dashboard/storefronts',
    STRATEGY: '/dashboard/strategy',
    ANALYTICS: '/dashboard/analytics',
    SUPPORT_DESK: '/dashboard/support-desk',
    DIRECTORY: '/dashboard/members',
    LEDGER: '/dashboard/ledger',
    INFRASTRUCTURE: '/dashboard/infrastructure',
    FOUNDATION: '/dashboard/foundation',
    ECOSYSTEM: '/dashboard/ecosystem',
    CLIENTS: '/dashboard/clients',
    BROADCAST: '/dashboard/broadcast',
    BETA_COMMAND: '/dashboard/beta-command',
    SETTINGS: '/dashboard/settings',

    STOREFRONT: (id: string) => `/dashboard/storefronts/${id}`,
    STOREFRONT_APPLICATION: (appId: string) => `/dashboard/storefronts?application=${appId}`,
    STRATEGY_BOARD: (id: string) => `/dashboard/strategy/${id}`,
    PROJECT: (id: string) => `/dashboard/project/${id}`,
    CLIENT_HQ: (clientId: string) => `/dashboard/clients/${clientId}`,
    CAMPAIGN: (id: string) => `/dashboard/foundation/campaign/${id}`,
  },

  // CLIENT-FACING PORTALS
  PORTAL: {
    ROOT: '/portal',
    OVERVIEW: (clientId: string) => `/portal/${clientId}`,
    STOREFRONT: (clientId: string) => `/portal/${clientId}/storefront`,
    VAULT: (clientId: string) => `/portal/${clientId}/vault`,
    NETWORK: (clientId: string) => `/portal/${clientId}/network`,
    TOOLS: (clientId: string) => `/portal/${clientId}/prototypes`,
    PROTOTYPES: (clientId: string) => `/portal/${clientId}/prototypes`,
    BILLING: (clientId: string) => `/portal/${clientId}/billing`,
    SUPPORT: (clientId: string) => `/portal/${clientId}/support`,
    SETTINGS: (clientId: string) => `/portal/${clientId}/settings`,
  },

  // LEGACY / SANDBOX ENVIRONMENTS
  SANDBOX: {
    ROOT: (clientId: string) => `/sandbox/${clientId}`,
  },
};