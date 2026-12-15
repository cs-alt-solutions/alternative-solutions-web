/* src/components/dashboard/storefronts/manager/StorefrontActionMenu.tsx */
'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import {
  Settings, Globe, Eye, User, Mail, Loader2,
  CheckCircle2, FlaskConical, Users, MoreVertical, X, ListPlus, ArrowUpRight,
} from 'lucide-react';
import { sendPortalNudge } from '@/app/actions/storefront_applications';
import { STOREFRONT_MANAGER_COPY } from '@/config/dashboard/manager';
import FloatingPopover from '@/components/dashboard/core/FloatingPopover';

interface ActionMenuProps {
  store: any;
  isMenuOpen: boolean;
  onToggleMenu: () => void;
  onCloseMenu: () => void;
  handleRowUpdate: (id: string, field: string, value: any) => void;
  onOpenTaskModal?: (storeId: string, taskToEdit?: any) => void;
  mode: 'mobile-button' | 'mobile-tray' | 'desktop-popover';
}

const BADGE_BASE = 'w-6 h-6 rounded-md border flex items-center justify-center shrink-0';
const DESKTOP_ITEM = 'w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-bold text-white bg-zinc-900/90 border border-zinc-800/80 transition-all cursor-pointer text-left';
const MOBILE_ITEM = 'flex items-center gap-2.5 py-2 px-3 rounded-lg bg-zinc-900 border border-zinc-700/80 text-white text-[10px] font-black uppercase tracking-wider cursor-pointer text-left';

