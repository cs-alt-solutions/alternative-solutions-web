/* src/components/dashboard/core/FloatingPopover.tsx */
'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

interface FloatingPopoverProps {
  isOpen: boolean;
  anchorRef: React.RefObject<HTMLElement | null>;
  onClose: () => void;
  widthClass?: string;
  children: React.ReactNode;
}

export default function FloatingPopover({
  isOpen,
  anchorRef,
  onClose,
  widthClass = 'w-56',
  children,
}: FloatingPopoverProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState<{ top: number; right: number } | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setCoords(null);
      return;
    }

    const updatePosition = () => {
      const anchor = anchorRef.current;
      if (!anchor) return;
      const rect = anchor.getBoundingClientRect();
      const menuHeight = menuRef.current?.offsetHeight || 240;
      const spaceBelow = window.innerHeight - rect.bottom;
      const openUpward = spaceBelow < menuHeight + 12 && rect.top > menuHeight + 12;

      setCoords({
        top: openUpward ? Math.max(8, rect.top - menuHeight - 6) : rect.bottom + 6,
        right: Math.max(8, window.innerWidth - rect.right),
      });
    };

    updatePosition();
    const raf = requestAnimationFrame(updatePosition);

    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (anchorRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      onClose();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [isOpen, anchorRef, onClose]);

  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div
      ref={menuRef}
      style={
        coords
          ? { top: coords.top, right: coords.right, visibility: 'visible' }
          : { top: -9999, right: -9999, visibility: 'hidden' }
      }
      className={`fixed z-[100] ${widthClass} bg-[#09090b] opacity-100 border border-zinc-700 rounded-xl shadow-[0_14px_45px_rgba(0,0,0,0.98)] p-1.5 text-left space-y-1`}
    >
      {children}
    </div>,
    document.body
  );
}