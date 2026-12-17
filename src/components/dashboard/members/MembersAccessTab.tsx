/* src/components/dashboard/members/MembersAccessTab.tsx */
'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  UserCircle,
  Shield,
  Users,
  Beaker,
  Building2,
  Link2,
  Plus,
  X,
  Search,
  Pencil,
  Check,
  Loader2,
  AlertTriangle,
  Trash2,
} from 'lucide-react';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';
import { MEMBERS_COPY } from '@/config/dashboard/members';
import { ROUTES } from '@/config/routes';
import { STOREFRONT_LIFECYCLE, StorefrontStatus } from '@/config/lifecycle';
import {
  linkWorkspaceMember,
  unlinkWorkspaceMember,
  updateClientOwnerName,
  deleteStaleProfile,
} from '@/app/actions/members';

type FilterTab = 'ALL' | 'STAFF' | 'CLIENT' | 'BETA';

interface ProfileRow {
  id: string;
  email: string | null;
  full_name: string | null;
  role: string | null;
  status: string | null;
  workspace_id?: string | null;
}

interface StorefrontSummary {
  id: string;
  business_name: string;
  slug: string | null;
  contact_name: string | null;
  contact_email: string | null;
  status: string | null;
  billing_method?: string | null;
}

interface WorkspaceLinkRow {
  id: string;
  storefront_id: string;
  member_email: string;
  role: string;
  created_at?: string;
}

interface ConnectedStorePill {
  storefrontId: string;
  businessName: string;
  status: string;
  isPrimary: boolean;
  linkId?: string;
}

interface UnifiedMember {
  key: string;
  profileId?: string;
  email: string;
  displayName: string;
  role: string;
  status: string;
  primaryStorefrontId?: string;
  connectedStores: ConnectedStorePill[];
}

