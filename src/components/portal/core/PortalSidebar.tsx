/* src/components/portal/core/PortalSidebar.tsx */
'use client';

import { useState, useEffect } from 'react';
import {
  Briefcase,
  MessageSquare,
  TerminalSquare,
  Menu,
  X,
  ArrowLeft,
  Store,
  FileUp,
  Share2,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { supabase } from '@/utils/supabase';
import { PORTAL_COPY } from '@/config/clients/portal';
import { ROUTES } from '@/config/routes';
import { hasPortalAccess } from '@/config/lifecycle';
import { isAdminEmail, parseAdminReplies, resolveStoreLogo } from '@/utils/portal';
import { getPortalTheme } from './theme';

export default function PortalSidebar({ clientId }: { clientId: string }) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [showSwitchWorkspace, setShowSwitchWorkspace] = useState(false);
  const [hasUnreadSupport, setHasUnreadSupport] = useState(false);
  const [brandData, setBrandData] = useState<{ logo: string | null; name: string }>({
    logo: null,
    name: PORTAL_COPY.sidebar.title,
  });
  const currentTheme = getPortalTheme(clientId);

  useEffect(() => {
    let cancelled = false;

    const initSidebar = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!cancelled && user?.email) {
        const normalizedEmail = user.email.trim().toLowerCase();

        if (isAdminEmail(normalizedEmail)) {
          setShowSwitchWorkspace(true);
        } else {
          const [{ data: directWorkspaces }, { data: memberLinks }] = await Promise.all([
            supabase
              .from('storefronts')
              .select('id, status, is_template')
              .ilike('contact_email', normalizedEmail),
            supabase
              .from('workspace_members')
              .select('storefront_id')
              .ilike('member_email', normalizedEmail),
          ]);

          const directIds = new Set((directWorkspaces || []).map((s) => s.id));
          const linkedIds = Array.from(
            new Set(
              (memberLinks || [])
                .map((m) => m.storefront_id)
                .filter((id): id is string => Boolean(id) && !directIds.has(id))
            )
          );

          let linkedWorkspaces: Array<{ id: string; status: string | null; is_template: boolean | null }> = [];
          if (linkedIds.length > 0) {
            const { data: extraStores } = await supabase
              .from('storefronts')
              .select('id, status, is_template')
              .in('id', linkedIds);
            linkedWorkspaces = extraStores || [];
          }

          const allWorkspaces = [...(directWorkspaces || []), ...linkedWorkspaces];
          const activeCount = allWorkspaces.filter(
            (s) => hasPortalAccess(s.status) && !s.is_template
          ).length;

          if (!cancelled) {
            setShowSwitchWorkspace(activeCount > 1);
          }
        }
      }

      const { data: store } = await supabase
        .from('storefronts')
        .select('business_name, logo_url, brand_logo')
        .eq('id', clientId)
        .single();

      if (!cancelled && store) {
        setBrandData({
          logo: resolveStoreLogo(store),
          name: store.business_name || PORTAL_COPY.sidebar.title,
        });
      }
    };

    const fetchUnreadStatus = async () => {
      const { data } = await supabase
        .from('support_tickets')
        .select('admin_reply, created_at')
        .eq('storefront_id', clientId)
        .eq('status', 'OPEN')
        .not('admin_reply', 'is', null);

      if (!cancelled && data) {
        const hasUnread = data.some((ticket) =>
          parseAdminReplies(ticket.admin_reply, ticket.created_at).some((r) => !r.read)
        );
        setHasUnreadSupport(hasUnread);
      }
    };

    initSidebar();
    fetchUnreadStatus();

    const channel = supabase
      .channel(`sidebar-notifications-${clientId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'support_tickets',
          filter: `storefront_id=eq.${clientId}`,
        },
        () => {
          fetchUnreadStatus();
        }
      )
      .subscribe();

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
  }, [clientId]);

  const navItems = [
    { id: 'nav-dashboard', name: PORTAL_COPY.nav.dashboard, icon: TerminalSquare, href: ROUTES.PORTAL.OVERVIEW(clientId) },
    { id: 'nav-storefront', name: PORTAL_COPY.nav.storefront, icon: Store, href: ROUTES.PORTAL.STOREFRONT(clientId) },
    { id: 'nav-vault', name: PORTAL_COPY.nav.vault, icon: FileUp, href: ROUTES.PORTAL.VAULT(clientId) },
    { id: 'nav-network', name: PORTAL_COPY.nav.network, icon: Share2, href: ROUTES.PORTAL.NETWORK(clientId) },
    { id: 'nav-tools', name: PORTAL_COPY.nav.tools, icon: Briefcase, href: ROUTES.PORTAL.TOOLS(clientId) },
    { id: 'nav-support', name: PORTAL_COPY.nav.support, icon: MessageSquare, href: ROUTES.PORTAL.SUPPORT(clientId) },
  ];

  return (
    <>
      <button
        type="button"
        className="lg:hidden fixed top-3 left-4 z-50 p-2 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-300 hover:text-white transition-colors cursor-pointer"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Toggle navigation"
      >
        {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-40 w-64 bg-zinc-950 border-r border-white/5 flex flex-col h-full
          transform transition-transform duration-300 ease-in-out shadow-2xl shrink-0
          ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        <div className="flex flex-col px-6 py-8 border-b border-white/5 lg:mt-0 mt-14">
          <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-4 overflow-hidden shadow-inner shrink-0">
            {brandData.logo ? (
              <img
                src={brandData.logo}
                alt={brandData.name}
                className="w-full h-full object-contain p-1"
              />
            ) : (
              <span className="text-2xl font-black text-zinc-700 uppercase">
                {brandData.name.charAt(0)}
              </span>
            )}
          </div>
          <span
            className="text-sm font-bold text-white tracking-wider mb-2 truncate"
            title={brandData.name}
          >
            {brandData.name}
          </span>
          <span
            className={`text-[9px] font-bold tracking-widest px-2 py-0.5 rounded border w-max ${currentTheme.bg} ${currentTheme.text} ${currentTheme.border}`}
          >
            {currentTheme.badge}
          </span>
        </div>

        <nav className="flex-1 py-6 px-4 space-y-1.5 overflow-y-auto custom-scrollbar">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.id}
                id={item.id}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-300 ${
                  isActive
                    ? `${currentTheme.bg} ${currentTheme.text} border ${currentTheme.border} shadow-sm`
                    : 'text-zinc-500 border border-transparent hover:text-white hover:bg-white/5'
                }`}
              >
                <div className="relative">
                  <item.icon className="w-4 h-4 shrink-0" />
                  {item.id === 'nav-support' && hasUnreadSupport && (
                    <span
                      className={`absolute -top-1 -right-1 w-2 h-2 rounded-full ${currentTheme.dotBg} animate-pulse shadow-md border border-zinc-950`}
                    />
                  )}
                </div>
                <span className="text-xs font-bold uppercase tracking-wider">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {showSwitchWorkspace && (
          <div className="p-4 border-t border-white/5 bg-black/20">
            <Link
              href={ROUTES.PORTAL.ROOT}
              onClick={() => setIsOpen(false)}
              className="flex items-center justify-center gap-2 px-3 py-3 w-full rounded-xl border border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-600 hover:bg-zinc-900 transition-all group"
            >
              <ArrowLeft className="w-4 h-4 shrink-0 group-hover:-translate-x-1 transition-transform" />
              <span className="text-[10px] font-bold uppercase tracking-widest">
                {PORTAL_COPY.sidebar.switchWorkspace}
              </span>
            </Link>
          </div>
        )}
      </aside>
    </>
  );
}
