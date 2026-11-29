/* src/components/dashboard/storefronts/editor/logistics/DaySchedulePicker.tsx */
'use client';

import React, { useState } from 'react';
import { CalendarDays, X, Clock, ChevronDown } from 'lucide-react';
import { WEEK_DAYS, ScheduleMode } from '@/config/dashboard/editor';

interface DaySchedulePickerProps {
  days?: string[];
  scheduleMode?: ScheduleMode;
  scheduleWindow?: string;
  onChange: (patch: { days?: string[]; scheduleMode?: ScheduleMode; scheduleWindow?: string }) => void;
}

const TIME_OPTIONS: string[] = (() => {
  const slots: string[] = [];
  // Order 5:00 AM -> 11:30 PM first, then 12:00 AM -> 4:30 AM so business hours sit at the top
  for (let offset = 0; offset < 48; offset++) {
    const totalMinutes = (5 * 60 + offset * 30) % (24 * 60);
    const h24 = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    const period = h24 >= 12 ? 'PM' : 'AM';
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    slots.push(`${h12}:${mins === 0 ? '00' : '30'} ${period}`);
  }
  return slots;
})();

function normalizeTime(hourStr: string, minStr: string | undefined, period: string): string {
  const h = parseInt(hourStr, 10);
  const m = minStr ? minStr.padStart(2, '0') : '00';
  return `${h}:${m} ${period.toUpperCase()}`;
}

function parseScheduleWindow(raw: string): { start: string; end: string; note: string } {
  const trimmed = raw.trim();
  if (!trimmed) return { start: '', end: '', note: '' };

  const rangeMatch = trimmed.match(
    /^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)\s*(?:-|–|—|to)\s*(\d{1,2})(?::(\d{2}))?\s*(AM|PM)(?:\s*[·•|,/-]\s*(.*))?$/i
  );
  if (rangeMatch) {
    return {
      start: normalizeTime(rangeMatch[1], rangeMatch[2], rangeMatch[3]),
      end: normalizeTime(rangeMatch[4], rangeMatch[5], rangeMatch[6]),
      note: (rangeMatch[7] || '').trim(),
    };
  }

  const singleMatch = trimmed.match(
    /^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)(?:\s*[·•|,/-]\s*(.*))?$/i
  );
  if (singleMatch) {
    return {
      start: normalizeTime(singleMatch[1], singleMatch[2], singleMatch[3]),
      end: '',
      note: (singleMatch[4] || '').trim(),
    };
  }

  return { start: '', end: '', note: trimmed };
}

function formatScheduleWindow(start: string, end: string, note: string): string {
  const cleanNote = note.trim();
  const timePart = start && end ? `${start} – ${end}` : start || end;
  if (timePart && cleanNote) return `${timePart} · ${cleanNote}`;
  return timePart || cleanNote;
}

