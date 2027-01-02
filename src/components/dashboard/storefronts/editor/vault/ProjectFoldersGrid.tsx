/* eslint-disable @next/next/no-img-element */
/* src/components/dashboard/storefronts/editor/vault/ProjectFoldersGrid.tsx */
'use client';

import React from 'react';
import { FolderOpen, Columns2, Sparkles, Images } from 'lucide-react';
import { VAULT_COPY } from '@/config/dashboard/vault';

export interface ProjectFolderSummary {
  name: string;
  count: number;
  coverUrl: string;
  beforeAfterCount: number;
  hasSpotlight: boolean;
  isUntagged?: boolean;
}

interface ProjectFoldersGridProps {
  projects: ProjectFolderSummary[];
  onSelectProject: (key: string) => void;
}

export default function ProjectFoldersGrid({
  projects,
  onSelectProject,
}: ProjectFoldersGridProps) {
  const copy = VAULT_COPY.FOLDER_VIEW;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
      {projects.map((proj) => {
        const targetKey = proj.isUntagged ? '__UNTAGGED__' : proj.name;

        return (
          <button
            key={targetKey}
            type="button"
            onClick={() => onSelectProject(targetKey)}
            className={`group relative aspect-4/3 rounded-2xl overflow-hidden border text-left transition-all cursor-pointer shadow-md ${
              proj.hasSpotlight
                ? 'bg-zinc-900 border-amber-500/45 hover:border-amber-400'
                : proj.isUntagged
                  ? 'bg-zinc-950 border-dashed border-zinc-700 hover:border-amber-500/50'
                  : 'bg-zinc-900 border-zinc-800 hover:border-cyan-400/60'
            }`}
          >
            {proj.coverUrl ? (
              <img
                src={proj.coverUrl}
                alt={proj.name}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 w-full h-full object-cover opacity-65 group-hover:scale-105 group-hover:opacity-80 transition-all duration-500 bg-zinc-950"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center bg-zinc-950">
                <FolderOpen size={28} className="text-zinc-700 group-hover:text-cyan-400/70 transition-colors" />
              </div>
            )}

            {/* Top Badges */}
            <div className="absolute top-2.5 inset-x-2.5 z-10 flex items-center justify-between gap-1.5">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/75 border border-white/10 text-[9px] font-mono font-bold uppercase tracking-wider text-zinc-200 backdrop-blur-sm">
                <Images size={9} className="text-cyan-400" />
                <span>{proj.count}</span>
              </span>

              <div className="flex items-center gap-1">
                {proj.beforeAfterCount > 0 && (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-emerald-500/90 text-zinc-950 text-[9px] font-mono font-black uppercase tracking-wider">
                    <Columns2 size={9} />
                    <span>{proj.beforeAfterCount}</span>
                  </span>
                )}
                {proj.hasSpotlight && (
                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-amber-400 text-zinc-950 text-[9px] font-mono font-black uppercase tracking-wider">
                    <Sparkles size={9} />
                  </span>
                )}
              </div>
            </div>

            {/* Bottom Nameplate */}
            <div className="absolute inset-0 bg-linear-to-t from-black/95 via-black/40 to-transparent flex flex-col justify-end p-3.5">
              <h3 className="text-xs sm:text-sm font-black text-white leading-snug line-clamp-2">
                {proj.name}
              </h3>
              <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-300/90 mt-0.5">
                {proj.count} {copy.IMAGES_IN_PORTFOLIO}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}