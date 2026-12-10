/* src/components/portal/support/SupportComposeForm.tsx */
'use client';

import React from 'react';
import { AlertTriangle, CheckCircle2, ChevronDown, Clock, Mail, Send } from 'lucide-react';
import { PORTAL_COPY } from '@/config/clients/portal';
import type { PortalTheme } from '../core/theme';

interface SupportComposeFormProps {
  currentTheme: PortalTheme;
  priority: string;
  subject: string;
  message: string;
  isSending: boolean;
  isSent: boolean;
  onPriorityChange: (val: string) => void;
  onSubjectChange: (val: string) => void;
  onMessageChange: (val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function SupportComposeForm({
  currentTheme,
  priority,
  subject,
  message,
  isSending,
  isSent,
  onPriorityChange,
  onSubjectChange,
  onMessageChange,
  onSubmit,
}: SupportComposeFormProps) {
  const copy = PORTAL_COPY.support;
  const activeCategoryDesc = copy.categories.find((c) => c.label === priority)?.description;

  return (
    <div className="w-full lg:w-100 shrink-0 space-y-6 flex flex-col">
      <form
        onSubmit={onSubmit}
        className="bg-zinc-950/80 border border-white/5 rounded-3xl p-6 shadow-xl flex flex-col backdrop-blur-sm relative overflow-hidden group"
      >
        <div
          className={`absolute -top-32 -right-32 w-64 h-64 ${currentTheme.bg} rounded-full blur-[80px] pointer-events-none opacity-10 group-hover:opacity-20 transition-opacity`}
        />

        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/5 relative z-10">
          <Mail className={`w-5 h-5 ${currentTheme.text}`} />
          <h3 className="text-sm font-bold text-white uppercase tracking-widest">New Message</h3>
        </div>

        <div className="space-y-5 flex-1 relative z-10">
          <div>
            <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-2 block">
              Category
            </label>
            <div className="grid grid-cols-2 gap-2 mb-2">
              {copy.categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onPriorityChange(cat.label)}
                  className={`py-2.5 px-2 rounded-xl text-[9px] font-bold uppercase tracking-widest transition-all border cursor-pointer ${
                    priority === cat.label
                      ? `${currentTheme.bg} ${currentTheme.text} ${currentTheme.border} shadow-md`
                      : 'bg-black/40 border-white/5 text-zinc-500 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
            <p className="text-[10px] text-zinc-500 font-medium leading-relaxed px-1">
              {activeCategoryDesc}
            </p>
          </div>

          <div>
            <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-2 block">
              Related Area
            </label>
            <div className="relative">
              <select
                value={subject}
                onChange={(e) => onSubjectChange(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-4 pr-10 text-sm text-white focus:outline-none focus:border-cyan-500/50 transition-colors appearance-none cursor-pointer shadow-inner"
              >
                <option value="" disabled>
                  Select an area...
                </option>
                {copy.topics.map((topic) => (
                  <option key={topic} value={topic}>
                    {topic}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 pointer-events-none" />
            </div>
          </div>

          <div className="flex-1 flex flex-col">
            <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-2 block">
              Message
            </label>
            <textarea
              value={message}
              onChange={(e) => onMessageChange(e.target.value)}
              placeholder="What's going on?"
              className="w-full min-h-32 bg-black/40 border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:outline-none focus:border-cyan-500/50 transition-colors placeholder:text-zinc-700 resize-none shadow-inner"
            />
          </div>
        </div>

        <div className="mt-6 pt-5 border-t border-white/5 relative z-10">
          <button
            type="submit"
            disabled={isSending || !subject || !message.trim()}
            className={`w-full flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all disabled:opacity-50 cursor-pointer ${
              isSent
                ? 'bg-emerald-500 text-emerald-950 shadow-[0_0_15px_rgba(16,185,129,0.4)]'
                : 'bg-white text-black hover:bg-zinc-200'
            }`}
          >
            {isSending ? (
              copy.btnSending
            ) : isSent ? (
              <>
                <CheckCircle2 className="w-4 h-4" /> {copy.btnSent}
              </>
            ) : (
              <>
                <Send className="w-4 h-4" /> {copy.btnSend}
              </>
            )}
          </button>
        </div>
      </form>

      <div className="bg-zinc-950/80 border border-white/5 rounded-3xl p-6 shadow-xl">
        <div className="flex items-center gap-3 mb-3">
          <div className={`p-1.5 ${currentTheme.bg} border ${currentTheme.border} rounded-md ${currentTheme.text}`}>
            <Clock size={14} />
          </div>
          <h3 className="text-xs font-bold text-white uppercase tracking-widest">
            {copy.expectTitle}
          </h3>
        </div>
        <p className="text-[11px] text-zinc-400 leading-relaxed">{copy.expectBody}</p>
      </div>

      <div className="bg-rose-950/10 border border-rose-500/10 rounded-3xl p-6 shadow-xl">
        <div className="flex items-center gap-3 mb-3">
          <div className="p-1.5 bg-rose-500/10 border border-rose-500/20 rounded-md text-rose-400">
            <AlertTriangle size={14} />
          </div>
          <h3 className="text-xs font-bold text-white uppercase tracking-widest">
            {copy.emergencyTitle}
          </h3>
        </div>
        <p className="text-[11px] text-zinc-400 leading-relaxed">{copy.emergencyBody}</p>
      </div>
    </div>
  );
}