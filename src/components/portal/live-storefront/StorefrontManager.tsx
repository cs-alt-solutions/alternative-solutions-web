/* src/components/portal/live-storefront/StorefrontManager.tsx */
'use client';

import React, { useState } from 'react';
import {
  Save,
  CheckCircle2,
  Loader2,
  PenTool,
  Layers,
  Unlock,
  Lock,
  AlertTriangle,
  MonitorSmartphone,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { PORTAL_COPY } from '@/config/clients/portal';
import { EDITOR_WORKSPACE_COPY, getActiveBlueprint } from '@/config/dashboard/editor';
import { saveClientStorefrontContent } from '@/app/actions/portal';
import { getPortalTheme } from '../core/theme';

import CoreTab from '@/components/dashboard/storefronts/editor/CoreTab';
import CapabilitiesTab from '@/components/dashboard/storefronts/editor/CapabilitiesTab';

export default function StorefrontManager({ store }: { store: any }) {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [editorTab, setEditorTab] = useState<'content' | 'services'>('content');
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(store);

  const currentTheme = getPortalTheme(store.id);
  const activeBlueprint = getActiveBlueprint(formData?.industry_tag, formData?.engine_mode);
  const servicesTabLabel = activeBlueprint.tabLabel;
  const canvasCopy = EDITOR_WORKSPACE_COPY.CANVAS;
  const copy = PORTAL_COPY.storefront;

  const handleUnlock = () => {
    const isSure = window.confirm(copy.unlockConfirm);
    if (isSure) setIsEditing(true);
  };

  const handleSave = async () => {
    setIsSaving(true);
    setSaveError(null);

    try {
      const result = await saveClientStorefrontContent(store.id, formData);
      if (!result.success) {
        setSaveError(result.error || 'Failed to save changes. Please try again.');
        return;
      }

      setSaved(true);
      router.refresh();
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      console.error('Save failed:', error);
      setSaveError('Failed to save changes. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex flex-col h-full min-h-0 overflow-hidden">
      {/* MOBILE NOTE */}
      <div className="md:hidden mb-4 bg-cyan-500/10 border border-cyan-500/30 rounded-2xl p-4 text-center shadow-lg shrink-0">
        <MonitorSmartphone className="mx-auto w-6 h-6 text-cyan-500 mb-2" />
        <h3 className="text-xs font-black text-cyan-400 uppercase tracking-widest mb-1">
          {copy.desktopTitle}
        </h3>
        <p className="text-xs text-cyan-500/80 leading-relaxed">{copy.desktopBody}</p>
      </div>

      {/* VIBE CHECK BANNER */}
      <div
        className={`shrink-0 mb-4 bg-zinc-950/80 border ${currentTheme.border} rounded-2xl p-4 flex flex-col gap-2.5 shadow-xl backdrop-blur-md`}
      >
        <div className="flex items-center gap-2.5">
          <div className={`p-2 ${currentTheme.bg} rounded-lg shrink-0`}>
            <PenTool className={`w-4 h-4 ${currentTheme.text}`} />
          </div>
          <h3 className={`text-xs font-black ${currentTheme.text} uppercase tracking-widest`}>
            {copy.vibeCheckTitle}
          </h3>
        </div>
        <p className="text-xs text-zinc-400 leading-relaxed">{copy.vibeCheckBody}</p>
      </div>

      {/* COMMAND BAR */}
      <div className="shrink-0 mb-4 flex gap-3">
        {!isEditing ? (
          <button
            type="button"
            onClick={handleUnlock}
            className={`w-full flex items-center justify-center gap-2 ${currentTheme.bg} hover:brightness-110 ${currentTheme.text} border ${currentTheme.border} px-6 py-3.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all cursor-pointer shadow-[0_0_15px_rgba(6,182,212,0.1)]`}
          >
            <Unlock size={15} /> Unlock Content Manager
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className="flex-1 flex items-center justify-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-zinc-950 px-6 py-3.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-[0_0_15px_rgba(8,145,178,0.3)] disabled:opacity-50 cursor-pointer"
            >
              {isSaving ? (
                <>
                  <Loader2 size={15} className="animate-spin" /> Saving...
                </>
              ) : saved ? (
                <>
                  <CheckCircle2 size={15} /> Live Synced
                </>
              ) : (
                <>
                  <Save size={15} /> Publish Changes
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              disabled={isSaving}
              className="px-4 py-3.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white transition-colors flex items-center justify-center cursor-pointer disabled:opacity-50"
              title="Lock Editor"
            >
              <Lock size={15} />
            </button>
          </>
        )}
      </div>

      {saveError && (
        <div className="shrink-0 mb-3 bg-rose-500/10 border border-rose-500/30 rounded-lg p-3 flex items-center gap-2.5">
          <AlertTriangle size={14} className="text-rose-400 shrink-0" />
          <p className="text-[11px] text-rose-300">{saveError}</p>
        </div>
      )}

      {isEditing && (
        <div className="shrink-0 mb-3 bg-amber-500/10 border border-amber-500/30 rounded-lg p-3 flex items-center gap-2.5 animate-in fade-in slide-in-from-top-2">
          <AlertTriangle size={14} className="text-amber-500 shrink-0" />
          <p className="text-[10px] text-amber-400/90 font-mono uppercase tracking-widest leading-relaxed">
            {copy.unlockedNotice}
          </p>
        </div>
      )}

      {/* MIRRORED ADMIN EDITOR TABS */}
      <div
        className={`flex-1 flex flex-col min-h-0 overflow-hidden transition-all duration-300 ${
          !isEditing ? 'opacity-50 grayscale-30 pointer-events-none' : 'opacity-100'
        }`}
      >
        <div className="flex flex-col border border-zinc-800 bg-zinc-950 rounded-2xl overflow-hidden h-full shadow-xl">
          <div className="flex items-center gap-1 p-2 border-b border-zinc-800 bg-zinc-900/50 shrink-0">
            <button
              type="button"
              onClick={() => setEditorTab('content')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-md text-[10px] font-bold tracking-widest uppercase transition-all cursor-pointer ${
                editorTab === 'content'
                  ? 'bg-zinc-800 text-white shadow-sm'
                  : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50'
              }`}
            >
              <PenTool className="w-3.5 h-3.5" /> {canvasCopy.TABS.CONTENT}
            </button>
            <button
              type="button"
              onClick={() => setEditorTab('services')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-md text-[10px] font-bold tracking-widest uppercase transition-all cursor-pointer ${
                editorTab === 'services'
                  ? 'bg-zinc-800 text-white shadow-sm'
                  : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50'
              }`}
            >
              <Layers className="w-3.5 h-3.5" /> {servicesTabLabel}
            </button>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar p-4">
            {editorTab === 'content' && (
              <CoreTab
                formData={formData}
                setFormData={setFormData}
                onReload={() => router.refresh()}
                isClientPortal={true}
              />
            )}
            {editorTab === 'services' && (
              <CapabilitiesTab
                formData={formData}
                setFormData={setFormData}
                onReload={() => router.refresh()}
                isClientPortal={true}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}