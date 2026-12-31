/* eslint-disable @next/next/no-img-element */
/* src/components/dashboard/website/IndustriesManager.tsx */
'use client';

import React, { useMemo, useState } from 'react';
import { Plus, Sparkles, Edit3, ImageOff, CheckCircle2, Loader2, X } from 'lucide-react';
import {
  createIndustry,
  toggleIndustryWanted,
  type BlueprintPreset,
  type IndustryWithStats,
} from '@/app/actions/industries';
import { WEBSITE_DASHBOARD_COPY } from '@/config/dashboard/website';
import IndustryEditorModal from './IndustryEditorModal';

interface IndustriesManagerProps {
  industries: IndustryWithStats[];
  setIndustries: React.Dispatch<React.SetStateAction<IndustryWithStats[]>>;
  openCreatorInitially?: boolean;
}

const POSITION_MAP: Record<string, string> = {
  top: 'object-top',
  center: 'object-center',
  bottom: 'object-bottom',
  left: 'object-left',
  right: 'object-right',
};

export default function IndustriesManager({
  industries,
  setIndustries,
  openCreatorInitially = false,
}: IndustriesManagerProps) {
  const [filter, setFilter] = useState<'all' | 'built' | 'wanted' | 'open'>('all');
  const [showCreate, setShowCreate] = useState(openCreatorInitially);
  const [editing, setEditing] = useState<IndustryWithStats | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  // Create form state
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newHeadline, setNewHeadline] = useState('');
  const [newPreset, setNewPreset] = useState<BlueprintPreset>('DEFAULT');
  const [newWanted, setNewWanted] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState('');

  const copy = WEBSITE_DASHBOARD_COPY;

  const sortedFiltered = useMemo(() => {
    const filtered = industries.filter((item) => {
      if (filter === 'built') return !item.is_system_fallback && item.liveClientCount > 0;
      if (filter === 'wanted') return !item.is_system_fallback && item.liveClientCount === 0 && item.is_wanted;
      if (filter === 'open') return !item.is_system_fallback && item.liveClientCount === 0;
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (a.is_system_fallback !== b.is_system_fallback) return a.is_system_fallback ? 1 : -1;
      const aLive = a.liveClientCount > 0 ? 1 : 0;
      const bLive = b.liveClientCount > 0 ? 1 : 0;
      if (aLive !== bLive) return bLive - aLive;
      if (a.is_wanted !== b.is_wanted) return a.is_wanted ? -1 : 1;
      return a.sort_order - b.sort_order || a.label.localeCompare(b.label);
    });
  }, [industries, filter]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError('');
    setIsCreating(true);

    const res = await createIndustry({
      label: newName,
      description: newDesc,
      hero_headline: newHeadline,
      blueprint_preset: newPreset,
      is_wanted: newWanted,
    });

    setIsCreating(false);

    if (!res.success || !res.data) {
      setCreateError(res.error || 'Failed to create industry.');
      return;
    }

    const created: IndustryWithStats = {
      ...res.data,
      liveClientCount: 0,
      totalClientCount: 0,
      prototypeCount: 0,
    };

    setIndustries((prev) => [...prev, created]);
    setNewName('');
    setNewDesc('');
    setNewHeadline('');
    setNewPreset('DEFAULT');
    setNewWanted(false);
    setShowCreate(false);
    setEditing(created);
  };

  const handleToggleWanted = async (item: IndustryWithStats) => {
    setTogglingId(item.id);
    const nextVal = !item.is_wanted;
    const res = await toggleIndustryWanted(item.id, nextVal);
    if (res.success) {
      setIndustries((prev) =>
        prev.map((row) => (row.id === item.id ? { ...row, is_wanted: nextVal } : row))
      );
    }
    setTogglingId(null);
  };

  const builtCount = industries.filter((i) => !i.is_system_fallback && i.liveClientCount > 0).length;
  const wantedCount = industries.filter((i) => !i.is_system_fallback && i.liveClientCount === 0 && i.is_wanted).length;
  const openCount = industries.filter((i) => !i.is_system_fallback && i.liveClientCount === 0).length;

  return (
    <div className="space-y-6">
      {/* TOOLBAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          {[
            { id: 'all', label: `${copy.FILTERS.ALL} (${industries.length})` },
            { id: 'built', label: `${copy.FILTERS.BUILT} (${builtCount})` },
            { id: 'wanted', label: `${copy.FILTERS.WANTED} (${wantedCount})` },
            { id: 'open', label: `${copy.FILTERS.OPEN} (${openCount})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id as any)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-mono uppercase tracking-wider transition-all cursor-pointer ${
                filter === tab.id
                  ? 'bg-white text-zinc-950 font-bold'
                  : 'bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowCreate((prev) => !prev)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-zinc-950 text-xs font-black uppercase tracking-wider transition-all cursor-pointer"
        >
          {showCreate ? <X size={14} /> : <Plus size={14} />}
          {showCreate ? 'Close' : 'Add Industry'}
        </button>
      </div>

      {/* INLINE CREATOR */}
      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="rounded-2xl border border-cyan-500/30 bg-zinc-950 p-5 space-y-4 shadow-xl"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-black uppercase tracking-wider text-cyan-300">
              Create New Industry Category
            </h2>
            <span className="text-[10px] font-mono text-zinc-500 uppercase">
              Syncs immediately to Storefront Editor + Homepage
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
                Industry Name *
              </label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g., Marine & Boat Services"
                className="w-full rounded-xl bg-zinc-900 border border-zinc-800 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
                Editor Blueprint Preset
              </label>
              <select
                value={newPreset}
                onChange={(e) => setNewPreset(e.target.value as BlueprintPreset)}
                className="w-full rounded-xl bg-zinc-900 border border-zinc-800 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-500"
              >
                {copy.PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
                Short Description (Editor Helper)
              </label>
              <input
                type="text"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="e.g., Boat repair, charters, detailing, and dock work."
                className="w-full rounded-xl bg-zinc-900 border border-zinc-800 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
                Homepage Pitch Line
              </label>
              <input
                type="text"
                value={newHeadline}
                onChange={(e) => setNewHeadline(e.target.value)}
                placeholder="e.g., Service lists, haul-out galleries & dockside quotes."
                className="w-full rounded-xl bg-zinc-900 border border-zinc-800 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <label className="inline-flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={newWanted}
                onChange={(e) => setNewWanted(e.target.checked)}
                className="rounded border-zinc-700 bg-zinc-900 text-fuchsia-500"
              />
              Feature as a &ldquo;Wanted / Next Up&rdquo; slide on the homepage right away
            </label>

            <div className="flex items-center gap-3">
              {createError && <span className="text-xs text-rose-400">{createError}</span>}
              <button
                type="submit"
                disabled={isCreating}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-zinc-950 text-xs font-black uppercase tracking-wider disabled:opacity-50 cursor-pointer"
              >
                {isCreating && <Loader2 size={14} className="animate-spin" />}
                Create & Upload Photo
              </button>
            </div>
          </div>
        </form>
      )}

      {/* INDUSTRY CARDS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {sortedFiltered.map((item) => {
          const isLive = !item.is_system_fallback && item.liveClientCount > 0;
          const hasPhoto = Boolean(item.image_url?.trim());

          return (
            <div
              key={item.id}
              className={`rounded-2xl border bg-zinc-950 overflow-hidden flex flex-col transition-all ${
                isLive
                  ? 'border-cyan-500/30 shadow-[0_0_24px_rgba(6,182,212,0.06)]'
                  : item.is_wanted
                    ? 'border-fuchsia-500/30'
                    : 'border-white/10'
              }`}
            >
              {/* VISUAL PREVIEW STRIP */}
              <div className="relative h-36 bg-zinc-900 overflow-hidden border-b border-white/5">
                {hasPhoto ? (
                  <img
                    src={item.image_url}
                    alt={item.label}
                    className={`w-full h-full object-cover opacity-75 ${
                      POSITION_MAP[item.image_position] || 'object-center'
                    }`}
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-zinc-600 gap-1.5 bg-linear-to-br from-zinc-900 to-zinc-950">
                    <ImageOff size={20} />
                    <span className="text-[10px] font-mono uppercase tracking-widest">
                      {item.is_system_fallback ? 'System Fallback' : 'No HQ Photo Yet'}
                    </span>
                  </div>
                )}

                <div className="absolute inset-0 bg-linear-to-t from-zinc-950 via-zinc-950/30 to-transparent" />

                {/* TOP STATUS BADGE */}
                <div className="absolute top-3 left-3 flex items-center gap-1.5">
                  {item.is_system_fallback ? (
                    <span className="px-2 py-0.5 rounded-md bg-zinc-900/90 border border-white/10 text-[10px] font-mono uppercase text-zinc-400">
                      Fallback Only
                    </span>
                  ) : isLive ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-cyan-500/20 border border-cyan-400/40 text-[10px] font-mono font-bold uppercase text-cyan-300 backdrop-blur-sm">
                      <CheckCircle2 size={11} />
                      {item.liveClientCount} Live
                    </span>
                  ) : item.totalClientCount > 0 ? (
                    <span className="px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-400/40 text-[10px] font-mono font-bold uppercase text-amber-300 backdrop-blur-sm">
                      {item.totalClientCount} In Build
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-md bg-black/70 border border-white/10 text-[10px] font-mono uppercase text-zinc-400 backdrop-blur-sm">
                      Open
                    </span>
                  )}

                  {!isLive && !item.is_system_fallback && item.is_wanted && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-fuchsia-500/20 border border-fuchsia-400/40 text-[10px] font-mono font-bold uppercase text-fuchsia-300 backdrop-blur-sm">
                      <Sparkles size={10} /> Wanted
                    </span>
                  )}
                </div>

                {/* TITLE OVERLAY */}
                <div className="absolute bottom-3 left-3 right-3">
                  <h3 className="text-lg font-extrabold text-white leading-tight truncate">
                    {item.label}
                  </h3>
                </div>
              </div>

              {/* CARD BODY */}
              <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-1.5">
                  <p className="text-xs text-zinc-300 line-clamp-2">
                    {item.hero_headline || item.description || 'No homepage pitch written yet.'}
                  </p>
                  <div className="flex items-center gap-2 text-[10px] font-mono uppercase text-zinc-500 pt-1">
                    <span>Preset: {item.blueprint_preset}</span>
                    {item.prototypeCount > 0 && <span>• {item.prototypeCount} Proto</span>}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/5">
                  {!isLive && !item.is_system_fallback ? (
                    <button
                      type="button"
                      disabled={togglingId === item.id}
                      onClick={() => handleToggleWanted(item)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[10px] font-mono uppercase tracking-wider border transition-all cursor-pointer ${
                        item.is_wanted
                          ? 'bg-fuchsia-500/15 border-fuchsia-500/40 text-fuchsia-300'
                          : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                      }`}
                    >
                      <Sparkles size={11} />
                      {item.is_wanted ? 'In Hero' : 'Feature Wanted'}
                    </button>
                  ) : (
                    <span className="text-[10px] font-mono uppercase text-zinc-500">
                      {isLive ? 'Auto-Leading Hero' : 'Hidden on Home'}
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => setEditing(item)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-cyan-500/40 text-xs font-semibold text-white transition-all cursor-pointer"
                  >
                    <Edit3 size={12} />
                    Edit
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {editing && (
        <IndustryEditorModal
          industry={editing}
          onClose={() => setEditing(null)}
          onSaved={(updated) => {
            setIndustries((prev) =>
              prev.map((row) => (row.id === updated.id ? { ...row, ...updated } : row))
            );
            setEditing(null);
          }}
          onDeleted={(deletedId) => {
            setIndustries((prev) => prev.filter((row) => row.id !== deletedId));
            setEditing(null);
          }}
        />
      )}
    </div>
  );
}