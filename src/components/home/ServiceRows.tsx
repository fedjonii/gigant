'use client';

import Link from 'next/link';
import { useState } from 'react';

export interface Row {
  word: string;
  text: string;
  href: string;
  image: string;
}

/** FIND's Buy / Sell / Rent rows: giant word, numbered blurb, photo that fades in on hover. */
export default function ServiceRows({ rows }: { rows: Row[] }) {
  const [active, setActive] = useState<number | null>(null);
  return (
    <div className="mt-[4rem] md:mt-[5rem]">
      {rows.map((r, i) => (
        <Link
          key={r.word}
          href={r.href}
          onMouseEnter={() => setActive(i)}
          onMouseLeave={() => setActive(null)}
          onFocus={() => setActive(i)}
          onBlur={() => setActive(null)}
          className="relative block overflow-hidden border-t border-white/15 md:h-[20rem]"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`${r.image}-m.jpg`}
            srcSet={`${r.image}-m.jpg 760w, ${r.image}.jpg 1600w`}
            sizes="100vw"
            alt=""
            loading="lazy"
            className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
              active === i ? 'opacity-45' : 'opacity-0'
            }`}
          />
          <div className="wrap gutter relative grid gap-[3rem] py-[4.4rem] md:grid-cols-[36.2rem_1fr] md:gap-x-[1rem] md:py-[3.5rem]">
            <div className="flex flex-col gap-[2.4rem] md:flex-row md:gap-0 md:pl-[0.4rem]">
              <span className="flex size-[3.6rem] md:size-[2.35rem] shrink-0 items-center justify-center rounded-full border border-white text-[1.4rem] md:text-[0.8rem] font-semibold">
                {i + 1}
              </span>
              <h3 className="text-[1.65rem] md:text-18 font-medium leading-[1.5] md:leading-[1.5] md:ml-[3rem] md:w-[20rem] tight-2">
                {r.text}
              </h3>
            </div>
            <span
              className={`block text-[9.5rem] md:text-180 font-normal leading-[0.8] tight transition-transform duration-700 ease-[var(--ease-find)] ${
                active === i ? 'md:translate-x-[2rem]' : ''
              }`}
            >
              {r.word}
            </span>
          </div>
        </Link>
      ))}
      <div className="border-t border-white/15" />
    </div>
  );
}
