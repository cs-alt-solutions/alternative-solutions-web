/* src/app/portal/page.tsx */
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/utils/supabase';
import {
  ArrowRight,
  Building,
  Sparkles,
  ShieldAlert,
  ArrowLeft,
  Layers,
  LogOut,
} from 'lucide-react';
import { hasPortalAccess, STOREFRONT_LIFECYCLE, StorefrontStatus } from '@/config/lifecycle';
import { PORTAL_COPY } from '@/config/clients/portal';
import { ROUTES } from '@/config/routes';
import { isAdminEmail, resolveStoreLogo } from '@/utils/portal';
import PortalLoader from '@/components/portal/core/PortalLoader';

const WORKSPACE_SELECT =
  'id, business_name, industry_tag, brand_color, status, is_template, logo_url, brand_logo';

export default function PortalTrafficCop() {
  const router = useRouter();
  const [isInitializing, setIsInitializing] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [signedInEmail, setSignedInEmail] = useState<string | null>(null);
  const [storefronts, setStorefronts] = useState<any[]>([]);
  const copy = PORTAL_COPY.trafficCop;

  useEffect(() => {
    const runIntercept = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user?.email) {
        router.push(ROUTES.PUBLIC.LOGIN);
        return;
      }

      const normalizedEmail = user.email.trim().toLowerCase();
      setSignedInEmail(normalizedEmail);
      const adminSession = isAdminEmail(normalizedEmail);
      setIsAdmin(adminSession);

      let combinedRows: any[] = [];

      if (adminSession) {
        const { data, error } = await supabase
          .from('storefronts')
          .select(WORKSPACE_SELECT)
          .order('business_name', { ascending: true });

        if (error) {
          console.error('Traffic Cop Error:', error);
          setIsInitializing(false);
          return;
        }
        combinedRows = data || [];
      } else {
        const [{ data: directStores, error: directErr }, { data: memberLinks }] =
          await Promise.all([
            supabase
              .from('storefronts')
              .select(WORKSPACE_SELECT)
              .ilike('contact_email', normalizedEmail),
            supabase
              .from('workspace_members')
              .select('storefront_id')
              .ilike('member_email', normalizedEmail),
          ]);

        if (directErr) {
          console.error('Traffic Cop Error:', directErr);
          setIsInitializing(false);
          return;
        }

        const directIds = new Set((directStores || []).map((s) => s.id));
        const extraIds = Array.from(
          new Set(
            (memberLinks || [])
              .map((m) => m.storefront_id)
              .filter((id): id is string => Boolean(id) && !directIds.has(id))
          )
        );

        let linkedStores: any[] = [];
        if (extraIds.length > 0) {
          const { data: extraData } = await supabase
            .from('storefronts')
            .select(WORKSPACE_SELECT)
            .in('id', extraIds);
          linkedStores = extraData || [];
        }

        combinedRows = [...(directStores || []), ...linkedStores].sort((a, b) =>
          (a.business_name || '').localeCompare(b.business_name || '')
        );
      }

      const eligibleWorkspaces = combinedRows.filter((store) =>
        adminSession ? !store.is_template : hasPortalAccess(store.status) && !store.is_template
      );

      if (!adminSession && eligibleWorkspaces.length === 1) {
        router.push(ROUTES.PORTAL.OVERVIEW(eligibleWorkspaces[0].id));
        return;
      }

      setStorefronts(eligibleWorkspaces);
      setIsInitializing(false);
    };

    runIntercept();
  }, [router]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push(ROUTES.PUBLIC.LOGIN);
    router.refresh();
  };

  const Watermark = () => (
    <div className="fixed inset-0 pointer-events-none flex items-center justify-center z-0 opacity-[0.07]">
      <img
        src="/logo.png"
        alt="Alternative Solutions Watermark"
        className="w-150 h-150 md:w-250 md:h-250 object-contain grayscale max-w-none"
      />
    </div>
  );

  if (isInitializing) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center relative isolate">
        <Watermark />
        <div className="relative z-10">
          <PortalLoader label={copy.loading} />
        </div>
      </div>
    );
  }

  if (storefronts.length === 0) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center p-6 text-center relative isolate">
        <Watermark />
        <div className="bg-black/40 border border-white/5 rounded-3xl p-12 max-w-lg shadow-2xl backdrop-blur-md relative z-10">
          <Sparkles className="w-12 h-12 text-cyan-500 mx-auto mb-6 opacity-80" />
          <h1 className="text-2xl font-black text-white uppercase tracking-widest mb-4">
            {copy.emptyTitle}
          </h1>
          <p className="text-sm text-slate-400 font-light leading-relaxed mb-8">
            {copy.emptyBody}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href={ROUTES.PUBLIC.HOME}
              className="inline-flex items-center gap-2 px-6 py-3 bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 hover:bg-cyan-500/20 rounded-xl text-xs font-bold uppercase tracking-widest transition-all"
            >
              {copy.returnHome}
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-2 px-5 py-3 bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800 rounded-xl text-xs font-bold uppercase tracking-widest transition-all cursor-pointer"
            >
              <LogOut size={13} /> {PORTAL_COPY.header.signOut}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const gridColsClass =
    storefronts.length === 2
      ? 'grid-cols-1 md:grid-cols-2 max-w-3xl mx-auto'
      : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center p-6 py-12 relative isolate">
      <Watermark />

      <div className="w-full max-w-5xl relative z-10">
        {isAdmin ? (
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8 bg-fuchsia-500/10 border border-fuchsia-500/20 rounded-2xl px-5 py-3">
            <div className="flex items-center gap-2.5 text-fuchsia-400">
              <ShieldAlert size={16} />
              <span className="text-[11px] font-black uppercase tracking-widest">
                {copy.adminBadge}
              </span>
            </div>
            <Link
              href={ROUTES.DASHBOARD.HOME}
              className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-white bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 px-3.5 py-2 rounded-lg transition-colors"
            >
              <ArrowLeft size={12} /> {PORTAL_COPY.header.returnToHq}
            </Link>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3 mb-8 bg-zinc-950/75 border border-white/10 rounded-2xl px-5 py-3 backdrop-blur-md">
            <div className="flex items-center gap-2.5 text-cyan-400 min-w-0">
              <Layers size={15} className="shrink-0" />
              <span className="text-xs text-zinc-300 truncate">
                Signed in as <strong className="text-white font-mono">{signedInEmail}</strong> — all
                of your linked businesses live under one login.
              </span>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-zinc-400 hover:text-white bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 px-3 py-1.5 rounded-lg transition-colors cursor-pointer shrink-0"
            >
              <LogOut size={12} /> {PORTAL_COPY.header.signOut}
            </button>
          </div>
        )}

        <div className="text-center mb-10 animate-in slide-in-from-bottom-4 fade-in duration-500">
          <h1 className="text-3xl md:text-5xl font-black text-white uppercase tracking-tight mb-3">
            {copy.selectTitle}
          </h1>
          <p className="text-xs md:text-sm text-slate-400 font-mono uppercase tracking-widest">
            {isAdmin ? copy.adminSubtitle : copy.selectSubtitle}
          </p>
        </div>

        <div className={`grid gap-5 animate-in slide-in-from-bottom-8 fade-in duration-700 ${gridColsClass}`}>
          {storefronts.map((store) => {
            const lifecycleInfo = STOREFRONT_LIFECYCLE[store.status as StorefrontStatus];
            const badgeStyle =
              lifecycleInfo?.badgeColor ||
              'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
            const badgeLabel = lifecycleInfo?.label || store.status;
            const logo = resolveStoreLogo(store);

            return (
              <Link
                key={store.id}
                href={ROUTES.PORTAL.OVERVIEW(store.id)}
                className="group relative bg-slate-900/40 border border-slate-800 hover:border-cyan-500/50 rounded-2xl p-6 transition-all overflow-hidden shadow-xl hover:shadow-[0_0_30px_rgba(6,182,212,0.1)] flex flex-col h-full"
              >
                <div
                  className="absolute -top-12 -right-12 w-32 h-32 rounded-full blur-[80px] opacity-20 group-hover:opacity-40 transition-opacity"
                  style={{ backgroundColor: store.brand_color || '#06b6d4' }}
                />

                <div className="relative z-10 flex flex-col h-full">
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div className="w-11 h-11 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center shrink-0 overflow-hidden">
                      {logo ? (
                        <img
                          src={logo}
                          alt={store.business_name}
                          className="w-full h-full object-contain p-1"
                        />
                      ) : (
                        <Building className="w-5 h-5 text-slate-400 group-hover:text-cyan-400 transition-colors" />
                      )}
                    </div>

                    <span
                      className={`shrink-0 text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-md border ${badgeStyle}`}
                    >
                      {badgeLabel}
                    </span>
                  </div>

                  <div className="mb-5 pb-5 border-b border-slate-800">
                    <h2 className="text-base font-black text-white tracking-wide leading-snug">
                      {store.business_name}
                    </h2>
                    <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block mt-1">
                      {store.industry_tag || 'Workspace'}
                    </span>
                  </div>

                  <div className="mt-auto flex items-center justify-between text-cyan-500">
                    <span className="text-xs font-bold uppercase tracking-widest">
                      {copy.connectLabel}
                    </span>
                    <ArrowRight
                      size={16}
                      className="group-hover:translate-x-1.5 transition-transform"
                    />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
