/* src/components/dashboard/core/ui.ts */

/**
 * SINGLE SOURCE OF TRUTH: Admin Dashboard Design System
 * Controls global layout shells, hairline surfaces, typography scale, and editor controls.
 */
export const DASHBOARD_UI = {
  // 1. Page Shells
  PAGE: 'p-4 md:p-6 w-full space-y-5 animate-in fade-in duration-500',
  PAGE_HEADER: 'flex flex-col md:flex-row items-start md:items-end justify-between gap-3 pb-4 border-b border-zinc-800/70',

  // 2. Unified Surfaces (No boxes-inside-boxes)
  PANEL: 'bg-zinc-950/60 border border-zinc-800/70 rounded-2xl p-5',
  PANEL_FLUSH: 'bg-zinc-950/60 border border-zinc-800/70 rounded-2xl overflow-hidden',
  PANEL_HEADER: 'flex items-center justify-between mb-4',
  HAIRLINE_GRID: 'border border-zinc-800/70 rounded-2xl overflow-hidden bg-zinc-800/60 gap-px',
  HAIRLINE_CELL: 'bg-zinc-950/90 hover:bg-zinc-900/70 transition-colors px-6 py-5',

  // 3. Hairline Lists & Rows
  LIST: 'divide-y divide-zinc-800/60',
  LIST_ROW: 'flex items-center justify-between py-3 first:pt-0 last:pb-0 group',

  // 4. Typography Scale
  TEXT: {
    PAGE_TITLE: 'text-2xl md:text-3xl font-black text-white tracking-tight uppercase',
    PAGE_SUBTITLE: 'text-sm text-zinc-400 mt-1',
    SECTION_TITLE: 'text-xs font-black text-white uppercase tracking-widest',
    EYEBROW: 'text-[11px] font-black text-zinc-400 uppercase tracking-widest',
    BODY: 'text-sm font-semibold text-zinc-200',
    BODY_MUTED: 'text-xs text-zinc-400',
    META: 'text-[11px] font-mono text-zinc-400',
    STAT: 'text-xl sm:text-2xl font-black text-white',
    ACTION_LINK: 'flex items-center gap-1 text-[11px] font-bold uppercase tracking-widest text-zinc-400 hover:text-cyan-400 transition-colors shrink-0',
  },

  // 5. Controls & Pills
  CONTROL: {
    INPUT: 'w-full bg-zinc-900/70 border border-zinc-800 rounded-lg px-3 py-2 text-xs sm:text-sm font-mono text-zinc-200 focus:text-cyan-400 focus:border-cyan-500 outline-none transition-colors',
    SELECT: 'w-full bg-zinc-900/80 border border-zinc-800 rounded-lg pl-3 pr-8 py-2 text-xs sm:text-sm font-mono text-cyan-400 focus:border-cyan-500 outline-none transition-colors appearance-none cursor-pointer disabled:opacity-50',
    BTN_PRIMARY: 'flex items-center justify-center gap-2 bg-cyan-500/10 hover:bg-cyan-500 hover:text-zinc-950 border border-cyan-500/30 text-cyan-400 py-2 px-4 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all cursor-pointer disabled:opacity-50',
    BTN_SECONDARY: 'flex items-center justify-center gap-2 bg-zinc-900/80 hover:bg-zinc-800 text-zinc-200 hover:text-white border border-zinc-800 py-2 px-3.5 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all cursor-pointer disabled:opacity-50',
    BADGE: 'px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider border',
  },

  // 6. Storefront Canvas Sidebar Editor Tokens
  EDITOR: {
    LABEL: 'text-[9px] font-bold text-zinc-500 uppercase tracking-widest',
    SUBHEADING: 'text-[9px] font-black uppercase tracking-widest',
    INPUT: 'w-full bg-zinc-950 px-2.5 py-2 rounded-md border border-zinc-800 text-white outline-none transition-all text-xs placeholder:text-zinc-700',
    TEXTAREA: 'w-full bg-zinc-950 px-2.5 py-2 rounded-md border border-zinc-800 text-white resize-none outline-none transition-all text-xs leading-relaxed placeholder:text-zinc-700',
  },
} as const;