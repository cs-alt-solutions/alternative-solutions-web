/* src/components/dashboard/overview/PlatformTrackerPanel.tsx */
import React from 'react';
import { Github, Triangle, Database, ExternalLink, Activity, CreditCard } from 'lucide-react';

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
    <div className="bg-zinc-950/60 border border-zinc-800/70 rounded-2xl p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Activity size={14} className="text-emerald-400" />
          <h3 className="text-[11px] font-black text-white uppercase tracking-widest">
            {copy?.TITLE || 'Tech Status'}
          </h3>
        </div>
        <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest">
          All Systems OK
        </span>
      </div>

      <div className="divide-y divide-zinc-800/60">
        {platforms.map((p) => (
          <a
            key={p.id}
            href={p.link}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between py-2.5 first:pt-1 last:pb-0 group"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <p.icon size={14} className="text-zinc-400 group-hover:text-cyan-400 transition-colors shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-semibold text-zinc-200 group-hover:text-white transition-colors truncate">
                  {p.name}
                </div>
                <div className="text-[10px] font-mono text-zinc-500 truncate">
                  {p.detail}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0 ml-2">
              <span className="text-[9px] font-mono uppercase tracking-wider text-emerald-400">
                {p.status}
              </span>
              <ExternalLink size={12} className="text-zinc-600 group-hover:text-zinc-300 transition-colors" />
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}