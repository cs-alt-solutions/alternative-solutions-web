/* src/components/dashboard/tasks/TaskCard.tsx */
'use client';

import React from 'react';
import { CheckCircle2, Clock, PlayCircle, Trash2, ChevronDown, Calendar } from 'lucide-react';

interface TaskCardProps {
  task: any;
  onUpdateStatus: (id: string, status: string) => void;
  onDelete: (id: string) => void;
  onEdit?: (task: any) => void;
}

function formatDueDate(raw?: string | null): { label: string; isOverdue: boolean } | null {
  if (!raw) return null;
  const datePart = String(raw).split('T')[0];
  const parts = datePart.split('-').map(Number);
  const parsed =
    parts.length === 3 ? new Date(parts[0], parts[1] - 1, parts[2]) : new Date(raw);

  if (Number.isNaN(parsed.getTime())) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return {
    label: parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    isOverdue: parsed.getTime() < today.getTime(),
  };
}

export default function TaskCard({ task, onUpdateStatus, onDelete, onEdit }: TaskCardProps) {
  const normPriority = (task.priority || 'LOW').toUpperCase();
  const normStatus = (task.status || 'TODO').toUpperCase().replace(/\s+/g, '_');

  const priorityColors: Record<string, string> = {
    CRITICAL: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
    HIGH: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    MEDIUM: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
    LOW: 'text-zinc-400 bg-white/5 border-white/10',
  };

  const isDone = normStatus === 'DONE';
  const StatusIcon = isDone ? CheckCircle2 : normStatus === 'IN_PROGRESS' ? PlayCircle : Clock;
  const dueInfo = formatDueDate(task.due_date);

  return (
    <div
      onClick={() => onEdit && onEdit(task)}
      className={`group flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-3.5 hover:bg-zinc-900/60 transition-colors cursor-pointer ${
        isDone ? 'opacity-60' : ''
      }`}
    >
      <div className="flex items-start gap-3 flex-1 min-w-0">
        <div
          className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${
            isDone
              ? 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/20'
              : normStatus === 'IN_PROGRESS'
                ? 'text-cyan-400 bg-cyan-500/10 border border-cyan-500/20'
                : 'text-zinc-500 bg-zinc-950 border border-zinc-800'
          }`}
        >
          <StatusIcon size={14} />
        </div>

        <div className="flex flex-col min-w-0">
          <span
            className={`text-sm font-semibold leading-snug ${
              isDone ? 'text-zinc-500 line-through' : 'text-zinc-100 group-hover:text-white'
            }`}
          >
            {task.title}
          </span>
          {task.description && (
            <span className="text-xs text-zinc-500 line-clamp-1 mt-0.5">{task.description}</span>
          )}
        </div>
      </div>

      <div
        className="flex flex-wrap items-center gap-2 shrink-0 pl-9 sm:pl-0"
        onClick={(e) => e.stopPropagation()}
      >
        {dueInfo && (
          <span
            className={`inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-md border ${
              !isDone && dueInfo.isOverdue
                ? 'text-rose-400 bg-rose-500/10 border-rose-500/30'
                : 'text-zinc-400 bg-zinc-950 border-zinc-800'
            }`}
          >
            <Calendar size={10} />
            {dueInfo.label}
          </span>
        )}

        <div className="relative">
          <select
            value={normStatus}
            onChange={(e) => onUpdateStatus(task.id, e.target.value)}
            className={`appearance-none cursor-pointer inline-flex items-center pr-6 pl-2.5 py-1 rounded-lg border outline-none text-[10px] font-mono font-bold uppercase tracking-wider transition-colors ${
              isDone
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25'
                : normStatus === 'IN_PROGRESS'
                  ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/25'
                  : 'bg-zinc-950 text-zinc-300 border-zinc-800 hover:border-zinc-600'
            }`}
          >
            <option value="TODO" className="bg-zinc-900 text-white">
              TODO
            </option>
            <option value="IN_PROGRESS" className="bg-zinc-900 text-white">
              IN PROGRESS
            </option>
            <option value="DONE" className="bg-zinc-900 text-white">
              DONE
            </option>
          </select>
          <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none">
            <ChevronDown
              size={11}
              className={isDone ? 'text-emerald-400/70' : 'text-zinc-500'}
            />
          </div>
        </div>

        <span
          className={`text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-1 rounded-lg border ${
            priorityColors[normPriority] || priorityColors.LOW
          }`}
        >
          {normPriority}
        </span>

        <button
          type="button"
          onClick={() => onDelete(task.id)}
          className="p-1.5 rounded-lg text-zinc-600 hover:text-rose-400 hover:bg-rose-500/10 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-all cursor-pointer"
          title="Delete Task"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}