function formatEmailFallbackName(email: string): string {
  const local = email.split('@')[0] || 'Client';
  return local
    .replace(/[._-]+/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export default function MembersAccessTab({
  initialProfiles,
  storefronts,
  initialLinks,
}: {
  initialProfiles: ProfileRow[];
  storefronts: StorefrontSummary[];
  initialLinks: WorkspaceLinkRow[];
}) {
  const [profileList, setProfileList] = useState<ProfileRow[]>(initialProfiles);
  const [storeList, setStoreList] = useState<StorefrontSummary[]>(storefronts);
  const [links, setLinks] = useState<WorkspaceLinkRow[]>(initialLinks);
  const [activeTab, setActiveTab] = useState<FilterTab>('ALL');
  const [search, setSearch] = useState('');

  // Inline owner name editor state
  const [editingStoreId, setEditingStoreId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [isSavingName, setIsSavingName] = useState(false);

  // Multi-business Link Storefront modal state
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
  const [linkEmail, setLinkEmail] = useState('');
  const [linkStoreId, setLinkStoreId] = useState('');
  const [linkRole, setLinkRole] = useState<'OWNER' | 'MANAGER'>('OWNER');
  const [linkBidirectional, setLinkBidirectional] = useState(true);
  const [isLinking, setIsLinking] = useState(false);
  const [linkError, setLinkError] = useState<string | null>(null);
  const [unlinkingId, setUnlinkingId] = useState<string | null>(null);
  const [deletingProfileId, setDeletingProfileId] = useState<string | null>(null);

  const copy = MEMBERS_COPY;

  const storeById = useMemo(() => {
    const map = new Map<string, StorefrontSummary>();
    for (const s of storeList) map.set(s.id, s);
    return map;
  }, [storeList]);

  // Merge profiles + storefronts + workspace_members by lowercase email (one clean row per person)
  const unifiedMembers = useMemo<UnifiedMember[]>(() => {
    const byEmail = new Map<string, UnifiedMember>();

    // 1. Seed Staff / Beta / Observer / existing profiles
    for (const p of profileList) {
      const email = (p.email || '').trim().toLowerCase();
      if (!email) continue;
      const role = (p.role || 'OBSERVER').toUpperCase();
      byEmail.set(email, {
        key: email,
        profileId: p.id,
        email,
        displayName: p.full_name?.trim() || formatEmailFallbackName(email),
        role,
        status: (p.status || 'ACTIVE').toUpperCase(),
        connectedStores: [],
      });
    }

    // 2. Attach all active/workshop/Cash Pass storefront primary owners
    for (const s of storeList) {
      const email = (s.contact_email || '').trim().toLowerCase();
      if (!email) continue;

      const existing = byEmail.get(email);
      const pill: ConnectedStorePill = {
        storefrontId: s.id,
        businessName: s.business_name,
        status: (s.status || 'PENDING_BUILD').toUpperCase(),
        isPrimary: true,
      };

      if (existing) {
        if (s.contact_name?.trim()) {
          existing.displayName = s.contact_name.trim();
        }
        if (!['ADMIN', 'STAFF'].includes(existing.role)) {
          existing.role = 'CLIENT_OWNER';
          existing.status = pill.status;
        }
        if (!existing.primaryStorefrontId) {
          existing.primaryStorefrontId = s.id;
        }
        if (!existing.connectedStores.some((c) => c.storefrontId === s.id)) {
          existing.connectedStores.push(pill);
        }
      } else {
        byEmail.set(email, {
          key: email,
          email,
          displayName: s.contact_name?.trim() || formatEmailFallbackName(email),
          role: 'CLIENT_OWNER',
          status: pill.status,
          primaryStorefrontId: s.id,
          connectedStores: [pill],
        });
      }
    }

    // 3. Attach linked multi-business workspace_members
    for (const link of links) {
      const email = (link.member_email || '').trim().toLowerCase();
      const store = storeById.get(link.storefront_id);
      if (!email || !store) continue;

      const pill: ConnectedStorePill = {
        storefrontId: store.id,
        businessName: store.business_name,
        status: (store.status || 'ACTIVE').toUpperCase(),
        isPrimary: false,
        linkId: link.id,
      };

      const existing = byEmail.get(email);
      if (existing) {
        if (!existing.connectedStores.some((c) => c.storefrontId === store.id)) {
          existing.connectedStores.push(pill);
        }
      } else {
        byEmail.set(email, {
          key: email,
          email,
          displayName: formatEmailFallbackName(email),
          role: 'CLIENT_OWNER',
          status: 'ACTIVE',
          connectedStores: [pill],
        });
      }
    }

    return Array.from(byEmail.values()).sort((a, b) => {
      const rank = (role: string) =>
        role === 'ADMIN' ? 0 : role === 'STAFF' ? 1 : role === 'CLIENT_OWNER' ? 2 : 3;
      const diff = rank(a.role) - rank(b.role);
      return diff !== 0 ? diff : a.displayName.localeCompare(b.displayName);
    });
  }, [profileList, storeList, links, storeById]);

  const counts = useMemo(() => {
    const staff = unifiedMembers.filter((m) => m.role === 'ADMIN' || m.role === 'STAFF').length;
    const clients = unifiedMembers.filter((m) => m.role === 'CLIENT_OWNER').length;
    const beta = unifiedMembers.filter((m) => m.role === 'BETA').length;
    return { all: unifiedMembers.length, staff, clients, beta };
  }, [unifiedMembers]);

  const filteredMembers = useMemo(() => {
    const term = search.trim().toLowerCase();
    return unifiedMembers.filter((m) => {
      if (activeTab === 'STAFF' && m.role !== 'ADMIN' && m.role !== 'STAFF') return false;
      if (activeTab === 'CLIENT' && m.role !== 'CLIENT_OWNER') return false;
      if (activeTab === 'BETA' && m.role !== 'BETA') return false;

      if (!term) return true;
      return (
        m.displayName.toLowerCase().includes(term) ||
        m.email.toLowerCase().includes(term) ||
        m.connectedStores.some((s) => s.businessName.toLowerCase().includes(term))
      );
    });
  }, [unifiedMembers, activeTab, search]);

  const openLinkModalFor = (prefillEmail = '') => {
    setLinkEmail(prefillEmail);
    setLinkStoreId('');
    setLinkRole('OWNER');
    setLinkBidirectional(true);
    setLinkError(null);
    setIsLinkModalOpen(true);
  };

  const handleLinkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLinking(true);
    setLinkError(null);

    const res = await linkWorkspaceMember({
      storefrontId: linkStoreId,
      memberEmail: linkEmail,
      role: linkRole,
      bidirectional: linkBidirectional,
    });

    setIsLinking(false);

    if (!res.success || !res.links || res.links.length === 0) {
      setLinkError(res.error || 'Could not link storefront.');
      return;
    }

    setLinks((prev) => {
      const existingIds = new Set(prev.map((l) => l.id));
      const additions = res.links!.filter((l) => !existingIds.has(l.id));
      return [...additions, ...prev];
    });
    setIsLinkModalOpen(false);
  };

  const handleUnlink = async (linkId: string) => {
    if (!window.confirm(copy.LABELS.UNLINK_CONFIRM)) return;
    setUnlinkingId(linkId);
    const res = await unlinkWorkspaceMember(linkId, true);
    setUnlinkingId(null);

    if (!res.success) {
      alert(res.error || 'Failed to unlink storefront.');
      return;
    }
    const removedSet = new Set(res.removedIds || [linkId]);
    setLinks((prev) => prev.filter((l) => !removedSet.has(l.id)));
  };

  const handleDeleteProfile = async (profileId: string) => {
    if (!window.confirm(copy.LABELS.REMOVE_PROFILE_CONFIRM)) return;
    setDeletingProfileId(profileId);
    const res = await deleteStaleProfile(profileId);
    setDeletingProfileId(null);

    if (!res.success) {
      alert(res.error || 'Failed to delete profile.');
      return;
    }

    setProfileList((prev) => prev.filter((p) => p.id !== profileId));
  };

  const startEditingName = (storefrontId: string, currentName: string) => {
    setEditingStoreId(storefrontId);
    setEditingName(currentName);
  };

  const handleSaveName = async (storefrontId: string) => {
    const clean = editingName.trim();
    if (!clean) {
      setEditingStoreId(null);
      return;
    }
    setIsSavingName(true);
    const res = await updateClientOwnerName(storefrontId, clean);
    setIsSavingName(false);

    if (!res.success) {
      alert(res.error || 'Failed to update name.');
      return;
    }

    setStoreList((prev) =>
      prev.map((s) => (s.id === storefrontId ? { ...s, contact_name: clean } : s))
    );
    setEditingStoreId(null);
  };

  return (
    <div className="space-y-5">
      {/* FILTER BAR + LINK ACTION */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-zinc-950 border border-zinc-800/80 self-start">
          {(
            [
              { id: 'ALL', label: `${copy.TABS.ALL} (${counts.all})`, icon: null },
              { id: 'STAFF', label: `${copy.TABS.STAFF} (${counts.staff})`, icon: Shield },
              { id: 'CLIENT', label: `${copy.TABS.CLIENTS} (${counts.clients})`, icon: Users },
              { id: 'BETA', label: `${copy.TABS.BETA} (${counts.beta})`, icon: Beaker },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-mono uppercase tracking-wider transition-all cursor-pointer ${
                  active
                    ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 font-bold'
                    : 'text-zinc-400 hover:text-white border border-transparent'
                }`}
              >
                {Icon && <Icon size={12} />}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:w-64">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={copy.SEARCH_PLACEHOLDER}
              className="w-full bg-zinc-950 border border-zinc-800 focus:border-cyan-500/50 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder:text-zinc-600 outline-none transition-colors"
            />
          </div>

          <button
            type="button"
            onClick={() => openLinkModalFor('')}
            className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-zinc-950 font-black text-xs uppercase tracking-widest px-4 py-2 rounded-xl transition-all shadow-[0_0_15px_rgba(6,182,212,0.25)] cursor-pointer shrink-0"
          >
            <Link2 size={14} /> {copy.HEADER.LINK_BTN}
          </button>
        </div>
      </div>

      {/* UNIFIED ROSTER PANEL */}
      <div className={DASHBOARD_UI.PANEL}>
        {filteredMembers.length === 0 ? (
          <div className="p-12 text-center text-xs font-mono uppercase tracking-widest text-zinc-500">
            {copy.LABELS.EMPTY_LIST}
          </div>
        ) : (
          <div className={DASHBOARD_UI.LIST}>
            {filteredMembers.map((member) => {
              const lifecycle = STOREFRONT_LIFECYCLE[member.status as StorefrontStatus];
              const badgeColor =
                lifecycle?.badgeColor ||
                (member.status === 'ACTIVE'
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                  : 'bg-zinc-800/80 text-zinc-400 border-zinc-700');
              const statusLabel = lifecycle?.label || member.status;
              const isEditingThis =
                Boolean(member.primaryStorefrontId) &&
                editingStoreId === member.primaryStorefrontId;
              const canDeleteStaleProfile =
                Boolean(member.profileId) &&
                member.role !== 'ADMIN' &&
                member.role !== 'STAFF' &&
                member.connectedStores.length === 0;

              return (
                <div
                  key={member.key}
                  className="px-5 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-zinc-900/50 transition-colors"
                >
                  {/* IDENTITY */}
                  <div className="flex items-center gap-3.5 min-w-0 lg:w-[32%]">
                    <div className="w-9 h-9 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-center shrink-0">
                      <UserCircle size={18} className="text-zinc-400" />
                    </div>

                    <div className="min-w-0 flex-1">
                      {isEditingThis && member.primaryStorefrontId ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={editingName}
                            onChange={(e) => setEditingName(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleSaveName(member.primaryStorefrontId!);
                              if (e.key === 'Escape') setEditingStoreId(null);
                            }}
                            placeholder={copy.LABELS.EDIT_NAME_PLACEHOLDER}
                            className="w-full max-w-48 bg-black border border-cyan-500/60 rounded-lg px-2.5 py-1 text-xs font-bold text-white outline-none"
                            autoFocus
                          />
                          <button
                            type="button"
                            disabled={isSavingName}
                            onClick={() => handleSaveName(member.primaryStorefrontId!)}
                            className="p-1.5 rounded-lg bg-cyan-500 text-zinc-950 hover:bg-cyan-400 cursor-pointer disabled:opacity-50"
                            title={copy.LABELS.SAVE_NAME}
                          >
                            {isSavingName ? (
                              <Loader2 size={12} className="animate-spin" />
                            ) : (
                              <Check size={12} />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingStoreId(null)}
                            className="p-1.5 rounded-lg bg-zinc-900 text-zinc-400 hover:text-white cursor-pointer"
                          >
                            <X size={12} />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="font-bold text-sm text-white truncate">
                            {member.displayName}
                          </span>
                          {member.primaryStorefrontId && (
                            <button
                              type="button"
                              onClick={() =>
                                startEditingName(member.primaryStorefrontId!, member.displayName)
                              }
                              className="p-1 rounded text-zinc-600 hover:text-cyan-400 transition-colors cursor-pointer shrink-0"
                              title="Edit owner name"
                            >
                              <Pencil size={11} />
                            </button>
                          )}
                        </div>
                      )}
                      <div className="text-[11px] font-mono text-zinc-500 truncate">
                        {member.email}
                      </div>
                    </div>
                  </div>

                  {/* CONNECTED STOREFRONTS (SUPPORTS MULTI-BUSINESS) */}
                  <div className="flex flex-wrap items-center gap-2 lg:flex-1">
                    {member.connectedStores.length === 0 ? (
                      <span className="text-[10px] font-mono text-zinc-600 uppercase tracking-widest">
                        {copy.LABELS.INTERNAL_PLATFORM}
                      </span>
                    ) : (
                      member.connectedStores.map((store) => (
                        <div
                          key={`${member.key}-${store.storefrontId}`}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold ${
                            store.isPrimary
                              ? 'bg-cyan-500/10 border-cyan-500/25 text-cyan-300'
                              : 'bg-indigo-500/10 border-indigo-500/30 text-indigo-300'
                          }`}
                        >
                          <Building2 size={11} className="shrink-0" />
                          <Link
                            href={ROUTES.DASHBOARD.STOREFRONT(store.storefrontId)}
                            className="hover:underline truncate max-w-44"
                          >
                            {store.businessName}
                          </Link>
                          {!store.isPrimary && (
                            <span className="text-[9px] font-mono uppercase opacity-75">
                              · {copy.LABELS.LINKED_TAG}
                            </span>
                          )}
                          {!store.isPrimary && store.linkId && (
                            <button
                              type="button"
                              disabled={unlinkingId === store.linkId}
                              onClick={() => handleUnlink(store.linkId!)}
                              className="ml-0.5 text-indigo-300/70 hover:text-rose-400 transition-colors cursor-pointer"
                              title="Unlink storefront"
                            >
                              {unlinkingId === store.linkId ? (
                                <Loader2 size={11} className="animate-spin" />
                              ) : (
                                <X size={11} />
                              )}
                            </button>
                          )}
                        </div>
                      ))
                    )}

                    {member.role !== 'ADMIN' && (
                      <button
                        type="button"
                        onClick={() => openLinkModalFor(member.email)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-dashed border-zinc-800 hover:border-cyan-500/40 text-[10px] font-mono uppercase tracking-wider text-zinc-500 hover:text-cyan-300 transition-colors cursor-pointer"
                        title="Link another storefront to this login email"
                      >
                        <Plus size={10} /> Link
                      </button>
                    )}
                  </div>

                  {/* ROLE + STATUS + SAFE STALE-PROFILE CLEANUP */}
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold uppercase tracking-wider border border-zinc-800 bg-zinc-950 text-zinc-300">
                      {member.role.replace(/_/g, ' ')}
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold uppercase tracking-wider border ${badgeColor}`}
                    >
                      {statusLabel}
                    </span>

                    {canDeleteStaleProfile && member.profileId && (
                      <button
                        type="button"
                        disabled={deletingProfileId === member.profileId}
                        onClick={() => handleDeleteProfile(member.profileId!)}
                        className="p-1.5 rounded-lg border border-zinc-800 bg-zinc-950 text-zinc-500 hover:text-rose-400 hover:border-rose-500/40 hover:bg-rose-500/10 transition-colors cursor-pointer disabled:opacity-50"
                        title={copy.LABELS.REMOVE_PROFILE_TITLE}
                      >
                        {deletingProfileId === member.profileId ? (
                          <Loader2 size={13} className="animate-spin" />
                        ) : (
                          <Trash2 size={13} />
                        )}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* LINK MULTI-BUSINESS MODAL */}
      {isLinkModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-zinc-950 border border-zinc-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="px-5 py-4 border-b border-zinc-800 bg-zinc-900/70 flex items-center justify-between">
              <div>
                <h2 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-2">
                  <Link2 size={14} className="text-cyan-400" />
                  {copy.LINK_MODAL.TITLE}
                </h2>
                <p className="text-[11px] text-zinc-400 mt-0.5">{copy.LINK_MODAL.SUBTITLE}</p>
              </div>
              <button
                type="button"
                onClick={() => setIsLinkModalOpen(false)}
                className="text-zinc-500 hover:text-white transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleLinkSubmit} className="p-5 space-y-4">
              {linkError && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center gap-2 text-xs text-rose-300">
                  <AlertTriangle size={14} className="text-rose-400 shrink-0" />
                  <span>{linkError}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block">
                  {copy.LINK_MODAL.EMAIL_LABEL}
                </label>
                <input
                  type="email"
                  required
                  value={linkEmail}
                  onChange={(e) => setLinkEmail(e.target.value)}
                  placeholder={copy.LINK_MODAL.EMAIL_PLACEHOLDER}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs font-mono text-white focus:border-cyan-500 outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block">
                  {copy.LINK_MODAL.STOREFRONT_LABEL}
                </label>
                <select
                  required
                  value={linkStoreId}
                  onChange={(e) => setLinkStoreId(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-cyan-500 outline-none cursor-pointer"
                >
                  <option value="">{copy.LINK_MODAL.STOREFRONT_PLACEHOLDER}</option>
                  {storeList.map((store) => (
                    <option key={store.id} value={store.id}>
                      {store.business_name} ({store.contact_email || 'no email'})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block">
                  {copy.LINK_MODAL.ROLE_LABEL}
                </label>
                <select
                  value={linkRole}
                  onChange={(e) => setLinkRole(e.target.value as 'OWNER' | 'MANAGER')}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-cyan-500 outline-none cursor-pointer"
                >
                  <option value="OWNER">{copy.LINK_MODAL.ROLE_OWNER}</option>
                  <option value="MANAGER">{copy.LINK_MODAL.ROLE_MANAGER}</option>
                </select>
              </div>

              {/* TWO-WAY SYNC CHECKBOX */}
              <label className="flex items-start gap-2.5 p-3 rounded-xl bg-cyan-500/5 border border-cyan-500/20 cursor-pointer">
                <input
                  type="checkbox"
                  checked={linkBidirectional}
                  onChange={(e) => setLinkBidirectional(e.target.checked)}
                  className="mt-0.5 accent-cyan-400 cursor-pointer"
                />
                <div className="space-y-0.5">
                  <span className="text-[11px] font-bold text-cyan-300 block">
                    {copy.LINK_MODAL.BIDIRECTIONAL_LABEL}
                  </span>
                  <span className="text-[10px] text-zinc-400 leading-relaxed block">
                    {copy.LINK_MODAL.BIDIRECTIONAL_HINT}
                  </span>
                </div>
              </label>

              <p className="text-[11px] text-zinc-500 leading-relaxed">{copy.LINK_MODAL.HELPER}</p>

              <div className="pt-3 border-t border-zinc-800 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsLinkModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-zinc-800 text-xs font-bold text-zinc-400 hover:text-white transition-colors cursor-pointer"
                >
                  {copy.LINK_MODAL.CANCEL_BTN}
                </button>
                <button
                  type="submit"
                  disabled={isLinking}
                  className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-zinc-950 text-xs font-black uppercase tracking-widest transition-all disabled:opacity-50 cursor-pointer"
                >
                  {isLinking ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <Link2 size={13} />
                  )}
                  {isLinking ? copy.LINK_MODAL.SUBMITTING_BTN : copy.LINK_MODAL.SUBMIT_BTN}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
