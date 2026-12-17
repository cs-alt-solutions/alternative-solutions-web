/* src/components/core/PushAlertToggle.tsx */
'use client';

import React, { useEffect, useState } from 'react';
import { Bell, BellOff, BellRing, Loader2, Smartphone, Sparkles } from 'lucide-react';
import {
  savePushSubscription,
  removePushSubscription,
  sendTestPushToSelf,
} from '@/app/actions/push';

function urlBase64ToUint8Array(base64String: string): ArrayBuffer {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; i += 1) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray.buffer;
}

type PushStatus =
  | 'checking'
  | 'unsupported'
  | 'ios-needs-install'
  | 'denied'
  | 'unsubscribed'
  | 'subscribed';

export default function PushAlertToggle({ compact = false }: { compact?: boolean }) {
  const [status, setStatus] = useState<PushStatus>('checking');
  const [isBusy, setIsBusy] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim() || '';

  useEffect(() => {
    let cancelled = false;

    const inspectPushState = async () => {
      if (typeof window === 'undefined') return;

      const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent);
      const isStandalone =
        window.matchMedia('(display-mode: standalone)').matches ||
        Boolean((navigator as any).standalone);

      if (isIos && !isStandalone) {
        if (!cancelled) setStatus('ios-needs-install');
        return;
      }

      if (
        !('serviceWorker' in navigator) ||
        !('PushManager' in window) ||
        !('Notification' in window) ||
        !vapidPublicKey
      ) {
        if (!cancelled) setStatus('unsupported');
        return;
      }

      if (Notification.permission === 'denied') {
        if (!cancelled) setStatus('denied');
        return;
      }

      try {
        const reg = await navigator.serviceWorker.ready;
        const existing = await reg.pushManager.getSubscription();
        if (!cancelled) {
          setStatus(existing ? 'subscribed' : 'unsubscribed');
        }
      } catch {
        if (!cancelled) setStatus('unsubscribed');
      }
    };

    inspectPushState();
    return () => {
      cancelled = true;
    };
  }, [vapidPublicKey]);

  const handleSubscribe = async () => {
    if (!vapidPublicKey) return;
    setIsBusy(true);
    setFeedback(null);

    try {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        setStatus(permission === 'denied' ? 'denied' : 'unsubscribed');
        return;
      }

      const reg = await navigator.serviceWorker.ready;
      const existing = await reg.pushManager.getSubscription();
      const subscription =
        existing ||
        (await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
        }));

      const json = subscription.toJSON();
      if (!json.endpoint || !json.keys?.p256dh || !json.keys?.auth) {
        throw new Error('Browser returned an incomplete push subscription.');
      }

      const res = await savePushSubscription({
        endpoint: json.endpoint,
        keys: { p256dh: json.keys.p256dh, auth: json.keys.auth },
        userAgent: navigator.userAgent,
      });

      if (!res.success) {
        throw new Error(res.error || 'Could not save subscription.');
      }

      setStatus('subscribed');
      setFeedback('Alerts enabled');
      setTimeout(() => setFeedback(null), 3000);
    } catch (err: any) {
      console.error('Push subscribe error:', err);
      setFeedback(err?.message || 'Could not enable alerts.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleUnsubscribe = async () => {
    setIsBusy(true);
    setFeedback(null);

    try {
      const reg = await navigator.serviceWorker.ready;
      const existing = await reg.pushManager.getSubscription();
      if (existing) {
        await removePushSubscription(existing.endpoint);
        await existing.unsubscribe();
      }
      setStatus('unsubscribed');
    } catch (err: any) {
      console.error('Push unsubscribe error:', err);
      setFeedback('Could not disable alerts.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleTestPing = async () => {
    setIsTesting(true);
    setFeedback(null);
    const res = await sendTestPushToSelf();
    setIsTesting(false);
    setFeedback(res.success ? 'Ping sent!' : res.error || 'Ping failed.');
    setTimeout(() => setFeedback(null), 3500);
  };

  if (status === 'checking' || status === 'unsupported') return null;

  if (status === 'ios-needs-install') {
    return (
      <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-300 text-[10px] font-medium">
        <Smartphone size={13} className="shrink-0" />
        <span>On iPhone: tap Share &rarr; Add to Home Screen for lock-screen alerts.</span>
      </div>
    );
  }

  if (status === 'denied') {
    return (
      <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-500 text-[10px] font-mono uppercase tracking-wider">
        <BellOff size={12} />
        <span>Alerts Blocked in Browser Settings</span>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {status === 'subscribed' ? (
        <>
          <button
            type="button"
            disabled={isBusy}
            onClick={handleUnsubscribe}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer disabled:opacity-50"
            title="Click to disable lock-screen alerts on this device"
          >
            {isBusy ? <Loader2 size={12} className="animate-spin" /> : <BellRing size={12} />}
            <span>{compact ? 'Alerts On' : 'Lock-Screen Alerts On'}</span>
          </button>

          <button
            type="button"
            disabled={isTesting}
            onClick={handleTestPing}
            className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white text-[10px] font-mono uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50"
            title="Send a test notification to this device"
          >
            {isTesting ? <Loader2 size={11} className="animate-spin" /> : <Sparkles size={11} className="text-cyan-400" />}
            <span>Test</span>
          </button>
        </>
      ) : (
        <button
          type="button"
          disabled={isBusy}
          onClick={handleSubscribe}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer disabled:opacity-50"
        >
          {isBusy ? <Loader2 size={12} className="animate-spin" /> : <Bell size={12} />}
          <span>{compact ? 'Enable Alerts' : 'Enable Lock-Screen Alerts'}</span>
        </button>
      )}

      {feedback && (
        <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-wider animate-in fade-in">
          {feedback}
        </span>
      )}
    </div>
  );
}
