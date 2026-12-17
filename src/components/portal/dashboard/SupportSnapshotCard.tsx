/* src/components/portal/dashboard/SupportSnapshotCard.tsx */
import React from 'react';
import Link from 'next/link';
import { LifeBuoy } from 'lucide-react';
import { PORTAL_COPY } from '@/config/clients/portal';
import { ROUTES } from '@/config/routes';

interface SnapshotTicket {
  id: string;
  category: string;
  topic: string;
  status: string;
}

interface SupportSnapshotCardProps {
  clientId: string;
  tickets: SnapshotTicket[];
}

function getCategoryAccent(category: string): string {
  if (category === 'Business Update') return 'text-emerald-400';
  if (category === 'Storefront Update' || category === 'Staging Review') return 'text-cyan-400';
  return 'text-fuchsia-400';
}

export default function SupportSnapshotCard({ clientId, tickets }: SupportSnapshotCardProps) {
  const copy = PORTAL_COPY.dashboard;

  return (
    <div className="bg-zinc-950/80 border border-white/5 rounded-3xl p-6 flex flex-col shadow-xl backdrop-blur-sm flex-1">
      <div className="flex items-center justify-between mb-5 pb-4 border-b border-white/5">
        <div className="flex items-center gap-3">
          <LifeBuoy size={16} className="text-fuchsia-400" />
          <h2 className="text-sm font-bold text-white uppercase tracking-widest">
            {copy.supportDeskTitle}
          </h2>
        </div>
        <Link
          href={ROUTES.PORTAL.SUPPORT(clientId)}
          className="text-[10px] font-bold text-fuchsia-400 uppercase tracking-widest hover:text-fuchsia-300 transition-colors"
        >
          {copy.viewAll}
        </Link>
      </div>

      <div className="space-y-3 flex-1 flex flex-col justify-center">
        {tickets.length === 0 ? (
          <Link
            href={ROUTES.PORTAL.SUPPORT(clientId)}
            className="text-center py-10 border border-dashed border-zinc-800/70 hover:border-fuchsia-500/30 rounded-2xl bg-zinc-900/20 flex flex-col items-center justify-center gap-2 transition-colors"
          >
            <p className="text-xs text-zinc-400 font-mono uppercase tracking-widest">
              {copy.inboxZero}
            </p>
            <span className="text-[10px] text-fuchsia-400 font-bold uppercase tracking-widest">
              {copy.inboxZeroCta} &rarr;
            </span>
          </Link>
        ) : (
          tickets.map((t) => (
            <Link
              href={ROUTES.PORTAL.SUPPORT(clientId)}
              key={t.id}
              className="flex items-center justify-between p-3.5 bg-black/40 border border-white/5 rounded-2xl hover:border-zinc-700 transition-colors cursor-pointer group"
            >
              <div className="flex-1 min-w-0 pr-3">
                <span
                  className={`text-[9px] font-black uppercase tracking-widest block mb-0.5 ${getCategoryAccent(t.category)}`}
                >
                  {t.category}
                </span>
                <p className="text-xs font-bold text-white truncate">{t.topic}</p>
              </div>
              <span
                className={`shrink-0 text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded border ${
                  t.status === 'OPEN'
                    ? 'bg-amber-500/10 text-amber-500 border-amber-500/20'
                    : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                }`}
              >
                {t.status === 'OPEN' ? copy.ticketInReview : copy.ticketResolved}
              </span>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