export default function DaySchedulePicker({
  days = [],
  scheduleMode = 'active',
  scheduleWindow = '',
  onChange,
}: DaySchedulePickerProps) {
  const hasSchedule = days.length > 0 || scheduleWindow.trim().length > 0;
  const [isOpen, setIsOpen] = useState(hasSchedule);

  const initial = parseScheduleWindow(scheduleWindow);
  const [startTime, setStartTime] = useState(initial.start);
  const [endTime, setEndTime] = useState(initial.end);
  const [note, setNote] = useState(initial.note);

  const commitTimeChange = (nextStart: string, nextEnd: string, nextNote: string) => {
    setStartTime(nextStart);
    setEndTime(nextEnd);
    setNote(nextNote);
    onChange({ scheduleWindow: formatScheduleWindow(nextStart, nextEnd, nextNote) });
  };

  const toggleDay = (dayKey: string) => {
    const nextDays = days.includes(dayKey)
      ? days.filter((d) => d !== dayKey)
      : [...days, dayKey];
    onChange({ days: nextDays });
  };

  const applyDayPreset = (preset: 'weekdays' | 'weekends' | 'all') => {
    const keys = WEEK_DAYS.map((d) => d.key);
    if (preset === 'all') return onChange({ days: keys });
    if (preset === 'weekends') return onChange({ days: keys.filter((k) => k === 'sun' || k === 'sat') });
    onChange({ days: keys.filter((k) => k !== 'sun' && k !== 'sat') });
  };

  const handleClear = () => {
    setStartTime('');
    setEndTime('');
    setNote('');
    onChange({ days: [], scheduleMode: 'active', scheduleWindow: '' });
    setIsOpen(false);
  };

  if (!isOpen && !hasSchedule) {
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="w-full py-1.5 px-2.5 rounded-md border border-dashed border-zinc-800 hover:border-indigo-500/40 bg-zinc-950/60 hover:bg-indigo-500/5 text-[10px] font-bold uppercase tracking-wider text-zinc-400 hover:text-indigo-300 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
      >
        <CalendarDays size={12} className="text-indigo-400" />
        <span>Attach Weekly Schedule / Days</span>
      </button>
    );
  }

  const isBlackout = scheduleMode === 'blackout';
  const startOptions = startTime && !TIME_OPTIONS.includes(startTime) ? [startTime, ...TIME_OPTIONS] : TIME_OPTIONS;
  const endOptions = endTime && !TIME_OPTIONS.includes(endTime) ? [endTime, ...TIME_OPTIONS] : TIME_OPTIONS;

  return (
    <div className="p-2.5 rounded-lg bg-zinc-950 border border-zinc-800 space-y-2.5">
      {/* Header + Mode Switch */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center bg-black rounded-md p-0.5 border border-zinc-800">
          <button
            type="button"
            onClick={() => onChange({ scheduleMode: 'active' })}
            className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
              !isBlackout ? 'bg-indigo-500/20 text-indigo-300' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            Active Days
          </button>
          <button
            type="button"
            onClick={() => onChange({ scheduleMode: 'blackout' })}
            className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
              isBlackout ? 'bg-rose-500/20 text-rose-300' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            Off / No-Travel
          </button>
        </div>

        <button
          type="button"
          onClick={handleClear}
          className="text-[9px] font-mono uppercase text-zinc-500 hover:text-rose-400 flex items-center gap-0.5 cursor-pointer"
          title="Remove schedule"
        >
          <X size={11} /> Clear
        </button>
      </div>

      {/* Quick Day Presets */}
      <div className="flex items-center justify-between text-[9px] font-mono uppercase tracking-wider text-zinc-500">
        <span>Days</span>
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={() => applyDayPreset('weekdays')} className="hover:text-indigo-300 cursor-pointer">
            M–F
          </button>
          <span className="opacity-30">·</span>
          <button type="button" onClick={() => applyDayPreset('weekends')} className="hover:text-indigo-300 cursor-pointer">
            Wknd
          </button>
          <span className="opacity-30">·</span>
          <button type="button" onClick={() => applyDayPreset('all')} className="hover:text-indigo-300 cursor-pointer">
            All
          </button>
        </div>
      </div>

      {/* Clickable 7-Day Strip */}
      <div className="grid grid-cols-7 gap-1">
        {WEEK_DAYS.map((day) => {
          const isSelected = days.includes(day.key);
          const activeStyles = isBlackout
            ? 'bg-rose-500/20 border-rose-500/50 text-rose-300 line-through'
            : 'bg-indigo-500 border-indigo-400 text-white shadow-sm shadow-indigo-500/30';

          return (
            <button
              key={day.key}
              type="button"
              onClick={() => toggleDay(day.key)}
              title={day.label}
              className={`py-1.5 rounded-md border text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                isSelected
                  ? activeStyles
                  : 'bg-zinc-900/70 border-zinc-800 text-zinc-500 hover:text-zinc-200 hover:border-zinc-700'
              }`}
            >
              {day.short}
            </button>
          );
        })}
      </div>

      {/* Structured Time Range Dropdowns */}
      {!isBlackout && (
        <div className="grid grid-cols-2 gap-1.5">
          <div className="relative">
            <Clock size={11} className="text-zinc-500 absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              aria-label="Start time"
              value={startTime}
              onChange={(e) => commitTimeChange(e.target.value, endTime, note)}
              className="w-full bg-black/60 border border-zinc-800 rounded-md pl-6 pr-6 py-1.5 text-[11px] text-zinc-200 focus:border-indigo-500 outline-none appearance-none cursor-pointer"
            >
              <option value="" className="bg-zinc-950 text-zinc-500">Start time...</option>
              {startOptions.map((t) => (
                <option key={`start-${t}`} value={t} className="bg-zinc-950 text-zinc-100">
                  {t}
                </option>
              ))}
            </select>
            <ChevronDown size={11} className="text-zinc-500 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <div className="relative">
            <Clock size={11} className="text-zinc-500 absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              aria-label="End time"
              value={endTime}
              onChange={(e) => commitTimeChange(startTime, e.target.value, note)}
              className="w-full bg-black/60 border border-zinc-800 rounded-md pl-6 pr-6 py-1.5 text-[11px] text-zinc-200 focus:border-indigo-500 outline-none appearance-none cursor-pointer"
            >
              <option value="" className="bg-zinc-950 text-zinc-500">End time...</option>
              {endOptions.map((t) => (
                <option key={`end-${t}`} value={t} className="bg-zinc-950 text-zinc-100">
                  {t}
                </option>
              ))}
            </select>
            <ChevronDown size={11} className="text-zinc-500 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      )}

      {/* Optional Short Note */}
      <input
        value={note}
        onChange={(e) => commitTimeChange(startTime, endTime, e.target.value)}
        placeholder={isBlackout ? 'Note (e.g., No Travel / Closed)' : 'Optional note (e.g., Drops & Pickups Only)'}
        className="w-full bg-black/60 border border-zinc-800 rounded-md px-2.5 py-1.5 text-[11px] text-zinc-200 placeholder:text-zinc-600 focus:border-indigo-500 outline-none"
      />
    </div>
  );
}