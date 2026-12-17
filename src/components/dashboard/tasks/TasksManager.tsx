/* src/components/dashboard/tasks/TasksManager.tsx */
'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabase';
import { Plus, Filter } from 'lucide-react';
import TaskBoard from './TaskBoard';
import TaskEditorModal from './TaskEditorModal';
import { TASK_COPY } from '@/config/dashboard/tasks';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';
import { quickUpdateStorefrontStatus } from '@/app/actions/storefronts';

type StatusFilter = 'ACTIVE' | 'ALL' | 'DONE';

export default function TasksManager() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [selectedClientFilter, setSelectedClientFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ACTIVE');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<any | null>(null);

  const copy = TASK_COPY.HEADER;

  const fetchCoreData = async () => {
    const [{ data: clientData }, { data: taskData }] = await Promise.all([
      supabase
        .from('storefronts')
        .select('id, business_name, status')
        .eq('is_template', false)
        .not('status', 'in', '("PENDING","CANCELED","PROTOTYPE")')
        .order('business_name', { ascending: true }),
      supabase
        .from('tasks')
        .select('*')
        .order('created_at', { ascending: false }),
    ]);

    if (clientData) setClients(clientData);
    if (taskData) setTasks(taskData);
  };

  useEffect(() => {
    fetchCoreData();
  }, []);

  const handleUpdateStatus = async (taskId: string, newStatus: string) => {
    const targetTask = tasks.find((t) => t.id === taskId);
    const normalizedStatus = newStatus.toUpperCase();
    const completedAt = normalizedStatus === 'DONE' ? new Date().toISOString() : null;

    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId ? { ...t, status: normalizedStatus, completed_at: completedAt } : t
      )
    );

    const { error } = await supabase
      .from('tasks')
      .update({ status: normalizedStatus, completed_at: completedAt })
      .eq('id', taskId);

    if (error) {
      console.error('Failed to update task status:', error);
      fetchCoreData();
      return;
    }

    // Auto-sync storefront status if an "Awaiting..." task is marked DONE from the board
    if (targetTask?.storefront_id && targetTask?.title?.toLowerCase().startsWith('awaiting')) {
      const targetClient = clients.find((c) => c.id === targetTask.storefront_id);
      if (normalizedStatus === 'DONE' && targetClient?.status === 'AWAITING_ASSETS') {
        await quickUpdateStorefrontStatus(targetTask.storefront_id, 'CONTENT_ASSEMBLY', {
          type: 'CONTENT_ASSEMBLY',
          message: `Dependency resolved (${targetTask.title}). Resuming build in Active Workshop.`,
          timestamp: new Date().toISOString(),
        });
        fetchCoreData();
      }
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!window.confirm(TASK_COPY.MODAL.CONFIRM_DELETE)) return;
    setTasks((prev) => prev.filter((t) => t.id !== taskId));

    const { error } = await supabase.from('tasks').delete().eq('id', taskId);
    if (error) {
      console.error('Failed to delete task:', error);
      fetchCoreData();
    }
  };

  const handleEditTask = (task: any) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const clientFilteredTasks =
    selectedClientFilter === 'ALL'
      ? tasks
      : selectedClientFilter === 'INTERNAL'
        ? tasks.filter((t) => !t.storefront_id)
        : tasks.filter((t) => t.storefront_id === selectedClientFilter);

  const filteredTasks = clientFilteredTasks.filter((t) => {
    const isDone = (t.status || '').toUpperCase() === 'DONE';
    if (statusFilter === 'ACTIVE') return !isDone;
    if (statusFilter === 'DONE') return isDone;
    return true;
  });

  const activeCount = clientFilteredTasks.filter(
    (t) => (t.status || '').toUpperCase() !== 'DONE'
  ).length;
  const doneCount = clientFilteredTasks.length - activeCount;

  return (
    <div className="w-full space-y-6 animate-in fade-in duration-300">
      <div className={DASHBOARD_UI.PAGE_HEADER}>
        <div>
          <h1 className={DASHBOARD_UI.TEXT.PAGE_TITLE}>{copy.TITLE}</h1>
          <p className={DASHBOARD_UI.TEXT.PAGE_SUBTITLE}>{copy.SUBTITLE}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* STATUS FILTER PILLS */}
          <div className="inline-flex items-center p-1 rounded-xl bg-zinc-950 border border-zinc-800/80">
            {(
              [
                { id: 'ACTIVE', label: `Active (${activeCount})` },
                { id: 'ALL', label: `All (${clientFilteredTasks.length})` },
                { id: 'DONE', label: `Done (${doneCount})` },
              ] as const
            ).map((pill) => {
              const isSelected = statusFilter === pill.id;
              return (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setStatusFilter(pill.id)}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-mono uppercase tracking-wider transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 font-bold'
                      : 'text-zinc-400 hover:text-white border border-transparent'
                  }`}
                >
                  {pill.label}
                </button>
              );
            })}
          </div>

          {/* CLIENT FILTER */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500 pointer-events-none" />
            <select
              value={selectedClientFilter}
              onChange={(e) => setSelectedClientFilter(e.target.value)}
              className="bg-zinc-950 border border-zinc-800 focus:border-cyan-500/50 rounded-xl pl-8 pr-4 py-2 text-[11px] font-mono uppercase tracking-wider text-zinc-300 outline-none transition-all cursor-pointer"
            >
              <option value="ALL">{copy.FILTER_ALL_CLIENTS}</option>
              <option value="INTERNAL">{copy.INTERNAL_OPTION}</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.business_name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingTask(null);
              setIsModalOpen(true);
            }}
            className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-zinc-950 font-black text-xs uppercase tracking-widest px-4 py-2 rounded-xl transition-all shadow-[0_0_15px_rgba(6,182,212,0.25)] cursor-pointer"
          >
            <Plus size={15} /> {copy.BTN_NEW}
          </button>
        </div>
      </div>

      <TaskBoard
        tasks={filteredTasks}
        clients={clients}
        onUpdateStatus={handleUpdateStatus}
        onDeleteTask={handleDeleteTask}
        onEditTask={handleEditTask}
      />

      {isModalOpen && (
        <TaskEditorModal
          task={editingTask}
          preselectedStorefrontId={
            selectedClientFilter !== 'ALL' && selectedClientFilter !== 'INTERNAL'
              ? selectedClientFilter
              : ''
          }
          onClose={() => {
            setIsModalOpen(false);
            setEditingTask(null);
          }}
          onSuccess={fetchCoreData}
        />
      )}
    </div>
  );
}