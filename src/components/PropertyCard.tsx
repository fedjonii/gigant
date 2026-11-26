'use client';

import Link from 'next/link';
import type { Property } from '@/lib/types';
import { formatArea, formatPrice, placeLabel, rooms, STATUS_LABEL, TYPE_LABEL } from '@/lib/format';
import { whatsappMessage, site } from '@/lib/site';
import { Calendar, Send } from './icons';
import { Photo } from './ui';

/** FIND search-result card: photo, price, dotted facts, address, two round actions. */
export default function PropertyCard({
  p,
  active = false,
  onHover,
  sizes = '(min-width:768px) 22vw, 100vw',
}: {
  p: Property;
  active?: boolean;
  onHover?: (slug: string | null) => void;
  sizes?: string;
}) {
  const facts = [
    STATUS_LABEL[p.status],
    p.type !== 'stan' ? TYPE_LABEL[p.type] : null,
    p.rooms ? rooms(p.rooms) : null,
    p.baths ? `${p.baths} kup.` : null,
    formatArea(p.area) || null,
  ].filter(Boolean) as string[];

  return (
    <article
      className="group min-w-0"
      onMouseEnter={() => onHover?.(p.slug)}
      onMouseLeave={() => onHover?.(null)}
    >
      {/* Phones: swipeable photo strip with the next photo peeking in, like FIND */}
      {p.images.length > 0 && (
        <div
          className="md:hidden -mr-[2.5rem] flex gap-[0.4rem] overflow-x-auto snap-x snap-mandatory no-scrollbar"
          aria-label={`Fotografije: ${p.title}`}
        >
          {p.images.slice(0, 5).map((b, i) => (
            <Link
              key={b}
              href={`/nekretnine/${p.slug}/`}
              className="relative h-[16.7rem] w-[31.5rem] shrink-0 snap-start overflow-hidden bg-[#e6f1fb]"
              tabIndex={i === 0 ? 0 : -1}
              aria-label={i === 0 ? p.title : `${p.title} – fotografija ${i + 1}`}
            >
              <Photo base={b} alt={i === 0 ? p.title : ''} sizes="85vw" className="h-full w-full object-cover" />
              {i === 0 && p.category === 'Novogradnja' && (
                <span className="absolute left-[1rem] top-[1rem] rounded-pill bg-white/90 px-[1rem] py-[0.3rem] text-[1.2rem] font-semibold">
                  Novogradnja
                </span>
              )}
            </Link>
          ))}
        </div>
      )}
      <Link
        href={`/nekretnine/${p.slug}/`}
        className={`relative ${p.images.length > 0 ? 'hidden md:block' : 'block'} aspect-[338/174] md:aspect-[306/157] overflow-hidden bg-[#e6f1fb] transition-shadow ${
          active ? 'ring-2 ring-gold ring-offset-2' : ''
        }`}
      >
        {p.images[0] ? (
          <Photo
            base={p.images[0]}
            alt={p.title}
            sizes={sizes}
            className="h-full w-full object-cover transition-transform duration-[1.1s] ease-[var(--ease-find)] group-hover:scale-[1.05]"
          />
        ) : null}
        {p.category === 'Novogradnja' && (
          <span className="absolute left-[1rem] top-[1rem] md:left-[0.6rem] md:top-[0.6rem] rounded-pill bg-white/90 px-[1rem] md:px-[0.6rem] py-[0.3rem] md:py-[0.15rem] text-[1.2rem] md:text-[0.7rem] font-semibold">
            Novogradnja
          </span>
        )}
      </Link>
      <Link href={`/nekretnine/${p.slug}/`} className="block">
        <h2 className="mt-[1.6rem] md:mt-[1.1rem] text-[2.6rem] md:text-[1.35rem] font-semibold tight-2 leading-tight">
          {formatPrice(p)}
        </h2>
        <p className="mt-[1rem] md:mt-[0.75rem] flex flex-wrap items-center gap-x-[0.9rem] md:gap-x-[0.55rem] gap-y-[0.2rem] text-[1.25rem] md:text-[0.8rem] font-medium">
          {facts.map((f, i) => (
            <span key={f} className="flex items-center gap-x-[0.9rem] md:gap-x-[0.55rem]">
              {i > 0 && <span className="size-[0.5rem] md:size-[0.3rem] rounded-full bg-black/25" aria-hidden />}
              {f}
            </span>
          ))}
        </p>
        <p className="mt-[0.4rem] md:mt-[0.3rem] text-[1.25rem] md:text-[0.8rem] font-medium">
          {p.title} · {placeLabel(p)}
        </p>
      </Link>
      <div className="mt-[1.6rem] md:mt-[1rem] flex gap-[1rem] md:gap-[0.65rem]">
        <Link
          href={`/kontakt/?nekretnina=${p.slug}#upit`}
          aria-label={`Zakaži obilazak: ${p.title}`}
          title="Zakaži obilazak"
          className="flex size-[4.8rem] md:size-[2.7rem] items-center justify-center rounded-full border border-black/25 transition-colors hover:bg-ink hover:text-white hover:border-ink"
        >
          <Calendar className="size-[2rem] md:size-[1.15rem]" />
        </Link>
        <a
          href={whatsappMessage(`Pozdrav, zanima me nekretnina "${p.title}" – ${site.url}/nekretnine/${p.slug}/`)}
          target="_blank"
          rel="noopener"
          aria-label={`Pošalji upit na WhatsApp: ${p.title}`}
          title="Pošalji upit"
          className="flex size-[4.8rem] md:size-[2.7rem] items-center justify-center rounded-full border border-black/25 transition-colors hover:bg-ink hover:text-white hover:border-ink"
        >
          <Send className="size-[2rem] md:size-[1.15rem]" />
        </a>
      </div>
    </article>
  );
}
