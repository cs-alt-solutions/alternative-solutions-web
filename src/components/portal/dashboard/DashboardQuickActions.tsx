/* src/components/portal/dashboard/DashboardQuickActions.tsx */
import React from 'react';
import Link from 'next/link';
import { ArrowRight, CreditCard, FileUp, Share2, Store } from 'lucide-react';
import { PORTAL_COPY } from '@/config/clients/portal';
import { ROUTES } from '@/config/routes';

export default function DashboardQuickActions({ clientId }: { clientId: string }) {
  const tiles = [
    {
      href: ROUTES.PORTAL.STOREFRONT(clientId),
      label: PORTAL_COPY.nav.storefront,
      icon: Store,
      hoverBorder: 'hover:border-cyan-500/30',
      iconWrap: 'bg-cyan-500/10 text-cyan-400',
      arrowHover: 'group-hover:text-cyan-400',
    },
    {
      href: ROUTES.PORTAL.VAULT(clientId),
      label: PORTAL_COPY.nav.vault,
      icon: FileUp,
      hoverBorder: 'hover:border-amber-500/30',
      iconWrap: 'bg-amber-500/10 text-amber-400',
      arrowHover: 'group-hover:text-amber-400',
    },
    {
      href: ROUTES.PORTAL.NETWORK(clientId),
      label: PORTAL_COPY.nav.network,
      icon: Share2,
      hoverBorder: 'hover:border-fuchsia-500/30',
      iconWrap: 'bg-fuchsia-500/10 text-fuchsia-400',
      arrowHover: 'group-hover:text-fuchsia-400',
    },
    {
      href: ROUTES.PORTAL.BILLING(clientId),
      label: PORTAL_COPY.nav.billing,
      icon: CreditCard,
      hoverBorder: 'hover:border-emerald-500/30',
      iconWrap: 'bg-emerald-500/10 text-emerald-400',
      arrowHover: 'group-hover:text-emerald-400',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {tiles.map((tile) => (
        <Link
          key={tile.href}
          href={tile.href}
          className={`bg-zinc-950/80 border border-white/5 ${tile.hoverBorder} rounded-2xl p-4 flex items-center justify-between group transition-all shadow-md backdrop-blur-sm`}
        >
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-lg ${tile.iconWrap}`}>
              <tile.icon size={16} />
            </div>
            <span className="text-xs font-bold text-white uppercase tracking-widest">
              {tile.label}
            </span>
          </div>
          <ArrowRight
            size={14}
            className={`text-zinc-600 ${tile.arrowHover} group-hover:translate-x-1 transition-all`}
          />
        </Link>
      ))}
    </div>
  );
}