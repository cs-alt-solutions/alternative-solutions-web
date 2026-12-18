/* src/components/dashboard/settings/SettingsWorkspace.tsx */
'use client';

import React, { useState } from 'react';
import { Bell, Zap, ListChecks } from 'lucide-react';
import { SETTINGS_COPY, type AdminNotificationSettings } from '@/config/dashboard/settings';
import DeviceAlertsCard, { type RegisteredDeviceRow } from './DeviceAlertsCard';
import AlertTriggersCard from './AlertTriggersCard';

type SettingsTab = 'notifications' | 'automations' | 'tasks';

interface SettingsWorkspaceProps {
  initialDevices: RegisteredDeviceRow[];
  initialNotificationSettings: AdminNotificationSettings;
  automationsSlot: React.ReactNode;
  taskLibrarySlot: React.ReactNode;
}

export default function SettingsWorkspace({
  initialDevices,
  initialNotificationSettings,
  automationsSlot,
  taskLibrarySlot,
}: SettingsWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>('notifications');
  const copy = SETTINGS_COPY.TABS;

  const tabs: Array<{ id: SettingsTab; label: string; icon: React.ElementType }> = [
    { id: 'notifications', label: copy.NOTIFICATIONS, icon: Bell },
    { id: 'automations', label: copy.AUTOMATIONS, icon: Zap },
    { id: 'tasks', label: copy.TASK_LIBRARY, icon: ListChecks },
  ];

  return (
    <div className="space-y-5">
      {/* IN-PAGE TAB BAR (ZERO NAVBAR CLUTTER) */}
      <div className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-zinc-950 border border-zinc-800/80">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[10px] font-mono uppercase tracking-wider transition-all cursor-pointer ${
                active
                  ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 font-bold'
                  : 'text-zinc-400 hover:text-white border border-transparent'
              }`}
            >
              <Icon size={12} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === 'notifications' && (
        <div className="space-y-5 animate-in fade-in duration-200">
          <DeviceAlertsCard initialDevices={initialDevices} />
          <AlertTriggersCard initialSettings={initialNotificationSettings} />
        </div>
      )}

      {activeTab === 'automations' && (
        <div className="animate-in fade-in duration-200">{automationsSlot}</div>
      )}

      {activeTab === 'tasks' && (
        <div className="animate-in fade-in duration-200">{taskLibrarySlot}</div>
      )}
    </div>
  );
}
