/* src/components/dashboard/analytics/LiveTrafficModule.tsx */
'use client';

import React, { useMemo } from 'react';
import { Loader2 } from 'lucide-react';
import TrafficPulseChart, { ChartSeries } from '@/components/analytics/charts/TrafficPulseChart';
import { useLiveTraffic } from './useLiveTraffic';
import { TIMEFRAME_META } from './types';
import TrafficControlsBar from './TrafficControlsBar';
import TrafficKpiStrip from './TrafficKpiStrip';
import HqTrafficPanel from './HqTrafficPanel';
import StorefrontTrafficPanel from './StorefrontTrafficPanel';

export default function LiveTrafficModule() {
  const traffic = useLiveTraffic();

  const pulseSeries = useMemo<ChartSeries[]>(() => {
    const list: ChartSeries[] = [];
    if (traffic.activeView === 'ALL' || traffic.activeView === 'HQ') {
      list.push({
        key: 'hq',
        label: 'HQ Website',
        color: '#22d3ee',
        values: traffic.pulseTimeline.hqValues,
      });
    }
    if (traffic.activeView === 'ALL' || traffic.activeView === 'STOREFRONTS') {
      list.push({
        key: 'stores',
        label: 'Client Sites',
        color: '#e879f9',
        values: traffic.pulseTimeline.storeValues,
      });
    }
    return list;
  }, [traffic.activeView, traffic.pulseTimeline]);

  return (
    <div className="w-full space-y-5 pb-16">
      <TrafficControlsBar
        activeView={traffic.activeView}
        onChangeView={traffic.setActiveView}
        timeframe={traffic.timeframe}
        onChangeTimeframe={traffic.setTimeframe}
        ignoreMyBrowser={traffic.ignoreMyBrowser}
        onToggleIgnore={traffic.toggleIgnoreMyBrowser}
      />

      <TrafficKpiStrip
        timeframe={traffic.timeframe}
        hqTotalViews={traffic.hqTotalViews}
        hqTotalUniques={traffic.hqTotalUniques}
        hqDelta={traffic.hqDelta}
        applyPageViews={traffic.applyPageViews}
        applyDelta={traffic.applyDelta}
        storeTotalViews={traffic.storeTotalViews}
        storeTotalUniques={traffic.storeTotalUniques}
        storeDelta={traffic.storeDelta}
        hqMobilePct={traffic.hqMobilePct}
        trackedStoreCount={traffic.storeStats.length}
      />

      {traffic.isLoading ? (
        <div className="bg-[#0d1017] border border-white/10 rounded-2xl flex items-center justify-center py-16">
          <Loader2 className="w-6 h-6 text-cyan-400 animate-spin" />
        </div>
      ) : (
        <>
          <TrafficPulseChart
            title={`Live Traffic Pulse — ${TIMEFRAME_META[traffic.timeframe].label}`}
            subtitle="Hover anywhere along the curve to scrub exact timestamp activity. Click legend badges to isolate a stream."
            labels={traffic.pulseTimeline.labels}
            fullLabels={traffic.pulseTimeline.fullLabels}
            series={pulseSeries}
          />

          {(traffic.activeView === 'ALL' || traffic.activeView === 'HQ') && (
            <HqTrafficPanel
              hqTableMissing={traffic.hqTableMissing}
              pageStats={traffic.hqPageStats}
              maxViews={traffic.maxHqPageViews}
              referrers={traffic.hqReferrers}
              mobileCount={traffic.hqMobileCount}
              desktopCount={traffic.hqDesktopCount}
              hourlyCounts={traffic.hqHourlyCounts}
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