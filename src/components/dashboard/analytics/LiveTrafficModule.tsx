/* src/components/dashboard/analytics/LiveTrafficModule.tsx */
'use client';

import React from 'react';
import { Loader2 } from 'lucide-react';
import { useLiveTraffic } from './useLiveTraffic';
import TrafficControlsBar from './TrafficControlsBar';
import TrafficKpiStrip from './TrafficKpiStrip';
import HqTrafficPanel from './HqTrafficPanel';
import StorefrontTrafficPanel from './StorefrontTrafficPanel';

export default function LiveTrafficModule() {
  const traffic = useLiveTraffic();

  return (
    <div className="w-full space-y-6 pb-16">
      <TrafficControlsBar
        activeView={traffic.activeView}
        onChangeView={traffic.setActiveView}
        timeframe={traffic.timeframe}
        onChangeTimeframe={traffic.setTimeframe}
        ignoreMyBrowser={traffic.ignoreMyBrowser}
        onToggleIgnore={traffic.toggleIgnoreMyBrowser}
      />

      <TrafficKpiStrip
        hqTotalViews={traffic.hqTotalViews}
        hqTotalUniques={traffic.hqTotalUniques}
        applyPageViews={traffic.applyPageViews}
        storeTotalViews={traffic.storeTotalViews}
        storeTotalUniques={traffic.storeTotalUniques}
        hqMobilePct={traffic.hqMobilePct}
        trackedStoreCount={traffic.storeStats.length}
      />

      {traffic.isLoading ? (
        <div className="bg-[#0d1017] border border-white/10 rounded-2xl flex items-center justify-center py-16">
          <Loader2 className="w-6 h-6 text-cyan-400 animate-spin" />
        </div>
      ) : (
        <>
          {(traffic.activeView === 'ALL' || traffic.activeView === 'HQ') && (
            <HqTrafficPanel
              hqTableMissing={traffic.hqTableMissing}
              pageStats={traffic.hqPageStats}
              maxViews={traffic.maxHqPageViews}
              referrers={traffic.hqReferrers}
            />
          )}

          {(traffic.activeView === 'ALL' || traffic.activeView === 'STOREFRONTS') && (
            <StorefrontTrafficPanel stores={traffic.storeStats} />
          )}
        </>
      )}
    </div>
  );
}