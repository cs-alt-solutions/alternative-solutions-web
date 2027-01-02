/* src/components/core/PublicAnalytics.tsx */
'use client';

import React, { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { Analytics } from '@vercel/analytics/react';
import { supabase } from '@/utils/supabase';
import { resolveTrafficSource } from '@/utils/trafficSource';

const IGNORED_PREFIXES = ['/dashboard', '/portal', '/sandbox'];
export const IGNORE_HQ_TRAFFIC_KEY = 'as_ignore_hq_traffic';
const SESSION_ARRIVAL_KEY = 'as_hq_session_arrived';

function normalizePath(rawPath: string): string {
  if (!rawPath || rawPath === '/') return '/';
  return rawPath.replace(/\/+$/, '');
}

export default function PublicAnalytics() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === 'undefined' || !pathname) return;

    const cleanPath = normalizePath(pathname);

    // Never count admin dashboard, client portal, or sandbox routes
    if (IGNORED_PREFIXES.some((prefix) => cleanPath.startsWith(prefix))) return;

    // Optional browser-level exclusion toggle controlled from your Live Traffic dashboard
    if (localStorage.getItem(IGNORE_HQ_TRAFFIC_KEY) === '1') return;

    // Resolve arrival source (checks ?src= / ?utm_source=, document.referrer, and in-app browsers)
    const { source, hasExplicitTag } = resolveTrafficSource({ stripTagFromUrl: true });
    const alreadyArrived = sessionStorage.getItem(SESSION_ARRIVAL_KEY) === '1';

    // Deduplicate refreshes per route within the same session (unless a fresh campaign tag was clicked)
    const sessionKey = `as_hq_viewed_${cleanPath}`;
    if (sessionStorage.getItem(sessionKey) && !hasExplicitTag) return;
    sessionStorage.setItem(sessionKey, '1');
    sessionStorage.setItem(SESSION_ARRIVAL_KEY, '1');

    // Only attribute an external channel on session entry (or when an explicit tag is clicked)
    const referrer = alreadyArrived && !hasExplicitTag ? 'Internal' : source;

    // Reuse anonymous visitor hash for unique visitor counting
    let visitorHash = localStorage.getItem('as_visitor_hash');
    if (!visitorHash) {
      visitorHash = `v_${Math.random().toString(36).substring(2, 12)}_${Date.now()}`;
      localStorage.setItem('as_visitor_hash', visitorHash);
    }

    const isMobile = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    const deviceType = isMobile ? 'mobile' : 'desktop';

    supabase
      .from('hq_page_analytics')
      .insert([
        {
          path: cleanPath,
          visitor_hash: visitorHash,
          referrer,
          device_type: deviceType,
        },
      ])
      .then(({ error }) => {
        if (error) console.error('HQ analytics beacon error:', error.message);
      });
  }, [pathname]);

  return (
    <Analytics
      beforeSend={(event) => {
        try {
          const url = new URL(event.url);
          if (IGNORED_PREFIXES.some((prefix) => url.pathname.startsWith(prefix))) {
            return null;
          }
          if (
            typeof window !== 'undefined' &&
            localStorage.getItem(IGNORE_HQ_TRAFFIC_KEY) === '1'
          ) {
            return null;
          }
        } catch {
          // fallback if URL parsing fails
        }
        return event;
      }}
    />
  );
}