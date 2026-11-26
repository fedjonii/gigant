'use client';

import { useEffect } from 'react';
import { armReveals } from './Reveal';

/** Turns on scroll reveals after the first real visitor interaction. */
export default function MotionArm() {
  useEffect(() => {
    const on = () => {
      armReveals();
      off();
    };
    const evs = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;
    const off = () => evs.forEach((e) => window.removeEventListener(e, on));
    evs.forEach((e) => window.addEventListener(e, on, { passive: true }));
    return off;
  }, []);
  return null;
}
