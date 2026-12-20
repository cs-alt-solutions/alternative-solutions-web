/* src/components/portal/support/SupportComposeForm.tsx */
'use client';

import React from 'react';
import { CheckCircle2, ChevronDown, Mail, Send, X } from 'lucide-react';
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
  onClose?: () => void;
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
  onClose,
}: SupportComposeFormProps) {
  const copy = PORTAL_COPY.support;
  const activeCategoryDesc = copy.categories.find((c) => c.label === priority)?.description;

  return (
    <form
      onSubmit={onSubmit}
      className="bg-zinc-950 border border-white/10 rounded-3xl p-6 shadow-2xl flex flex-col relative overflow-hidden w-full"
    >
      <div
        className={`absolute -top-32 -right-32 w-64 h-64 ${currentTheme.bg} rounded-full blur-[80px] pointer-events-none opacity-15`}
      />

      <div className="flex items-center justify-between gap-3 mb-5 pb-4 border-b border-white/5 relative z-10">
        <div className="flex items-center gap-3">
          <Mail className={`w-5 h-5 ${currentTheme.text}`} />
          <h3 className="text-sm font-bold text-white uppercase tracking-widest">New Message</h3>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-500 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
            aria-label="Close composer"
          >
            <X size={16} />
          </button>
        )}
      </div>

      <div className="space-y-4 flex-1 relative z-10">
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
              className="w-full bg-black/50 border border-white/10 rounded-xl py-3 pl-4 pr-10 text-sm text-white focus:outline-none focus:border-cyan-500/50 transition-colors appearance-none cursor-pointer shadow-inner"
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

        <div>
          <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-2 block">
            Message
          </label>
          <textarea
            value={message}
            onChange={(e) => onMessageChange(e.target.value)}
            placeholder="What's going on?"
            className="w-full min-h-32 bg-black/50 border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:outline-none focus:border-cyan-500/50 transition-colors placeholder:text-zinc-700 resize-none shadow-inner"
          />
        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-white/5 relative z-10 flex items-center justify-end gap-2.5">
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-3 rounded-xl border border-white/10 text-zinc-400 hover:text-white text-xs font-bold uppercase tracking-widest transition-colors cursor-pointer"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={isSending || !subject || !message.trim()}
          className={`flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all disabled:opacity-50 cursor-pointer ${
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
  );
}
