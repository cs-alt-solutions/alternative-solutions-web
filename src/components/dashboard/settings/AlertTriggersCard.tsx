/* src/components/dashboard/settings/AlertTriggersCard.tsx */
'use client';

import React, { useState } from 'react';
import { SlidersHorizontal, Check, Loader2 } from 'lucide-react';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';
import {
  SETTINGS_COPY,
  type AdminNotificationEvent,
  type AdminNotificationSettings,
} from '@/config/dashboard/settings';
import { updateAdminNotificationSettings } from '@/app/actions/push';

export default function AlertTriggersCard({
  initialSettings,
}: {
  initialSettings: AdminNotificationSettings;
}) {
  const [settings, setSettings] = useState<AdminNotificationSettings>(initialSettings);
  const [savingKey, setSavingKey] = useState<AdminNotificationEvent | null>(null);
  const [justSaved, setJustSaved] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const copy = SETTINGS_COPY.TRIGGERS;

  const handleToggle = async (key: AdminNotificationEvent) => {
    const previousValue = settings[key];
    const nextValue = !previousValue;

    setSettings((prev) => ({ ...prev, [key]: nextValue }));
    setSavingKey(key);
    setErrorMsg(null);

    const res = await updateAdminNotificationSettings({ [key]: nextValue });
    setSavingKey(null);

    if (!res.success) {
      setSettings((prev) => ({ ...prev, [key]: previousValue }));
      setErrorMsg(res.error || 'Failed to update trigger preference.');
      return;
    }

    if (res.settings) {
      setSettings(res.settings);
    }
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2000);
  };

  return (
    <section className={DASHBOARD_UI.PANEL}>
      <div className={DASHBOARD_UI.PANEL_HEADER}>
        <div>
          <h2 className={`${DASHBOARD_UI.TEXT.SECTION_TITLE} flex items-center gap-2`}>
            <SlidersHorizontal size={14} className="text-cyan-400" />
            {copy.TITLE}
          </h2>
          <p className={`${DASHBOARD_UI.TEXT.BODY_MUTED} mt-1`}>{copy.SUBTITLE}</p>
        </div>

        {justSaved && (
          <span
            className={`${DASHBOARD_UI.CONTROL.BADGE} bg-emerald-500/10 text-emerald-400 border-emerald-500/30 inline-flex items-center gap-1`}
          >
            <Check size={10} /> {copy.SAVED_BADGE}
          </span>
        )}
      </div>

      {errorMsg && (
        <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
          {errorMsg}
        </div>
      )}

      <div className={DASHBOARD_UI.LIST}>
        {copy.ITEMS.map((item) => {
          const enabled = settings[item.key];
          const isSaving = savingKey === item.key;

          return (
            <div key={item.key} className={`${DASHBOARD_UI.LIST_ROW} gap-4`}>
              <div className="min-w-0 pr-2">
                <p className={DASHBOARD_UI.TEXT.BODY}>{item.label}</p>
                <p className={`${DASHBOARD_UI.TEXT.BODY_MUTED} mt-0.5`}>{item.description}</p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={enabled}
                disabled={isSaving}
                onClick={() => handleToggle(item.key)}
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors cursor-pointer disabled:opacity-60 ${
                  enabled
                    ? 'bg-cyan-500/20 border-cyan-500/50'
                    : 'bg-zinc-900 border-zinc-700'
                }`}
              >
                <span
                  className={`inline-flex h-4 w-4 items-center justify-center rounded-full transition-transform ${
                    enabled
                      ? 'translate-x-5.5 bg-cyan-400 text-zinc-950'
                      : 'translate-x-1 bg-zinc-500 text-zinc-950'
                  }`}
                >
                  {isSaving && <Loader2 size={9} className="animate-spin" />}
                </span>
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
