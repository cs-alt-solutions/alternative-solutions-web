/* src/components/dashboard/overview/PlatformTrackerPanel.tsx */
import React from 'react';
import { Github, Triangle, Database, ExternalLink, Activity, CreditCard } from 'lucide-react';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';

export default function PlatformTrackerPanel({ copy }: { copy: any }) {
  const platforms = [
    {
      id: 'vercel',
      name: copy?.PLATFORMS?.VERCEL || 'Vercel',
      icon: Triangle,
      status: 'Live',
      detail: 'alternativesolutions.io',
      link: 'https://vercel.com/',
    },
    {
      id: 'supabase',
      name: copy?.PLATFORMS?.SUPABASE || 'Supabase',
      icon: Database,
      status: 'Pro Plan',
      detail: 'Operational',
      link: 'https://supabase.com/dashboard',
    },
    {
      id: 'stripe',
      name: 'Stripe',
      icon: CreditCard,
      status: 'Active',
      detail: 'Webhooks 200 OK',
      link: 'https://dashboard.stripe.com/',
    },
    {
      id: 'github',
      name: copy?.PLATFORMS?.GITHUB || 'GitHub',
      icon: Github,
      status: 'Synced',
      detail: 'alternative-solutions-web',
      link: 'https://github.com/cs-alt-solutions',
    },
  ];

  return (
    <div className={DASHBOARD_UI.PANEL}>
      <div className={DASHBOARD_UI.PANEL_HEADER}>
        <div className="flex items-center gap-2">
          <Activity size={15} className="text-emerald-400" />
          <h3 className={DASHBOARD_UI.TEXT.SECTION_TITLE}>{copy?.TITLE || 'Tech Status'}</h3>
        </div>
        <span className={`${DASHBOARD_UI.TEXT.META} uppercase tracking-widest text-zinc-500`}>
          All Systems OK
        </span>
      </div>

      <div className={DASHBOARD_UI.LIST}>
        {platforms.map((p) => (
          <a
            key={p.id}
            href={p.link}
            target="_blank"
            rel="noreferrer"
            className={DASHBOARD_UI.LIST_ROW}
          >
            <div className="flex items-center gap-3 min-w-0">
              <p.icon size={15} className="text-zinc-400 group-hover:text-cyan-400 transition-colors shrink-0" />
              <div className="min-w-0">
                <div className={`${DASHBOARD_UI.TEXT.BODY} group-hover:text-white transition-colors truncate`}>
                  {p.name}
                </div>
                <div className={`${DASHBOARD_UI.TEXT.META} text-zinc-500 truncate`}>{p.detail}</div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0 ml-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-400">
                {p.status}
              </span>
              <ExternalLink size={13} className="text-zinc-600 group-hover:text-zinc-300 transition-colors" />
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}