/* src/components/portal/core/theme.ts */
export const PORTAL_THEMES = {
  client: {
    badge: 'ACTIVE CLIENT',
    bg: 'bg-cyan-500/10',
    solidBg: 'bg-cyan-500',
    dotBg: 'bg-cyan-400',
    text: 'text-cyan-400',
    border: 'border-cyan-500/20',
    hoverText: 'hover:text-cyan-400',
    groupHoverText: 'group-hover:text-cyan-400',
    groupHoverBorder: 'group-hover:border-cyan-500/30',
  },
  beta: {
    badge: 'BETA PARTNER',
    bg: 'bg-amber-500/10',
    solidBg: 'bg-amber-500',
    dotBg: 'bg-amber-400',
    text: 'text-amber-400',
    border: 'border-amber-500/20',
    hoverText: 'hover:text-amber-400',
    groupHoverText: 'group-hover:text-amber-400',
    groupHoverBorder: 'group-hover:border-amber-500/30',
  },
  internal: {
    badge: 'INTERNAL STAFF',
    bg: 'bg-fuchsia-500/10',
    solidBg: 'bg-fuchsia-500',
    dotBg: 'bg-fuchsia-400',
    text: 'text-fuchsia-400',
    border: 'border-fuchsia-500/20',
    hoverText: 'hover:text-fuchsia-400',
    groupHoverText: 'group-hover:text-fuchsia-400',
    groupHoverBorder: 'group-hover:border-fuchsia-500/30',
  },
} as const;

export type PortalTier = keyof typeof PORTAL_THEMES;
export type PortalTheme = (typeof PORTAL_THEMES)[PortalTier];

export function getPortalTheme(clientId?: string, tierOverride?: PortalTier): PortalTheme {
  if (tierOverride && PORTAL_THEMES[tierOverride]) {
    return PORTAL_THEMES[tierOverride];
  }
  let tier: PortalTier = 'client';
  if (clientId === 'luckystrike') tier = 'beta';
  if (clientId === 'division') tier = 'internal';
  return PORTAL_THEMES[tier];
}