export default function StorefrontActionMenu({
  store, isMenuOpen, onToggleMenu, onCloseMenu, handleRowUpdate, onOpenTaskModal, mode,
}: ActionMenuProps) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [isNudging, setIsNudging] = useState(false);
  const [nudgeSuccess, setNudgeSuccess] = useState(false);

  const copy = STOREFRONT_MANAGER_COPY.TABLE;
  const menu = STOREFRONT_MANAGER_COPY.ACTION_MENU;

  const rawStatus = (store.status || 'PENDING_BUILD') as string;
  const isLive = ['ACTIVE', 'LIVE', 'LIVE_TEST', 'MAINTENANCE', 'HIDDEN', 'AWAITING_ASSETS', 'IN_REVIEW'].includes(rawStatus);
  const isStrictlyLive = !store.is_template && ['ACTIVE', 'LIVE', 'LIVE_TEST'].includes(rawStatus);
  const siteUrl = `https://storefronts.alternativesolutions.io/${store.slug}`;
  const isSiteLive = isLive || store.is_published;

  const handleNudgeClient = async () => {
    if (!window.confirm(`${copy.NUDGE_CONFIRM_PREFIX} ${store.contact_email}?`)) return;
    setIsNudging(true);
    try {
      const result = await sendPortalNudge(store.id, store.contact_email, store.business_name);
      if (result.success) {
        setNudgeSuccess(true);
        setTimeout(() => { setNudgeSuccess(false); onCloseMenu(); }, 1500);
      } else {
        alert(result.error || copy.NUDGE_ERROR);
      }
    } catch {
      alert(copy.NUDGE_SYS_ERROR);
    } finally {
      setIsNudging(false);
    }
  };

  const handleTogglePrototype = () => {
    const nextIsTemplate = !store.is_template;
    const msg = nextIsTemplate ? copy.CONVERT_CONFIRM_PROTOTYPE : copy.CONVERT_CONFIRM_CLIENT;
    onCloseMenu();
    if (!window.confirm(msg)) return;
    handleRowUpdate(store.id, 'is_template', nextIsTemplate);
  };

  const handleSetObjective = () => {
    onCloseMenu();
    if (onOpenTaskModal) onOpenTaskModal(store.id, null);
  };

  const triggerBtnClass = `p-2 rounded-lg border transition-all cursor-pointer flex items-center justify-center shrink-0 opacity-100 ${
    isMenuOpen
      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
      : 'bg-zinc-900 border-zinc-700 text-zinc-200 hover:text-white hover:border-zinc-500'
  }`;

  if (mode === 'mobile-button') {
    return (
      <button type="button" onClick={onToggleMenu} className={triggerBtnClass} title={copy.MORE_ACTIONS_TITLE}>
        {isMenuOpen ? <X size={16} /> : <MoreVertical size={16} />}
      </button>
    );
  }

  const nudgeIcon = isNudging
    ? <Loader2 size={13} className="animate-spin" />
    : nudgeSuccess
      ? <CheckCircle2 size={13} className="text-emerald-400" />
      : <Mail size={13} />;

  const siteBadgeTone = isSiteLive
    ? 'bg-emerald-500/20 border-emerald-400/30 text-emerald-300'
    : 'bg-cyan-500/20 border-cyan-400/30 text-cyan-300';

  if (mode === 'mobile-tray') {
    if (!isMenuOpen) return null;
    return (
      <div className="px-3 pb-3 pt-2.5 border-t border-zinc-800 bg-zinc-950 opacity-100 grid grid-cols-2 gap-2 rounded-b-xl">
        <Link href={`/dashboard/storefronts/${store.id}`} onClick={onCloseMenu} className={`${MOBILE_ITEM} hover:border-violet-400`}>
          <span className={`${BADGE_BASE} bg-violet-500/20 border-violet-400/30 text-violet-300`}><Settings size={13} /></span>
          <span className="truncate">{menu.COMMAND_HUB}</span>
        </Link>
        {!store.is_template && onOpenTaskModal && (
          <button type="button" onClick={handleSetObjective} className={`${MOBILE_ITEM} hover:border-cyan-400`}>
            <span className={`${BADGE_BASE} bg-cyan-500/20 border-cyan-400/30 text-cyan-300`}><ListPlus size={13} /></span>
            <span className="truncate">{menu.OBJECTIVE_SHORT}</span>
          </button>
        )}
        <a href={siteUrl} target="_blank" rel="noopener noreferrer" onClick={onCloseMenu} className={`${MOBILE_ITEM} hover:border-emerald-400`}>
          <span className={`${BADGE_BASE} ${siteBadgeTone}`}>{isSiteLive ? <Globe size={13} /> : <Eye size={13} />}</span>
          <span className="truncate">{isSiteLive ? menu.LIVE_SITE : menu.PREVIEW}</span>
        </a>
        {!store.is_template && (
          <Link href={`/portal/${store.id}`} target="_blank" onClick={onCloseMenu} className={`${MOBILE_ITEM} hover:border-fuchsia-400`}>
            <span className={`${BADGE_BASE} bg-fuchsia-500/20 border-fuchsia-400/30 text-fuchsia-300`}><User size={13} /></span>
            <span className="truncate">{menu.PORTAL_SHORT}</span>
          </Link>
        )}
        {rawStatus === 'ONBOARDING' && !store.is_template && (
          <button type="button" onClick={handleNudgeClient} disabled={isNudging || nudgeSuccess} className={`${MOBILE_ITEM} hover:border-amber-400`}>
            <span className={`${BADGE_BASE} bg-amber-500/20 border-amber-400/30 text-amber-300`}>{nudgeIcon}</span>
            <span className="truncate">{nudgeSuccess ? menu.SENT : menu.NUDGE_SHORT}</span>
          </button>
        )}
        {!isStrictlyLive && (
          <button type="button" onClick={handleTogglePrototype} className="col-span-2 flex items-center justify-between py-2 px-3 rounded-lg bg-zinc-900 border border-fuchsia-500/40 hover:border-fuchsia-400 text-white text-[10px] font-black uppercase tracking-wider cursor-pointer">
            <span className="flex items-center gap-2.5 min-w-0">
              <span className={`${BADGE_BASE} bg-fuchsia-500/20 border-fuchsia-400/30 text-fuchsia-300`}>{store.is_template ? <Users size={13} /> : <FlaskConical size={13} />}</span>
              <span className="truncate">{store.is_template ? menu.TO_CLIENTS : menu.TO_PROTOTYPES}</span>
            </span>
            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-fuchsia-500/20 text-fuchsia-200 text-[8px] font-mono shrink-0">{menu.MOVE_TAG} <ArrowUpRight size={10} /></span>
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="relative inline-block text-left opacity-100">
      <button ref={triggerRef} type="button" onClick={onToggleMenu} className={triggerBtnClass} title={copy.MORE_ACTIONS_TITLE}>
        {isMenuOpen ? <X size={16} /> : <MoreVertical size={16} />}
      </button>

      <FloatingPopover isOpen={isMenuOpen} anchorRef={triggerRef} onClose={onCloseMenu}>
        <Link href={`/dashboard/storefronts/${store.id}`} onClick={onCloseMenu} className={`${DESKTOP_ITEM} hover:bg-violet-500/20 hover:border-violet-400/50`}>
          <span className={`${BADGE_BASE} bg-violet-500/20 border-violet-400/30 text-violet-300`}><Settings size={13} /></span>
          <span>{menu.COMMAND_HUB}</span>
        </Link>
        {!store.is_template && onOpenTaskModal && (
          <button type="button" onClick={handleSetObjective} className={`${DESKTOP_ITEM} hover:bg-cyan-500/20 hover:border-cyan-400/50`}>
            <span className={`${BADGE_BASE} bg-cyan-500/20 border-cyan-400/30 text-cyan-300`}><ListPlus size={13} /></span>
            <span>{menu.SET_OBJECTIVE}</span>
          </button>
        )}
        <a href={siteUrl} target="_blank" rel="noopener noreferrer" onClick={onCloseMenu} className={`${DESKTOP_ITEM} hover:bg-emerald-500/20 hover:border-emerald-400/50`}>
          <span className={`${BADGE_BASE} ${siteBadgeTone}`}>{isSiteLive ? <Globe size={13} /> : <Eye size={13} />}</span>
          <span>{isSiteLive ? menu.LIVE_SITE : menu.PREVIEW}</span>
        </a>
        {!store.is_template && (
          <Link href={`/portal/${store.id}`} target="_blank" onClick={onCloseMenu} className={`${DESKTOP_ITEM} hover:bg-fuchsia-500/20 hover:border-fuchsia-400/50`}>
            <span className={`${BADGE_BASE} bg-fuchsia-500/20 border-fuchsia-400/30 text-fuchsia-300`}><User size={13} /></span>
            <span>{menu.CLIENT_PORTAL}</span>
          </Link>
        )}
        {rawStatus === 'ONBOARDING' && !store.is_template && (
          <button type="button" onClick={handleNudgeClient} disabled={isNudging || nudgeSuccess} className={`${DESKTOP_ITEM} hover:bg-amber-500/20 hover:border-amber-400/50`}>
            <span className={`${BADGE_BASE} bg-amber-500/20 border-amber-400/30 text-amber-300`}>{nudgeIcon}</span>
            <span>{nudgeSuccess ? menu.SENT : menu.LOGIN_NUDGE}</span>
          </button>
        )}
        {!isStrictlyLive && (
          <div className="pt-1 mt-1 border-t border-zinc-800">
            <button type="button" onClick={handleTogglePrototype} className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-bold text-white bg-zinc-900 hover:bg-fuchsia-500/20 border border-fuchsia-500/40 hover:border-fuchsia-400 transition-all cursor-pointer text-left">
              <span className="flex items-center gap-2.5 min-w-0">
                <span className={`${BADGE_BASE} bg-fuchsia-500/20 border-fuchsia-400/30 text-fuchsia-300`}>{store.is_template ? <Users size={13} /> : <FlaskConical size={13} />}</span>
                <span className="truncate">{store.is_template ? menu.CLIENTS : menu.PROTOTYPES}</span>
              </span>
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-fuchsia-500/25 text-fuchsia-200 text-[9px] font-mono font-black shrink-0">{menu.MOVE_TAG} <ArrowUpRight size={10} /></span>
            </button>
          </div>
        )}
      </FloatingPopover>
    </div>
  );
}