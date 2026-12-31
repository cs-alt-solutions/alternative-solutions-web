/* eslint-disable @next/next/no-img-element */
/* src/components/dashboard/website/IndustryEditorModal.tsx */
'use client';

import React, { useState } from 'react';
import { X, Upload, Trash2, Loader2, Save, ImageOff } from 'lucide-react';
import { supabase } from '@/utils/supabase';
import {
  updateIndustry,
  deleteIndustry,
  type BlueprintPreset,
  type ImagePosition,
  type IndustryRecord,
  type IndustryWithStats,
} from '@/app/actions/industries';
import { WEBSITE_DASHBOARD_COPY } from '@/config/dashboard/website';

interface IndustryEditorModalProps {
  industry: IndustryWithStats;
  onClose: () => void;
  onSaved: (updated: IndustryRecord) => void;
  onDeleted: (deletedId: string) => void;
}

const POSITION_MAP: Record<ImagePosition, string> = {
  top: 'object-top',
  center: 'object-center',
  bottom: 'object-bottom',
  left: 'object-left',
  right: 'object-right',
};

export default function IndustryEditorModal({
  industry,
  onClose,
  onSaved,
  onDeleted,
}: IndustryEditorModalProps) {
  const [label, setLabel] = useState(industry.label);
  const [description, setDescription] = useState(industry.description || '');
  const [heroHeadline, setHeroHeadline] = useState(industry.hero_headline || '');
  const [heroDescription, setHeroDescription] = useState(industry.hero_description || '');
  const [imageUrl, setImageUrl] = useState(industry.image_url || '');
  const [imagePosition, setImagePosition] = useState<ImagePosition>(
    industry.image_position || 'center'
  );
  const [blueprintPreset, setBlueprintPreset] = useState<BlueprintPreset>(
    industry.blueprint_preset || 'DEFAULT'
  );
  const [isWanted, setIsWanted] = useState(industry.is_wanted);
  const [sortOrder, setSortOrder] = useState(industry.sort_order ?? 100);

  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const copy = WEBSITE_DASHBOARD_COPY;
  const linkedCount = industry.totalClientCount + industry.prototypeCount;

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMsg('');
    setIsUploading(true);

    try {
      const safeSlug = industry.id.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
      const filePath = `industries/${safeSlug}-${Date.now()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from('workshop_media')
        .upload(filePath, file, { cacheControl: '3600', upsert: false });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from('workshop_media').getPublicUrl(filePath);
      setImageUrl(data.publicUrl);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Image upload failed.');
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsSaving(true);

    const res = await updateIndustry(industry.id, {
      label,
      description,
      hero_headline: heroHeadline,
      hero_description: heroDescription,
      image_url: imageUrl,
      image_position: imagePosition,
      blueprint_preset: blueprintPreset,
      is_wanted: isWanted,
      sort_order: Number(sortOrder) || 100,
    });

    setIsSaving(false);

    if (!res.success || !res.data) {
      setErrorMsg(res.error || 'Could not save changes.');
      return;
    }

    onSaved(res.data);
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete "${industry.label}" permanently?`)) return;
    setErrorMsg('');
    setIsDeleting(true);
    const res = await deleteIndustry(industry.id);
    setIsDeleting(false);

    if (!res.success) {
      setErrorMsg(res.error || 'Could not delete industry.');
      return;
    }

    onDeleted(industry.id);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto custom-scrollbar rounded-2xl border border-white/10 bg-zinc-950 shadow-2xl">
        {/* MODAL HEADER */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 border-b border-white/10 bg-zinc-950/95 backdrop-blur-md">
          <div>
            <p className="text-[10px] font-mono uppercase tracking-widest text-cyan-400">
              ID: {industry.id}
            </p>
            <h2 className="text-lg font-black text-white uppercase tracking-tight">
              Edit Industry & Hero Card
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-6 space-y-5">
          {/* LIVE HERO CARD PREVIEW */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
                HQ Showcase Photo & Live Hero Preview
              </label>
              <div className="flex items-center gap-2">
                {imageUrl && (
                  <button
                    type="button"
                    onClick={() => setImageUrl('')}
                    className="text-[11px] font-mono text-zinc-400 hover:text-rose-400 cursor-pointer"
                  >
                    Remove Photo
                  </button>
                )}
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/25 text-[11px] font-mono uppercase tracking-wider cursor-pointer">
                  {isUploading ? <Loader2 size={12} className="animate-spin" /> : <Upload size={12} />}
                  {isUploading ? 'Uploading...' : 'Upload Photo'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={isUploading}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="relative aspect-16/10 w-full rounded-2xl overflow-hidden border border-white/10 bg-zinc-900">
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt={label}
                  className={`w-full h-full object-cover opacity-60 ${POSITION_MAP[imagePosition]}`}
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-zinc-600 bg-linear-to-br from-cyan-950/40 via-zinc-950 to-fuchsia-950/30">
                  <ImageOff size={24} className="mb-1" />
                  <span className="text-[10px] font-mono uppercase tracking-widest">
                    Upload photo to workshop_media
                  </span>
                </div>
              )}
              <div className="absolute inset-0 bg-linear-to-t from-[#07080a] via-[#07080a]/55 to-[#07080a]/20" />
              <div className="absolute inset-x-0 bottom-0 p-5">
                <p className="text-[10px] font-mono uppercase tracking-widest text-cyan-300 mb-1">
                  {industry.liveClientCount > 0 ? 'BUILT & LIVE' : 'NEXT UP • BE THE FIRST'}
                </p>
                <p className="text-2xl font-extrabold text-white tracking-tight leading-tight">
                  {label || industry.id}
                </p>
                {heroHeadline && (
                  <p className="text-xs font-semibold text-zinc-200 mt-1">{heroHeadline}</p>
                )}
              </div>
            </div>

            {/* IMAGE FRAMING CONTROLS */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] font-mono uppercase text-zinc-500 mr-1">Framing:</span>
              {copy.IMAGE_POSITIONS.map((pos) => (
                <button
                  key={pos.id}
                  type="button"
                  onClick={() => setImagePosition(pos.id)}
                  className={`px-2.5 py-1 rounded-md text-[10px] font-mono uppercase cursor-pointer transition-all ${
                    imagePosition === pos.id
                      ? 'bg-cyan-500 text-zinc-950 font-bold'
                      : 'bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white'
                  }`}
                >
                  {pos.label}
                </button>
              ))}
            </div>
          </div>

          {/* FIELDS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
                Display Label
              </label>
              <input
                type="text"
                required
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                className="w-full rounded-xl bg-zinc-900 border border-zinc-800 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
                Editor Blueprint Preset
              </label>
              <select
                value={blueprintPreset}
                onChange={(e) => setBlueprintPreset(e.target.value as BlueprintPreset)}
                className="w-full rounded-xl bg-zinc-900 border border-zinc-800 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-500"
              >
                {copy.PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
              Homepage Feature Pitch (Sub-headline)
            </label>
            <input
              type="text"
              value={heroHeadline}
              onChange={(e) => setHeroHeadline(e.target.value)}
              placeholder="e.g., Service grids, project galleries & quote forms."
              className="w-full rounded-xl bg-zinc-900 border border-zinc-800 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-500"
            />
          </div>

          <div>
            <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
              Homepage Supporting Copy
            </label>
            <textarea
              rows={2}
              value={heroDescription}
              onChange={(e) => setHeroDescription(e.target.value)}
              placeholder="Short 1–2 sentence description shown on the hero card..."
              className="w-full rounded-xl bg-zinc-900 border border-zinc-800 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
                Editor Short Description
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-xl bg-zinc-900 border border-zinc-800 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
                Sort Order
              </label>
              <input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
                className="w-full rounded-xl bg-zinc-900 border border-zinc-800 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          {!industry.is_system_fallback && industry.liveClientCount === 0 && (
            <label className="flex items-center gap-2.5 p-3 rounded-xl border border-fuchsia-500/20 bg-fuchsia-500/5 text-xs text-zinc-200 cursor-pointer">
              <input
                type="checkbox"
                checked={isWanted}
                onChange={(e) => setIsWanted(e.target.checked)}
                className="rounded border-zinc-700 bg-zinc-900"
              />
              Feature as a &ldquo;Help Me Build This&rdquo; slide in the homepage hero
            </label>
          )}

          {errorMsg && (
            <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl px-3.5 py-2.5">
              {errorMsg}
            </p>
          )}

          {/* FOOTER ACTIONS */}
          <div className="flex items-center justify-between gap-3 pt-4 border-t border-white/10">
            {!industry.is_system_fallback ? (
              <button
                type="button"
                onClick={handleDelete}
                disabled={isDeleting || linkedCount > 0}
                title={
                  linkedCount > 0
                    ? `${linkedCount} storefront(s) currently use this category`
                    : 'Delete industry'
                }
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono text-rose-400 hover:bg-rose-500/10 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <Trash2 size={14} />
                {linkedCount > 0 ? `In Use (${linkedCount})` : isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            ) : (
              <span className="text-[10px] font-mono uppercase text-zinc-500">System Protected</span>
            )}

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl border border-white/10 text-xs font-semibold text-zinc-300 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving || isUploading}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-zinc-950 text-xs font-black uppercase tracking-wider disabled:opacity-50 cursor-pointer"
              >
                {isSaving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                Save Changes
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}