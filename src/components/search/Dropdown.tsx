'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Chevron } from '../icons';

export default function Dropdown({
  label,
  active = false,
  children,
  align = 'left',
  width = '16rem',
}: {
  label: string;
  active?: boolean;
  children: (close: () => void) => ReactNode;
  align?: 'left' | 'right';
  width?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const on = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', on);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', on);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`flex h-[2.87rem] w-[10.07rem] items-center justify-between gap-[0.5rem] border px-[1rem] text-[0.83rem] font-medium transition-colors ${
          active ? 'border-ink bg-ink/[0.03]' : 'border-black/10 hover:border-black/30'
        }`}
      >
        <span className="truncate">{label}</span>
        <Chevron className={`size-[1.1rem] shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.2 }}
            style={{ width }}
            className={`absolute top-[calc(100%+0.4rem)] z-40 border border-black/10 bg-white p-[0.8rem] shadow-[0_14px_40px_rgba(21,23,23,0.12)] ${
              align === 'right' ? 'right-0' : 'left-0'
            }`}
          >
            {children(() => setOpen(false))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Option({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center justify-between px-[0.7rem] py-[0.55rem] text-left text-[0.87rem] transition-colors hover:bg-paper ${
        selected ? 'font-semibold' : 'font-medium text-ink/80'
      }`}
    >
      {children}
      {selected && <span className="size-[0.45rem] rounded-full bg-ink" aria-hidden />}
    </button>
  );
}
