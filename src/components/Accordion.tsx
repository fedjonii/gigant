'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { Plus } from './icons';

/**
 * FIND's numbered accordion (01 Certified Professionals  +).
 * On phones, like FIND, every item is shown open as a numbered list; from tablet up it collapses.
 */
export default function Accordion({
  items,
  openOnPhone = true,
}: {
  items: { title: string; body: string }[];
  openOnPhone?: boolean;
}) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <ul className="border-t border-black/[0.07]">
      {items.map((it, i) => (
        <li key={it.title} className="border-b border-black/[0.07]">
          {/* Phone: always open */}
          <div className={openOnPhone ? 'md:hidden py-[2.6rem]' : 'hidden'}>
            <span className="block text-[1.3rem] font-medium text-mute">0{i + 1}</span>
            <p className="mt-[2.6rem] text-[2rem] font-medium tight-2 leading-[1.15]">{it.title}</p>
            <p className="mt-[1.6rem] text-[1.5rem] font-medium leading-[1.55] text-ink/85">{it.body}</p>
          </div>

          {/* Tablet and up: collapsible */}
          <button
            type="button"
            aria-expanded={open === i}
            onClick={() => setOpen(open === i ? null : i)}
            className={`${openOnPhone ? 'hidden md:flex' : 'flex'} w-full items-center gap-[2.4rem] md:gap-[4rem] py-[2.4rem] md:py-[1.65rem] text-left`}
          >
            <span className="w-[2rem] md:w-[1rem] shrink-0 text-[1.3rem] md:text-13 font-medium text-mute">0{i + 1}</span>
            <span className="flex-1 text-[2.3rem] md:text-33 font-medium tight leading-[1.1]">{it.title}</span>
            <Plus className={`size-[2.2rem] md:size-[1.5rem] shrink-0 transition-transform duration-300 ${open === i ? 'rotate-45' : ''}`} />
          </button>
          <AnimatePresence initial={false}>
            {open === i && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className={`${openOnPhone ? 'hidden md:block' : ''} overflow-hidden`}
              >
                <p className="pb-[2.4rem] md:pb-[1.8rem] pl-[4.4rem] md:pl-[5rem] pr-[2rem] text-[1.6rem] md:text-18 font-medium leading-[1.5] text-ink/70 max-w-[42rem]">
                  {it.body}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </li>
      ))}
    </ul>
  );
}
