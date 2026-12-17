/* src/components/dashboard/tasks/TaskBoard.tsx */
'use client';

import React from 'react';
import TaskCard from './TaskCard';
import { Briefcase, Layers, CheckCircle2 } from 'lucide-react';
import { TASK_COPY } from '@/config/dashboard/tasks';
import { DASHBOARD_UI } from '@/components/dashboard/core/ui';

interface TaskBoardProps {
  tasks: any[];
  clients: any[];
  onUpdateStatus: (id: string, status: string) => void;
  onDeleteTask: (id: string) => void;
  onEditTask?: (task: any) => void;
}

const PRIORITY_RANK: Record<string, number> = {
  CRITICAL: 0,
  HIGH: 1,
  MEDIUM: 2,
  LOW: 3,
};

export default function TaskBoard({
  tasks,
  clients,
  onUpdateStatus,
  onDeleteTask,
  onEditTask,
}: TaskBoardProps) {
  const groupedTasks = tasks.reduce<Record<string, any[]>>((acc, task) => {
    const key = task.storefront_id || 'internal';
    if (!acc[key]) acc[key] = [];
    acc[key].push(task);
    return acc;
  }, {});

  // Sort groups: Internal HQ first if present, then alphabetically by client name
  const sortedEntries = Object.entries(groupedTasks).sort(([keyA], [keyB]) => {
    if (keyA === 'internal') return -1;
    if (keyB === 'internal') return 1;
    const nameA = clients.find((c) => c.id === keyA)?.business_name || '';
    const nameB = clients.find((c) => c.id === keyB)?.business_name || '';
    return nameA.localeCompare(nameB);
  });

  if (tasks.length === 0) {
    return (
      <div className="p-14 border border-dashed border-zinc-800 rounded-2xl flex flex-col items-center justify-center text-center bg-zinc-950/40">
        <CheckCircle2 size={28} className="text-zinc-700 mb-3" />
        <p className="text-zinc-500 font-mono text-xs uppercase tracking-widest">
          {TASK_COPY.BOARD.EMPTY_COLUMN}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-in fade-in duration-300 pb-12">
      {sortedEntries.map(([clientId, clientTasks]) => {
        const client = clients.find((c) => c.id === clientId);
        const clientName = client
          ? client.business_name
          : clientId === 'internal'
            ? TASK_COPY.HEADER.INTERNAL_OPTION
            : 'Client Workspace';

        // Order within each client: active before done, then by priority
        const orderedTasks = [...clientTasks].sort((a, b) => {
          const aDone = (a.status || '').toUpperCase() === 'DONE' ? 1 : 0;
          const bDone = (b.status || '').toUpperCase() === 'DONE' ? 1 : 0;
          if (aDone !== bDone) return aDone - bDone;
          const aRank = PRIORITY_RANK[(a.priority || 'LOW').toUpperCase()] ?? 3;
          const bRank = PRIORITY_RANK[(b.priority || 'LOW').toUpperCase()] ?? 3;
          return aRank - bRank;
        });

        const openCount = orderedTasks.filter(
          (t) => (t.status || '').toUpperCase() !== 'DONE'
        ).length;

        return (
          <section key={clientId} className={DASHBOARD_UI.PANEL}>
            <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-zinc-800/80 bg-zinc-950/60">
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-cyan-400 shrink-0">
                  {clientId === 'internal' ? <Layers size={14} /> : <Briefcase size={14} />}
                </div>
                <h2 className="text-sm font-black text-white uppercase tracking-wider truncate">
                  {clientName}
                </h2>
              </div>

              <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-400 shrink-0">
                {openCount} Open · {orderedTasks.length} Total
              </span>
            </div>

            <div className={DASHBOARD_UI.LIST}>
              {orderedTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onUpdateStatus={onUpdateStatus}
                  onDelete={onDeleteTask}
                  onEdit={onEditTask}
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}