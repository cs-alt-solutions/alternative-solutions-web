/* src/components/dashboard/storefronts/StorefrontsManager.tsx */
'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabase';
import { HardHat, Globe, Clock, FlaskConical, AlertTriangle } from 'lucide-react';
import { STOREFRONT_LIFECYCLE } from '@/config/lifecycle';
import { STOREFRONT_EDITOR_COPY } from '@/config/dashboard';
import { STOREFRONT_MANAGER_COPY } from '@/config/dashboard/manager';
import { classifyStorefront } from '@/config/dashboard/overview';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';
import CollapsibleSection from '@/components/dashboard/core/CollapsibleSection';
import NewStorefrontModal from './NewStorefrontModal';
import StorefrontLegend from './manager/StorefrontLegend';
import StorefrontFilters from './manager/StorefrontFilters';
import StorefrontTable from './manager/StorefrontTable';
import TaskEditorModal from '@/components/dashboard/tasks/TaskEditorModal';

interface StorefrontsManagerProps {
  initialData: any[];
  initialTasks?: any[];
  initialIdeas?: any[];
}

export default function StorefrontsManager({
  initialData,
  initialTasks = [],
  initialIdeas = [],
}: StorefrontsManagerProps) {
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'ALL' | 'CLIENTS' | 'PROTOTYPES'>('CLIENTS');
  const [storefronts, setStorefronts] = useState(initialData);
  const [tasks, setTasks] = useState(initialTasks);
  const [ideas, setIdeas] = useState(initialIdeas);

  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<any | null>(null);
  const [preselectedStoreId, setPreselectedStoreId] = useState('');

  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>({
    key: 'created_at',
    direction: 'desc',
  });
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [planFilter, setPlanFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [collapsedTiers, setCollapsedTiers] = useState<Record<string, boolean>>({});

  const copy = STOREFRONT_MANAGER_COPY;
  const toggleTier = (key: string) => setCollapsedTiers((p) => ({ ...p, [key]: !p[key] }));

  useEffect(() => { setStorefronts(initialData); }, [initialData]);
  useEffect(() => { setTasks(initialTasks); }, [initialTasks]);
  useEffect(() => { setIdeas(initialIdeas); }, [initialIdeas]);

  const availableStatuses = Object.keys(STOREFRONT_LIFECYCLE);
  const availablePlans = Array.from(
    new Set(storefronts.map((s) => s.plan_tier || s.selected_plan).filter(Boolean))
  ) as string[];
  const masterIndustries: { id: string; label: string }[] = STOREFRONT_EDITOR_COPY.INDUSTRIES || [];

  const handleRowUpdate = async (id: string, field: string, value: any) => {
    setStorefronts((prev) => prev.map((s) => (s.id === id ? { ...s, [field]: value } : s)));
    const { error } = await supabase.from('storefronts').update({ [field]: value }).eq('id', id);
    if (error) {
      console.error(`Failed to update ${field}:`, error);
      alert(copy.TABLE.SYNC_ERROR);
    }
  };

  const handleOpenTaskModal = (storeId: string, taskToEdit: any = null) => {
    setPreselectedStoreId(storeId);
    setEditingTask(taskToEdit);
    setIsTaskModalOpen(true);
  };

  const refreshTasksAndStores = async () => {
    const [storesRes, tasksRes] = await Promise.all([
      supabase.from('storefronts').select('*').or('status.neq.PENDING,status.is.null').order('created_at', { ascending: false }),
      supabase.from('tasks').select('*').neq('status', 'DONE').order('created_at', { ascending: false }),
    ]);
    if (storesRes.data) setStorefronts(storesRes.data);
    if (tasksRes.data) setTasks(tasksRes.data);
  };

  const requestSort = (key: string) => {
    const direction = sortConfig?.key === key && sortConfig.direction === 'asc' ? 'desc' : 'asc';
    setSortConfig({ key, direction });
  };

  let processedData = storefronts.filter((store) => {
    if (!store.is_template && (store.status === 'PENDING' || store.status === 'CANCELED')) return false;
    if (!search.trim()) return true;
    const term = search.toLowerCase();
    return store.business_name?.toLowerCase().includes(term) || store.slug?.toLowerCase().includes(term);
  });

  if (activeTab === 'CLIENTS') processedData = processedData.filter((s) => !s.is_template);
  if (activeTab === 'PROTOTYPES') processedData = processedData.filter((s) => s.is_template);
  if (statusFilter !== 'ALL') processedData = processedData.filter((s) => s.status === statusFilter);
  if (planFilter !== 'ALL') processedData = processedData.filter((s) => s.plan_tier === planFilter || s.selected_plan === planFilter);
  if (categoryFilter !== 'ALL') {
    processedData = processedData.filter((s) => (s.industry_tag || s.category || s.industry || copy.FILTERS.DEFAULT_CATEGORY) === categoryFilter);
  }

  if (sortConfig) {
    processedData.sort((a, b) => {
      let aVal = sortConfig.key === 'category' ? (a.industry_tag || a.category || a.industry || '')
        : sortConfig.key === 'plan_tier' ? (a.plan_tier || a.selected_plan || '')
        : sortConfig.key === 'created_at' ? new Date(a.created_at || 0).getTime()
        : (a[sortConfig.key] || '');
      let bVal = sortConfig.key === 'category' ? (b.industry_tag || b.category || b.industry || '')
        : sortConfig.key === 'plan_tier' ? (b.plan_tier || b.selected_plan || '')
        : sortConfig.key === 'created_at' ? new Date(b.created_at || 0).getTime()
        : (b[sortConfig.key] || '');
      if (typeof aVal === 'string') aVal = aVal.toLowerCase();
      if (typeof bVal === 'string') bVal = bVal.toLowerCase();
      return aVal < bVal ? (sortConfig.direction === 'asc' ? -1 : 1) : aVal > bVal ? (sortConfig.direction === 'asc' ? 1 : -1) : 0;
    });
  }

  const attentionData = processedData.filter((s) => classifyStorefront(s) === 'ATTENTION');
  const hasBillingIssue = attentionData.some((s) => ['PAST_DUE', 'PAYMENT_FAILED'].includes((s.status || '').toUpperCase()));
  const activeWorkshopData = processedData.filter((s) => classifyStorefront(s) === 'WORKSHOP');
  const holdingPatternData = processedData.filter((s) => classifyStorefront(s) === 'HOLDING');
  const liveProductionData = processedData.filter((s) => classifyStorefront(s) === 'LIVE');
  const liveTestData = processedData.filter((s) => classifyStorefront(s) === 'TEST');

  const sharedTableProps = {
    requestSort,
    sortConfig,
    handleRowUpdate,
    masterIndustries,
    tasks,
    ideas,
    onOpenTaskModal: handleOpenTaskModal,
  };

  return (
    <div className={DASHBOARD_UI.PAGE}>
      <div className={DASHBOARD_UI.PAGE_HEADER}>
        <div>
          <h1 className={DASHBOARD_UI.TEXT.PAGE_TITLE}>{copy.HEADER.TITLE}</h1>
          <p className={DASHBOARD_UI.TEXT.PAGE_SUBTITLE}>{copy.HEADER.SUBTITLE}</p>
        </div>
        <NewStorefrontModal />
      </div>

      <StorefrontFilters
        search={search} setSearch={setSearch}
        activeTab={activeTab} setActiveTab={setActiveTab}
        categoryFilter={categoryFilter} setCategoryFilter={setCategoryFilter}
        planFilter={planFilter} setPlanFilter={setPlanFilter}
        statusFilter={statusFilter} setStatusFilter={setStatusFilter}
        masterIndustries={masterIndustries}
        availablePlans={availablePlans}
        availableStatuses={availableStatuses}
      />

      <div className={`${DASHBOARD_UI.PANEL} transition-colors duration-500`}>
        <StorefrontLegend />

        {activeTab === 'PROTOTYPES' ? (
          <div>
            <h2 className={`${DASHBOARD_UI.TEXT.SECTION_TITLE} text-fuchsia-400 mb-3 flex items-center gap-2`}>
              <FlaskConical size={14} /> {copy.TIERS.PROTOTYPES_GRID} ({processedData.length})
            </h2>
            <StorefrontTable {...sharedTableProps} processedData={processedData} isPrototypeView={true} />
          </div>
        ) : (
          <div className="space-y-6 sm:space-y-8">
            {attentionData.length > 0 && (
              <CollapsibleSection
                title={hasBillingIssue ? copy.TIERS.BILLING_ALERTS : copy.TIERS.MAINTENANCE_HIDDEN}
                countLabel={String(attentionData.length)}
                icon={AlertTriangle}
                tone={hasBillingIssue ? 'red' : 'yellow'}
                boxed pulseIcon={hasBillingIssue}
                isCollapsed={!!collapsedTiers.attention}
                onToggle={() => toggleTier('attention')}
              >
                <StorefrontTable {...sharedTableProps} processedData={attentionData} />
              </CollapsibleSection>
            )}

            <CollapsibleSection
              title={copy.TIERS.WORKSHOP}
              countLabel={`${activeWorkshopData.length} / 5`}
              icon={HardHat} tone="cyan"
              isCollapsed={!!collapsedTiers.workshop}
              onToggle={() => toggleTier('workshop')}
            >
              <StorefrontTable {...sharedTableProps} processedData={activeWorkshopData} />
            </CollapsibleSection>

            <CollapsibleSection
              title={copy.TIERS.HOLDING}
              countLabel={String(holdingPatternData.length)}
              icon={Clock} tone="amber"
              isCollapsed={!!collapsedTiers.holding}
              onToggle={() => toggleTier('holding')}
            >
              <StorefrontTable {...sharedTableProps} processedData={holdingPatternData} />
            </CollapsibleSection>

            <CollapsibleSection
              title={copy.TIERS.PRODUCTION}
              countLabel={String(liveProductionData.length)}
              icon={Globe} tone="emerald"
              isCollapsed={!!collapsedTiers.production}
              onToggle={() => toggleTier('production')}
            >
              <StorefrontTable {...sharedTableProps} processedData={liveProductionData} />
            </CollapsibleSection>

            {liveTestData.length > 0 && (
              <CollapsibleSection
                title={copy.TIERS.LIVE_TEST}
                countLabel={String(liveTestData.length)}
                note={copy.TIERS.LIVE_TEST_NOTE}
                icon={FlaskConical} tone="zinc" topDivider
                isCollapsed={!!collapsedTiers.live_test}
                onToggle={() => toggleTier('live_test')}
              >
                <StorefrontTable {...sharedTableProps} processedData={liveTestData} />
              </CollapsibleSection>
            )}
          </div>
        )}
      </div>

      {isTaskModalOpen && (
        <TaskEditorModal
          task={editingTask}
          preselectedStorefrontId={preselectedStoreId}
          onClose={() => { setIsTaskModalOpen(false); setEditingTask(null); setPreselectedStoreId(''); }}
          onSuccess={refreshTasksAndStores}
        />
      )}
    </div>
  );
}