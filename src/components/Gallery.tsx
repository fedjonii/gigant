'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Close, Expand, Play } from './icons';
import { Photo } from './ui';

export default function Gallery({ images, videos = [], title }: { images: string[]; videos?: string[]; title: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const total = images.length + videos.length;

  const go = useCallback(
    (d: number) => setOpen((i) => (i == null ? i : (i + d + total) % total)),
    [total],
  );

  useEffect(() => {
    if (open == null) return;
    const on = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null);
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    document.addEventListener('keydown', on);
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', on);
      document.documentElement.style.overflow = '';
    };
  }, [open, go]);

  const [touch, setTouch] = useState<number | null>(null);
  const tiles = images.slice(0, images.length >= 5 ? 5 : images.length >= 3 ? 3 : 1);
  const layout =
    tiles.length === 1 ? 'md:grid-cols-1 md:grid-rows-1' : tiles.length === 3 ? 'md:grid-cols-3 md:grid-rows-2' : 'md:grid-cols-4 md:grid-rows-2';

  return (
    <>
      <div className={`grid gap-[0.6rem] md:gap-[0.6rem] md:h-[36rem] ${layout}`}>
        {tiles.map((b, i) => (
          <button
            key={b}
            type="button"
            onClick={() => setOpen(i)}
            className={`group relative overflow-hidden bg-paper ${
              i === 0
                ? `aspect-[4/3] md:aspect-auto ${tiles.length === 1 ? '' : 'md:col-span-2 md:row-span-2'}`
                : 'hidden md:block'
            }`}
            aria-label={`Otvori fotografiju ${i + 1} od ${total}`}
          >
            <Photo
              base={b}
              alt={i === 0 ? title : ''}
              priority={i === 0}
              sizes={i === 0 ? '(min-width:768px) 50vw, 100vw' : '25vw'}
              className="h-full w-full object-cover transition-transform duration-[1.1s] ease-[var(--ease-find)] group-hover:scale-[1.04]"
            />
          </button>
        ))}
      </div>
      <div className="mt-[1.2rem] md:mt-[0.8rem] flex flex-wrap gap-[0.8rem] md:gap-[0.5rem]">
        <button
          type="button"
          onClick={() => setOpen(0)}
          className="inline-flex items-center gap-[0.8rem] md:gap-[0.5rem] rounded-pill border border-black/20 h-[4.4rem] md:h-[2.6rem] px-[1.8rem] md:px-[1.1rem] text-[1.4rem] md:text-13 font-medium hover:border-ink"
        >
          <Expand className="size-[1.8rem] md:size-[1rem]" /> Sve fotografije ({images.length})
        </button>
        {videos.length > 0 && (
          <button
            type="button"
            onClick={() => setOpen(images.length)}
            className="inline-flex items-center gap-[0.8rem] md:gap-[0.5rem] rounded-pill border border-black/20 h-[4.4rem] md:h-[2.6rem] px-[1.8rem] md:px-[1.1rem] text-[1.4rem] md:text-13 font-medium hover:border-ink"
          >
            <Play className="size-[1.6rem] md:size-[0.9rem]" /> Video
          </button>
        )}
      </div>

      <AnimatePresence>
        {open != null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex flex-col bg-ink/95 text-white"
            role="dialog"
            aria-modal="true"
            aria-label={`${title} – galerija`}
            onTouchStart={(e) => setTouch(e.touches[0].clientX)}
            onTouchEnd={(e) => {
              if (touch == null) return;
              const dx = e.changedTouches[0].clientX - touch;
              if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
              setTouch(null);
            }}
          >
            <div className="flex items-center justify-between px-[2rem] md:px-[2rem] py-[1.6rem] md:py-[1rem] text-[1.5rem] md:text-15">
              <span>
                {open + 1} / {total}
              </span>
              <button type="button" aria-label="Zatvori galeriju" onClick={() => setOpen(null)} className="p-[0.6rem]">
                <Close className="size-[2.6rem] md:size-[1.6rem]" />
              </button>
            </div>
            <div className="relative flex flex-1 items-center justify-center px-[1rem] md:px-[5rem] pb-[2rem]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={open}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="flex h-full w-full items-center justify-center"
                >
                  {open < images.length ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={`${images[open]}.jpg`}
                      alt={`${title} – fotografija ${open + 1}`}
                      className="max-h-[80vh] max-w-full object-contain"
                    />
                  ) : (
                    <video
                      src={videos[open - images.length]}
                      controls
                      autoPlay
                      playsInline
                      className="max-h-[80vh] max-w-full"
                    />
                  )}
                </motion.div>
              </AnimatePresence>
              <button
                type="button"
                aria-label="Prethodna"
                onClick={() => go(-1)}
                className="absolute left-[1rem] md:left-[1.6rem] flex size-[4.4rem] md:size-[3rem] items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
              >
                <ArrowLeft className="size-[2rem] md:size-[1.3rem]" />
              </button>
              <button
                type="button"
                aria-label="Sljedeća"
                onClick={() => go(1)}
                className="absolute right-[1rem] md:right-[1.6rem] flex size-[4.4rem] md:size-[3rem] items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
              >
                <ArrowRight className="size-[2rem] md:size-[1.3rem]" />
              </button>
            </div>
            <div className="flex gap-[0.6rem] overflow-x-auto px-[2rem] pb-[2rem] no-scrollbar">
              {images.map((b, i) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setOpen(i)}
                  className={`h-[6rem] w-[8rem] md:h-[4rem] md:w-[5.6rem] shrink-0 overflow-hidden transition-opacity ${
                    i === open ? 'opacity-100 ring-2 ring-white' : 'opacity-50 hover:opacity-90'
                  }`}
                  aria-label={`Fotografija ${i + 1}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`${b}-m.jpg`} alt="" loading="lazy" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
