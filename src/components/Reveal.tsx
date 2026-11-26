'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';

/*
  Fade-and-rise on scroll, the way FIND brings sections in.

  Content is always rendered visible first (good for SEO, previews and slow devices).
  Once the visitor actually interacts (wheel, touch, keys), sections that are still
  below the fold are hidden off-screen and animate in as they are scrolled into view.
*/

const ARM_EVENT = 'gigant:arm';
declare global {
  interface Window {
    __gigantArmed?: boolean;
  }
}

export function armReveals() {
  if (typeof window === 'undefined' || window.__gigantArmed) return;
  window.__gigantArmed = true;
  window.dispatchEvent(new Event(ARM_EVENT));
}

const useIso = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export default function Reveal({
  children,
  delay = 0,
  y = 28,
  className = '',
  as = 'div',
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: 'div' | 'section' | 'li' | 'article';
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const [state, setState] = useState<'shown' | 'hidden' | 'in'>('shown');

  useIso(() => {
    if (reduce) return;
    let io: IntersectionObserver | null = null;
    const arm = () => {
      const el = ref.current;
      if (!el) return;
      if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return;
      setState('hidden');
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            setState('in');
            io?.disconnect();
          }
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.01 },
      );
      io.observe(el);
    };
    if (window.__gigantArmed) arm();
    else window.addEventListener(ARM_EVENT, arm, { once: true });
    return () => {
      window.removeEventListener(ARM_EVENT, arm);
      io?.disconnect();
    };
  }, [reduce]);

  const M = motion[as];
  return (
    <M
      ref={ref as never}
      className={className}
      initial={false}
      animate={state === 'hidden' ? { opacity: 0, y } : { opacity: 1, y: 0 }}
      transition={state === 'hidden' ? { duration: 0 } : { duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </M>
  );
}
