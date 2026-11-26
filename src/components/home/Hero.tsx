'use client';

import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { pillClass } from '../ui';
import { ArrowRight } from '../icons';
import { openFinder } from '../finder/events';

/*
  Cinematic hero: the Sarajevo drone shot is scrubbed by scroll.
  - First frame shows on load (poster + paused video), nothing autoplays or loops.
  - Scrolling down plays forward, scrolling up plays backward, stopping holds the frame.
  - The section is pinned (sticky) for the length of the clip, then fades to white into the next section.
  Video files (made from the original .mov, which stays untouched):
    /video/sarajevo-1600.mp4 (H.264, keyframe every 10 frames, no audio) – tablet/desktop
    /video/sarajevo-960.mp4  – phones
    /video/sarajevo-1600.webm (VP9) – alternative for browsers without H.264
  The chosen file is fetched once into memory (blob URL) so seeking works on any host.
  Reduced motion: the first frame is shown as a still image, no scrubbing.
*/

const VIDEO_END = 0.8; // share of the pinned scroll used by the clip; the rest is the white transition

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const reduce = useReducedMotion();
  const [phone, setPhone] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const on = () => setPhone(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });

  // Text: headline lifts faster than the subtitle and button (depth), everything fades early
  const h1Y = useTransform(scrollYProgress, [0, 0.3], ['0%', '-70%']);
  const h1O = useTransform(scrollYProgress, [0, 0.2], [1, 0]);
  const h1S = useTransform(scrollYProgress, [0, 0.3], [1, 0.94]);
  const subY = useTransform(scrollYProgress, [0, 0.3], ['0%', '-35%']);
  const subO = useTransform(scrollYProgress, [0, 0.15], [1, 0]);
  const wash = useTransform(scrollYProgress, [0, 0.25], [1, 0.35]);
  const vidScale = useTransform(scrollYProgress, [0, VIDEO_END], [1.04, 1]);
  const veil = useTransform(scrollYProgress, [VIDEO_END + 0.02, VIDEO_END + 0.12], [0, 1]);
  const markO = useTransform(scrollYProgress, [0.86, 0.92, 0.97, 1], [0, 1, 1, 0]);
  const markS = useTransform(scrollYProgress, [0.86, 0.95], [0.9, 1]);

  // --- scroll → video time, smoothed with requestAnimationFrame so seeks never pile up ---
  const target = useRef(0);
  const raf = useRef<number | null>(null);

  const tick = () => {
    raf.current = null;
    const v = video.current;
    if (!v || !v.duration || Number.isNaN(v.duration)) return;
    const goal = target.current * (v.duration - 0.05);
    const diff = goal - v.currentTime;
    if (Math.abs(diff) < 1 / 60) return; // close enough: hold this frame
    if (!v.seeking) v.currentTime = v.currentTime + diff * 0.35; // ease toward the scroll position
    raf.current = requestAnimationFrame(tick);
  };
  const schedule = () => {
    if (raf.current == null) raf.current = requestAnimationFrame(tick);
  };

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    target.current = Math.min(1, Math.max(0, p / VIDEO_END));
    schedule();
  });

  useEffect(() => {
    const v = video.current;
    if (!v || reduce) return;
    const onMeta = () => {
      // iOS Safari only paints decoded frames after playback has started once: prime it, then pause at the first frame.
      const settle = () => {
        v.pause();
        v.currentTime = target.current * (v.duration - 0.05);
      };
      const p = v.play();
      if (p && typeof p.then === 'function') p.then(settle).catch(settle);
      else settle();
    };
    const onSeeked = () => schedule();
    v.addEventListener('loadedmetadata', onMeta);
    v.addEventListener('seeked', onSeeked);

    // Load the clip once into memory: seeking a local blob is instant and works on any host,
    // even servers that don't support HTTP range requests. If that fails, stream it normally.
    const url = phone
      ? '/video/sarajevo-960.mp4'
      : v.canPlayType('video/mp4; codecs="avc1.640028"')
        ? '/video/sarajevo-1600.mp4'
        : '/video/sarajevo-1600.webm';
    let objectUrl: string | null = null;
    let cancelled = false;
    fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.blob();
      })
      .then((b) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(b);
        v.src = objectUrl;
      })
      .catch(() => {
        if (!cancelled) v.src = url;
      });

    return () => {
      cancelled = true;
      v.removeEventListener('loadedmetadata', onMeta);
      v.removeEventListener('seeked', onSeeked);
      if (raf.current != null) cancelAnimationFrame(raf.current);
      v.removeAttribute('src');
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phone, reduce]);

  const poster = phone ? '/video/sarajevo-poster-960.jpg' : '/video/sarajevo-poster-1600.jpg';

  return (
    <section ref={ref} aria-label="Uvod" className="relative h-[250vh] md:h-[400vh]">
      <div className="sticky top-0 h-svh overflow-hidden bg-[#e9d9c4]">
        {/* Footage (or its first frame as a still for reduced motion) */}
        <motion.div className="absolute inset-0" style={reduce ? undefined : { scale: vidScale }}>
          {reduce ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={poster} alt="Sarajevo iz zraka – Miljacka i Stari Grad" className="h-full w-full object-cover" />
          ) : (
            <video
              key={phone ? 'phone' : 'wide'}
              ref={video}
              className="h-full w-full object-cover"
              poster={poster}
              muted
              playsInline
              preload="auto"
              disablePictureInPicture
              disableRemotePlayback
              tabIndex={-1}
              aria-label="Sarajevo iz zraka – Miljacka i Stari Grad"
            />
          )}
        </motion.div>

        {/* Warm sky wash keeps the dark headline readable over the footage */}
        <motion.div
          aria-hidden
          style={reduce ? undefined : { opacity: wash }}
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(255,247,238,0.88)_0%,rgba(255,244,232,0.72)_40%,rgba(255,244,232,0)_66%)] md:bg-[linear-gradient(180deg,rgba(255,247,238,0.82)_0%,rgba(255,244,232,0.6)_34%,rgba(255,244,232,0)_62%)]"
        />

        <div className="relative z-10 mx-auto flex w-full md:w-[78.9rem] max-w-[1920px] flex-col items-center pt-[26vh] md:pt-[28.1vh] text-center">
          <motion.h1
            style={reduce ? undefined : { y: h1Y, opacity: h1O, scale: h1S }}
            className="hero-title px-[2.5rem] md:px-0 text-[5.4rem] leading-[0.98] md:text-105 md:leading-none font-bold tight"
          >
            Izaberite svoj novi&nbsp;dom
          </motion.h1>
          <motion.div style={reduce ? undefined : { y: subY, opacity: subO }} className="flex flex-col items-center">
            <p className="mt-[1.8rem] md:mt-[1rem] max-w-[30rem] md:max-w-none text-[1.65rem] md:text-24 font-medium tight-2 leading-snug">
              <span className="text-ink/75 md:text-ink/60">Stručni agenti.</span> <span>Sigurna podrška.</span>{' '}
              <span className="text-ink/75 md:text-ink/60">Vaš prozor u svijet nekretnina.</span>
            </p>
            <div className="mt-[3.4rem] md:mt-[2rem]">
              <button type="button" onClick={() => openFinder()} className={pillClass('dark', 'cursor-pointer active:scale-[0.98]')}>
                <span>Pronađite nekretninu</span>
                <ArrowRight className="size-[2.2rem] md:size-[1.2rem] transition-transform duration-300 ease-[var(--ease-find)] group-hover:translate-x-[0.3rem]" />
              </button>
            </div>
          </motion.div>
        </div>

        {/* White transition into the next section; never blocks clicks */}
        <motion.div aria-hidden style={{ opacity: reduce ? 0 : veil }} className="pointer-events-none absolute inset-0 z-20 bg-white" />
        <motion.div
          aria-hidden
          style={{ opacity: reduce ? 0 : markO, scale: markS }}
          className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center px-[2.5rem]"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/logo-gigant.png" alt="" className="w-[30rem] md:w-[48.9rem] h-auto" />
        </motion.div>
      </div>
    </section>
  );
}
