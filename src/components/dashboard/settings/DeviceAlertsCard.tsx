/* src/components/dashboard/settings/DeviceAlertsCard.tsx */
'use client';

import React, { useEffect, useState } from 'react';
import {
  BellRing,
  Laptop,
  Smartphone,
  RefreshCw,
  Trash2,
  Send,
  Loader2,
  AlertTriangle,
} from 'lucide-react';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';
import { SETTINGS_COPY } from '@/config/dashboard/settings';
import PushAlertToggle from '@/components/core/PushAlertToggle';
import {
  listAdminPushSubscriptions,
  deleteAdminPushSubscription,
  sendTestPushToDevice,
} from '@/app/actions/push';

export interface RegisteredDeviceRow {
  id: string;
  user_email: string;
  endpoint: string;
  user_agent: string | null;
  updated_at: string;
}

function parseDeviceMeta(userAgent: string | null): { label: string; isMobile: boolean } {
  const ua = userAgent || '';
  const isAndroid = /Android/i.test(ua);
  const isIos = /iPhone|iPad|iPod/i.test(ua);
  const isWindows = /Windows/i.test(ua);
  const isMac = /Macintosh|Mac OS X/i.test(ua);
  const isLinux = /Linux/i.test(ua) && !isAndroid;

  const os = isAndroid
    ? 'Android'
    : isIos
      ? 'iPhone / iPad'
      : isWindows
        ? 'Windows'
        : isMac
          ? 'macOS'
          : isLinux
            ? 'Linux'
            : 'Device';

  const browser = /Edg\//i.test(ua)
    ? 'Edge'
    : /Chrome\//i.test(ua) && !/Edg\//i.test(ua)
      ? 'Chrome'
      : /Safari\//i.test(ua) && !/Chrome\//i.test(ua)
        ? 'Safari'
        : /Firefox\//i.test(ua)
          ? 'Firefox'
          : 'Browser';

  return { label: `${os} • ${browser}`, isMobile: isAndroid || isIos };
}

