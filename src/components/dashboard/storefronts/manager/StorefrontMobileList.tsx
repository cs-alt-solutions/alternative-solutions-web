/* src/components/dashboard/storefronts/manager/StorefrontMobileList.tsx */
'use client';

import React from 'react';
import BillingStatusBadge, { resolveBillingState } from '@/components/dashboard/core/BillingStatusBadge';
import StorefrontActionMenu from './StorefrontActionMenu';
import StorefrontStatusPill from './StorefrontStatusPill';
import { getRowStyle, getStageTiming } from './tableHelpers';

interface MobileListProps {
  processedData: any[];
  openMenuId: string | null;
  setOpenMenuId: (id: string | null) => void;
  handleRowUpdate: (id: string, field: string, value: any) => void;
  onOpenTaskModal?: (storeId: string, taskToEdit?: any) => void;
}

export default function StorefrontMobileList({
  processedData,
  openMenuId,
  setOpenMenuId,
  handleRowUpdate,
  onOpenTaskModal,
}: MobileListProps) {
  return (
    <div className="md:hidden space-y-2 relative z-40">
      {processedData.map((store) => {
        const rawStatus = (store.status || 'PENDING_BUILD') as string;
        const isOffline = ['MAINTENANCE', 'HIDDEN', 'CANCELED', 'ON_HOLD'].includes(rawStatus);
        const { daysInStage, stageBadgeText } = getStageTiming(store);
        const { hasIssue } = resolveBillingState(store);
        const isMenuOpen = openMenuId === store.id;

        return (
          <div
            key={store.id}
            className={`rounded-xl border transition-all ${
              isMenuOpen ? 'border-cyan-500/40 bg-zinc-900/90 shadow-lg' : 'border-zinc-800/70 bg-zinc-950/90'
            } ${getRowStyle(rawStatus, isOffline, !!store.is_template, hasIssue)}`}
          >
            <div className="px-3 py-2.5 flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0 flex-1">
                <div className="w-10 h-10 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center shrink-0 overflow-hidden mt-0.5">
                  {store.brand_logo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={store.brand_logo} alt={store.business_name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="font-bold text-sm text-zinc-600 uppercase">
                      {store.business_name?.charAt(0) || '?'}
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-1.5 min-w-0 flex-1">
                  <span className="text-sm font-bold text-white tracking-tight truncate">
                    {store.business_name}
                  </span>
                  <StorefrontStatusPill
                    store={store}
                    daysInStage={daysInStage}
                    stageBadgeText={stageBadgeText}
                    handleRowUpdate={handleRowUpdate}
                  />
                  {!store.is_template && <BillingStatusBadge store={store} />}
                </div>
              </div>

              <StorefrontActionMenu
                store={store}
                isMenuOpen={isMenuOpen}
                onToggleMenu={() => setOpenMenuId(isMenuOpen ? null : store.id)}
                onCloseMenu={() => setOpenMenuId(null)}
                handleRowUpdate={handleRowUpdate}
                onOpenTaskModal={onOpenTaskModal}
                mode="mobile-button"
              />
            </div>

            <StorefrontActionMenu
              store={store}
              isMenuOpen={isMenuOpen}
              onToggleMenu={() => setOpenMenuId(isMenuOpen ? null : store.id)}
              onCloseMenu={() => setOpenMenuId(null)}
              handleRowUpdate={handleRowUpdate}
              onOpenTaskModal={onOpenTaskModal}
              mode="mobile-tray"
            />
          </div>
        );
      })}
    </div>
  );
}