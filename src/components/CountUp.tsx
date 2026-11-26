'use client';

import { animate, useReducedMotion } from 'framer-motion';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';

const useIso = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * Number that counts up when it scrolls into view.
 * Like <Reveal>, it shows the real value until the visitor starts scrolling,
 * so previews, search engines and slow devices always see the final figure.
 */
export default function CountUp({ value, className = '' }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(value);

  useIso(() => {
    if (reduce) return;
    let io: IntersectionObserver | null = null;
    let stop: (() => void) | undefined;
    const arm = () => {
      const el = ref.current;
      if (!el || el.getBoundingClientRect().top < window.innerHeight * 0.92) return;
      setShown(0);
      io = new IntersectionObserver((entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io?.disconnect();
        const c = animate(0, value, {
          duration: 1.4,
          ease: [0.22, 1, 0.36, 1],
          onUpdate: (v) => setShown(Math.round(v)),
        });
        stop = () => c.stop();
      });
      io.observe(el);
    };
    if (window.__gigantArmed) arm();
    else window.addEventListener('gigant:arm', arm, { once: true });
    return () => {
      window.removeEventListener('gigant:arm', arm);
      io?.disconnect();
      stop?.();
    };
  }, [value, reduce]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {shown}
    </span>
  );
}