export default function DeviceAlertsCard({
  initialDevices,
}: {
  initialDevices: RegisteredDeviceRow[];
}) {
  const [devices, setDevices] = useState<RegisteredDeviceRow[]>(initialDevices);
  const [currentEndpoint, setCurrentEndpoint] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [pingingId, setPingingId] = useState<string | null>(null);
  const [pingedId, setPingedId] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const copy = SETTINGS_COPY.DEVICES;

  const inspectCurrentBrowserEndpoint = async () => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      setCurrentEndpoint(sub?.endpoint || null);
    } catch {
      setCurrentEndpoint(null);
    }
  };

  useEffect(() => {
    inspectCurrentBrowserEndpoint();
  }, []);

  const refreshDevices = async () => {
    setIsRefreshing(true);
    setErrorMsg(null);
    const [res] = await Promise.all([
      listAdminPushSubscriptions(),
      inspectCurrentBrowserEndpoint(),
    ]);
    if (res.success && res.devices) {
      setDevices(res.devices);
    } else if (res.error) {
      setErrorMsg(res.error);
    }
    setIsRefreshing(false);
  };

  const handlePingDevice = async (id: string) => {
    setPingingId(id);
    setErrorMsg(null);
    const res = await sendTestPushToDevice(id);
    setPingingId(null);

    if (!res.success) {
      setErrorMsg(res.error || 'Failed to ping device.');
      refreshDevices();
      return;
    }

    setPingedId(id);
    setTimeout(() => setPingedId((prev) => (prev === id ? null : prev)), 2500);
  };

  const handleRemoveDevice = async (id: string) => {
    if (!window.confirm(copy.REMOVE_CONFIRM)) return;
    setRemovingId(id);
    setErrorMsg(null);
    const res = await deleteAdminPushSubscription(id);
    setRemovingId(null);

    if (!res.success) {
      setErrorMsg(res.error || 'Could not remove device.');
      return;
    }

    setDevices((prev) => prev.filter((d) => d.id !== id));
  };

  const hasUnsyncedLocalSub =
    Boolean(currentEndpoint) && !devices.some((d) => d.endpoint === currentEndpoint);

  return (
    <section className={DASHBOARD_UI.PANEL}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-zinc-800/70">
        <div>
          <h2 className={`${DASHBOARD_UI.TEXT.SECTION_TITLE} flex items-center gap-2`}>
            <BellRing size={14} className="text-cyan-400" />
            {copy.TITLE}
          </h2>
          <p className={`${DASHBOARD_UI.TEXT.BODY_MUTED} mt-1`}>{copy.SUBTITLE}</p>
        </div>

        <div
          onClick={() => {
            setTimeout(() => {
              refreshDevices();
            }, 1200);
          }}
          className="shrink-0"
        >
          <PushAlertToggle />
        </div>
      </div>

      {hasUnsyncedLocalSub && (
        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200">
          <AlertTriangle size={14} className="text-amber-400 shrink-0 mt-0.5" />
          <span>{copy.SYNC_HINT}</span>
        </div>
      )}

      {errorMsg && (
        <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
          {errorMsg}
        </div>
      )}

      <div className="mt-5">
        <div className={DASHBOARD_UI.PANEL_HEADER}>
          <span className={DASHBOARD_UI.TEXT.EYEBROW}>
            {copy.REGISTERED_LABEL} ({devices.length})
          </span>
          <button
            type="button"
            disabled={isRefreshing}
            onClick={refreshDevices}
            className={DASHBOARD_UI.TEXT.ACTION_LINK}
          >
            <RefreshCw size={12} className={isRefreshing ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
        </div>

        {devices.length === 0 ? (
          <p className={`${DASHBOARD_UI.TEXT.BODY_MUTED} py-4`}>{copy.EMPTY}</p>
        ) : (
          <div className={DASHBOARD_UI.LIST}>
            {devices.map((device) => {
              const meta = parseDeviceMeta(device.user_agent);
              const isThisDevice = currentEndpoint === device.endpoint;
              const Icon = meta.isMobile ? Smartphone : Laptop;

              return (
                <div key={device.id} className={`${DASHBOARD_UI.LIST_ROW} gap-3`}>
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon
                      size={16}
                      className={isThisDevice ? 'text-cyan-400 shrink-0' : 'text-zinc-500 shrink-0'}
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`${DASHBOARD_UI.TEXT.BODY} truncate`}>{meta.label}</span>
                        {isThisDevice && (
                          <span
                            className={`${DASHBOARD_UI.CONTROL.BADGE} bg-cyan-500/10 text-cyan-400 border-cyan-500/30`}
                          >
                            {copy.THIS_DEVICE_BADGE}
                          </span>
                        )}
                      </div>
                      <p className={`${DASHBOARD_UI.TEXT.META} truncate`}>
                        {device.user_email} • Synced{' '}
                        {new Date(device.updated_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={pingingId === device.id}
                      onClick={() => handlePingDevice(device.id)}
                      className={DASHBOARD_UI.CONTROL.BTN_SECONDARY}
                    >
                      {pingingId === device.id ? (
                        <Loader2 size={12} className="animate-spin" />
                      ) : (
                        <Send size={12} className="text-cyan-400" />
                      )}
                      <span>{pingedId === device.id ? copy.PING_SENT : copy.PING_BTN}</span>
                    </button>

                    <button
                      type="button"
                      disabled={removingId === device.id}
                      onClick={() => handleRemoveDevice(device.id)}
                      className="p-2 rounded-xl border border-zinc-800 bg-zinc-900/70 text-zinc-500 hover:text-rose-400 hover:border-rose-500/40 hover:bg-rose-500/10 transition-colors cursor-pointer disabled:opacity-50"
                      title={copy.REMOVE_TITLE}
                    >
                      {removingId === device.id ? (
                        <Loader2 size={13} className="animate-spin" />
                      ) : (
                        <Trash2 size={13} />
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
