'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import type { Property } from '@/lib/types';
import { formatArea, formatPrice, placeLabel } from '@/lib/format';
import { roomCount } from '@/lib/search/match';

const FAV_KEY = 'gigant-favorites';

export function useFavorites() {
  const [fav, setFav] = useState<string[]>([]);
  useEffect(() => {
    try {
      setFav(JSON.parse(localStorage.getItem(FAV_KEY) || '[]'));
    } catch {}
  }, []);
  const toggle = (slug: string) =>
    setFav((list) => {
      const next = list.includes(slug) ? list.filter((s) => s !== slug) : [...list, slug];
      try {
        localStorage.setItem(FAV_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  return { fav, toggle };
}

const roomsLabel = (p: Property) => {
  const n = roomCount(p);
  if (n == null) return null;
  if (/garsonjer/i.test(p.title)) return 'Garsonjera';
  return `${String(n).replace('.', ',')} ${n === 1 ? 'soba' : n < 5 ? 'sobe' : 'soba'}`;
};

/** Two-column recommendation grid (FIND's AI results layout) built from real catalogue entries. */
export default function ResultCards({
  items,
  notes,
  onNavigate,
}: {
  items: Property[];
  notes?: Record<string, string[]>;
  onNavigate: () => void;
}) {
  const { fav, toggle } = useFavorites();
  return (
    <div className="grid grid-cols-2 gap-[7px]">
      {items.map((p, i) => (
        <motion.article
          key={p.slug}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: Math.min(i, 8) * 0.06, ease: [0.22, 1, 0.36, 1] }}
          className="group relative flex flex-col overflow-hidden rounded-[6px] border border-black/[0.08] bg-white"
        >
          <Link href={`/nekretnine/${p.slug}/`} onClick={onNavigate} className="block">
            <div className="relative aspect-[4/3] overflow-hidden bg-[#efefef]">
              {p.images[0] && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={`${p.images[0]}-m.jpg`}
                  alt={p.title}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-find)] group-hover:scale-[1.05]"
                />
              )}
            </div>
            <div className="px-[9px] pt-[8px]">
              <p className="text-[14px] font-semibold leading-tight text-ink">{formatPrice(p)}</p>
              <p className="mt-[2px] text-[12px] leading-snug text-ink/55 line-clamp-2">
                {[roomsLabel(p), formatArea(p.area), placeLabel(p)].filter(Boolean).join(' · ')}
              </p>
              {notes?.[p.slug]?.length ? (
                <p className="mt-[4px] text-[11px] leading-snug text-[#9a6a00]">Ne ispunjava: {notes[p.slug].join('; ')}</p>
              ) : null}
            </div>
          </Link>
          <button
            type="button"
            aria-pressed={fav.includes(p.slug)}
            aria-label={fav.includes(p.slug) ? 'Ukloni iz omiljenih' : 'Dodaj u omiljene'}
            onClick={() => toggle(p.slug)}
            className="absolute right-[7px] top-[7px] flex size-[30px] items-center justify-center rounded-full bg-white/90 text-ink shadow-sm transition-transform active:scale-90"
          >
            <svg viewBox="0 0 24 24" className="size-[16px]" aria-hidden>
              <path
                d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z"
                fill={fav.includes(p.slug) ? '#c29120' : 'none'}
                stroke={fav.includes(p.slug) ? '#c29120' : 'currentColor'}
                strokeWidth="1.7"
              />
            </svg>
          </button>
          <div className="mt-auto flex flex-wrap gap-x-[10px] gap-y-[2px] px-[9px] pb-[9px] pt-[6px] text-[11.5px] font-medium">
            <Link href={`/nekretnine/${p.slug}/`} onClick={onNavigate} className="underline underline-offset-2 hover:text-ink/60">
              Pogledaj nekretninu
            </Link>
            <Link href={`/nekretnine/${p.slug}/#lokacija`} onClick={onNavigate} className="underline underline-offset-2 hover:text-ink/60">
              Prikaži na mapi
            </Link>
            <Link
              href={`/kontakt/?nekretnina=${p.slug}#upit`}
              onClick={onNavigate}
              className="underline underline-offset-2 hover:text-ink/60"
            >
              Kontaktiraj agenta
            </Link>
          </div>
        </motion.article>
      ))}
    </div>
  );
}
