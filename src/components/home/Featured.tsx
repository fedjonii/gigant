'use client';

import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import type { Property } from '@/lib/types';
import { formatPrice, formatArea, placeLabel, STATUS_LABEL } from '@/lib/format';
import { Photo } from '../ui';
import { ArrowRight } from '../icons';

/**
 * Picks a calm, quotable line from the listing text: emoji and decorative symbols removed,
 * all-caps headlines skipped (they read as shouting in a serif quote).
 */
function quoteFrom(description: string[]) {
  const clean = (s: string) =>
    s
      .replace(/[\p{Extended_Pictographic}☀-➿️‍]/gu, '')
      .replace(/\s*[|•]\s*/g, ', ')
      .replace(/\s{2,}/g, ' ')
      .replace(/^[\s,.:;–-]+/, '')
      .trim();
  const upperShare = (s: string) => {
    const letters = s.replace(/[^\p{L}]/gu, '');
    return letters ? letters.replace(/[^\p{Lu}]/gu, '').length / letters.length : 1;
  };
  const lines = description
    .map(clean)
    .filter((s) => s.length > 0 && (s.match(/#/g) ?? []).length < 2 && upperShare(s) < 0.4);
  const long = lines.find((s) => s.length > 60);
  if (long) return long;
  // Short lines: join consecutive ones into one readable sentence
  let out = '';
  for (const s of lines) {
    out = out ? `${out.replace(/[,;:]$/, '')}${/[.!?]$/.test(out) ? ' ' : '. '}${s}` : s;
    if (out.length >= 80) break;
  }
  return out || clean(description[0] ?? '');
}

/** FIND's testimonial carousel, used here for Gigant's featured listings. */
export default function Featured({ items }: { items: Property[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => setI((v) => (v + 1) % items.length), 6500);
    return () => clearTimeout(t);
  }, [i, paused, items.length]);

  const p = items[i];

  return (
    <div
      className="mt-[4rem] md:mt-[5rem] grid gap-[6rem] md:grid-cols-[47.8rem_1fr] md:gap-[4.6rem]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <Link
        href={`/nekretnine/${p.slug}/`}
        className="order-2 md:order-1 relative block aspect-[338/309] md:aspect-[717/505] overflow-hidden bg-ink/5"
        aria-label={p.title}
      >
        <AnimatePresence mode="sync" initial={false}>
          <motion.div
            key={p.slug}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            <Photo base={p.images[0]} alt={p.title} priority sizes="(min-width:768px) 50vw, 100vw" className="h-full w-full object-cover" />
          </motion.div>
        </AnimatePresence>
      </Link>

      <div className="order-1 md:order-2 min-w-0">
        <div className="border-t border-black" />
        <div className="mt-[4rem] md:mt-[2.6rem] flex items-center justify-between">
          <div className="flex gap-[1.4rem] md:gap-[0.65rem]" role="tablist" aria-label="Izdvojene nekretnine">
            {items.map((x, n) => (
              <button
                key={x.slug}
                role="tab"
                aria-selected={n === i}
                aria-label={`${n + 1}. ${x.title}`}
                onClick={() => setI(n)}
                className={`flex size-[3.7rem] md:size-[2.35rem] items-center justify-center rounded-full border text-[1.4rem] md:text-[0.8rem] font-semibold transition-colors ${
                  n === i ? 'border-black text-black' : 'border-black/20 text-black/30 hover:border-black/50'
                }`}
              >
                {n + 1}
              </button>
            ))}
          </div>
          <span className="font-serif text-[5rem] md:text-[3.2rem] leading-none text-black select-none" aria-hidden>
            ”
          </span>
        </div>

        {/* All slides sit side by side in one track that slides, like FIND's testimonials */}
        <div className="overflow-hidden">
          <motion.div
            className="flex"
            initial={false}
            animate={{ x: `${-i * 100}%` }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            {items.map((x, n) => {
              const lead = quoteFrom(x.description);
              const text = lead.length > 240 ? `${lead.slice(0, 237).replace(/\s+\S*$/, '')}…` : lead;
              return (
                <div key={x.slug} className="w-full shrink-0" aria-hidden={n !== i}>
                  <p className="mt-[6rem] md:mt-[2.6rem] font-serif text-[2.1rem] md:text-24 leading-[1.22] md:leading-[1.15] font-normal">
                    „{text}“
                  </p>
                  <p className="mt-[3rem] md:mt-[2.6rem] flex flex-wrap items-center gap-x-[1.6rem] gap-y-[0.6rem] font-serif text-[1.3rem] md:text-[0.9rem] uppercase tracking-[0.02em]">
                    <span>{x.title}</span>
                    <span aria-hidden>/</span>
                    <span>{placeLabel(x)}</span>
                  </p>
                  <div className="mt-[2.4rem] md:mt-[1.6rem] flex flex-wrap items-center gap-x-[1.6rem] gap-y-[1rem]">
                    <span className="text-[2rem] md:text-24 font-semibold tight-2">{formatPrice(x)}</span>
                    <span className="text-[1.4rem] md:text-13 text-black/55">
                      {STATUS_LABEL[x.status]} · {formatArea(x.area)}
                    </span>
                    <Link
                      href={`/nekretnine/${x.slug}/`}
                      tabIndex={n === i ? 0 : -1}
                      className="group ml-auto inline-flex items-center gap-[0.5rem] text-[1.5rem] md:text-13 font-semibold"
                    >
                      Pogledaj nekretninu
                      <ArrowRight className="size-[1.6rem] md:size-[1rem] transition-transform group-hover:translate-x-[0.3rem]" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
