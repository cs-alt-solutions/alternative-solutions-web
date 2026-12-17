/* src/components/dashboard/storefronts/manager/StorefrontTable.tsx */
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowUpDown, ChevronDown, ChevronUp } from 'lucide-react';
import { STOREFRONT_MANAGER_COPY } from '@/config/dashboard/manager';
import { ROUTES } from '@/utils/glossary';
import { resolveStoreLogo } from '@/utils/portal';
import BillingStatusBadge, { resolveBillingState } from '@/components/dashboard/core/BillingStatusBadge';
import StorefrontActionMenu from './StorefrontActionMenu';
import StorefrontMobileList from './StorefrontMobileList';
import StorefrontStatusPill from './StorefrontStatusPill';
import { getCategoryLabel, getRowStyle, getStageTiming } from './tableHelpers';

interface TableProps {
  processedData: any[];
  requestSort: (key: string) => void;
  sortConfig: { key: string; direction: 'asc' | 'desc' } | null;
  handleRowUpdate: (id: string, field: string, value: any) => void;
  masterIndustries: { id: string; label: string }[];
  tasks?: any[];
  ideas?: any[];
  onOpenTaskModal?: (storeId: string, taskToEdit?: any) => void;
  isPrototypeView?: boolean;
}

export default function StorefrontTable({
  processedData,
  requestSort,
  sortConfig,
  handleRowUpdate,
  masterIndustries,
  onOpenTaskModal,
  isPrototypeView = false,
}: TableProps) {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const copy = STOREFRONT_MANAGER_COPY.TABLE;

  const getSortIcon = (key: string) => {
    if (sortConfig?.key !== key) {
      return (
        <ArrowUpDown
          size={12}
          className="text-zinc-700 group-hover:text-zinc-500 transition-colors shrink-0"
        />
      );
    }
    return sortConfig.direction === 'asc' ? (
      <ChevronUp size={14} className="text-cyan-400 shrink-0" />
    ) : (
      <ChevronDown size={14} className="text-cyan-400 shrink-0" />
    );
  };

  if (processedData.length === 0) {
    return (
      <div className="rounded-lg border border-zinc-800/50 bg-zinc-950/50 p-6 text-center">
        <span className="text-zinc-600 font-mono text-[10px] uppercase tracking-widest">
          {copy.EMPTY_QUEUE}
        </span>
      </div>
    );
  }

  return (
    <>
      {openMenuId && (
        <div
          className="md:hidden fixed inset-0 z-30 bg-transparent"
          onClick={() => setOpenMenuId(null)}
        />
      )}

      <StorefrontMobileList
        processedData={processedData}
        openMenuId={openMenuId}
        setOpenMenuId={setOpenMenuId}
        handleRowUpdate={handleRowUpdate}
        onOpenTaskModal={onOpenTaskModal}
      />

      <div className="hidden md:block overflow-visible rounded-lg border border-zinc-800/50 bg-zinc-950/50">
        <table className="w-full table-fixed text-left border-collapse select-none">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-900/30 text-[10px] font-black uppercase tracking-widest text-zinc-500">
              <th
                className={`${isPrototypeView ? 'w-[30%]' : 'w-[25%]'} px-4 sm:px-6 py-3.5 cursor-pointer hover:bg-zinc-800/50 transition-colors group`}
                onClick={() => requestSort('business_name')}
              >
                <div className="flex items-center gap-2 truncate">
                  {copy.COL_CLIENT} {getSortIcon('business_name')}
                </div>
              </th>
              <th
                className={`${isPrototypeView ? 'w-[22%]' : 'w-[16%]'} px-4 sm:px-6 py-3.5 cursor-pointer hover:bg-zinc-800/50 transition-colors group`}
                onClick={() => requestSort('category')}
              >
                <div className="flex items-center gap-2 truncate">
                  {copy.COL_CATEGORY} {getSortIcon('category')}
                </div>
              </th>
              {!isPrototypeView && (
                <th
                  className="w-[24%] px-4 sm:px-6 py-3.5 cursor-pointer hover:bg-zinc-800/50 transition-colors group"
                  onClick={() => requestSort('plan_tier')}
                >
                  <div className="flex items-center gap-2 truncate">
                    {copy.COL_BILLING} {getSortIcon('plan_tier')}
                  </div>
                </th>
              )}
              <th
                className={`${isPrototypeView ? 'w-[24%]' : 'w-[17%]'} px-4 sm:px-6 py-3.5 cursor-pointer hover:bg-zinc-800/50 transition-colors group`}
                onClick={() => requestSort('status')}
              >
                <div className="flex items-center gap-2 truncate">
                  {isPrototypeView ? copy.COL_PROTOTYPE_VISIBILITY : copy.COL_STATUS}{' '}
                  {getSortIcon('status')}
                </div>
              </th>
              <th
                className="w-[12%] px-4 sm:px-6 py-3.5 hidden xl:table-cell cursor-pointer hover:bg-zinc-800/50 transition-colors group"
                onClick={() => requestSort('created_at')}
              >
                <div className="flex items-center gap-2 truncate">
                  {copy.COL_TIMELINE} {getSortIcon('created_at')}
                </div>
              </th>
              <th className="w-[6%] px-4 sm:px-6 py-3.5 text-right">{copy.COL_ACTIONS}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/50">
            {processedData.map((store) => {
              const rawStatus = (store.status || 'PENDING_BUILD') as string;
              const isOffline = ['MAINTENANCE', 'HIDDEN', 'CANCELED', 'ON_HOLD'].includes(rawStatus);
              const { hasIssue } = resolveBillingState(store);
              const rawCategory = store.industry_tag || store.category || store.industry || '';
              const { daysInStage, stageBadgeText, formattedCreated, formattedStageDate } =
                getStageTiming(store);
              const logoUrl = resolveStoreLogo(store);

              return (
                <tr
                  key={store.id}
                  className={`transition-colors border-b border-zinc-800/50 ${getRowStyle(rawStatus, isOffline, !!store.is_template, hasIssue)}`}
                >
                  <td className="px-4 sm:px-6 py-3.5 truncate">
                    <Link
                      href={ROUTES.DASHBOARD.STOREFRONT(store.id)}
                      className="flex items-center gap-3 sm:gap-4 min-w-0 group/link"
                      title={`Open ${store.business_name} Command Hub`}
                    >
                      <div className="w-9 h-9 rounded-md bg-zinc-900 border border-zinc-800 group-hover/link:border-cyan-500/50 flex items-center justify-center shrink-0 overflow-hidden transition-colors">
                        {logoUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={logoUrl}
                            alt={store.business_name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="font-bold text-sm text-zinc-600 group-hover/link:text-cyan-400 uppercase transition-colors">
                            {store.business_name?.charAt(0) || '?'}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-sm font-bold text-white group-hover/link:text-cyan-400 tracking-tight truncate transition-colors">
                          {store.business_name}
                        </span>
                        <span className="text-[10px] font-mono text-zinc-500 truncate">
                          /{store.slug}
                        </span>
                      </div>
                    </Link>
                  </td>

                  <td className="px-4 sm:px-6 py-3.5 text-xs font-medium text-zinc-300 truncate">
                    {getCategoryLabel(rawCategory, masterIndustries)}
                  </td>

                  {!isPrototypeView && (
                    <td className="px-4 sm:px-6 py-3.5">
                      <BillingStatusBadge store={store} />
                    </td>
                  )}

                  <td className="px-4 sm:px-6 py-3.5">
                    <StorefrontStatusPill
                      store={store}
                      daysInStage={daysInStage}
                      stageBadgeText={stageBadgeText}
                      handleRowUpdate={handleRowUpdate}
                    />
                  </td>

                  <td className="px-4 sm:px-6 py-3.5 hidden xl:table-cell">
                    <div className="flex flex-col gap-0.5 truncate">
                      <div className="flex items-center gap-2 text-[11px] font-sans">
                        <span className="text-zinc-500 text-[10px] uppercase font-bold tracking-wider">
                          {copy.STAGE_SINCE_PREFIX}
                        </span>
                        <span className="text-zinc-200 font-semibold">{formattedStageDate}</span>
                      </div>
                      <div className="flex items-center gap-2 text-[10px] font-sans">
                        <span className="text-zinc-600 uppercase font-bold tracking-wider">
                          {copy.CREATED_PREFIX}
                        </span>
                        <span className="text-zinc-500">{formattedCreated}</span>
                      </div>
                    </div>
                  </td>

                  <td className="px-4 sm:px-6 py-3.5 text-right">
                    <StorefrontActionMenu
                      store={store}
                      isMenuOpen={openMenuId === store.id}
                      onToggleMenu={() => setOpenMenuId(openMenuId === store.id ? null : store.id)}
                      onCloseMenu={() => setOpenMenuId(null)}
                      handleRowUpdate={handleRowUpdate}
                      onOpenTaskModal={onOpenTaskModal}
                      mode="desktop-popover"
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}