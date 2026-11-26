'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

const KEY = 'gigant-cookies';

export default function CookieBanner() {
  const [show, setShow] = useState(false);
  const [prefs, setPrefs] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(KEY)) setShow(true);
    } catch {
      setShow(true);
    }
  }, []);

  const choose = (v: string) => {
    try {
      localStorage.setItem(KEY, v);
    } catch {}
    setShow(false);
  };

  if (!show) return null;
  const btn =
    'h-[4.4rem] md:h-[2.2rem] px-[1.1rem] text-[1.6rem] md:text-[0.75rem] font-semibold transition-colors';

  return (
    <div
      role="region"
      aria-label="Kolačići"
      className="fixed inset-x-0 bottom-0 z-[70] border-t border-black/10 bg-white px-[2rem] py-[2.6rem] md:px-[1.6rem] md:py-[0.8rem] text-ink"
    >
      <div className="flex flex-col gap-[1.6rem] md:flex-row md:items-center md:justify-between md:gap-[1rem]">
        <p className="text-[1.5rem] md:text-[0.8rem] font-medium leading-snug">
          Korištenjem ove stranice pristajete na upotrebu kolačića.{' '}
          <Link href="/o-nama/#privatnost" className="text-link underline">
            Politika privatnosti
          </Link>
          {prefs && (
            <span className="block md:inline md:ml-[0.6rem] text-ink/60">
              Koristimo samo neophodne kolačiće i, ako ih prihvatite, kolačiće za mjerenje posjeta.
            </span>
          )}
        </p>
        <div className="flex flex-col gap-[0.8rem] md:flex-row md:gap-[0.4rem]">
          <button type="button" onClick={() => choose('all')} className={`${btn} bg-ink text-white hover:bg-black`}>
            Prihvati
          </button>
          <button type="button" onClick={() => choose('necessary')} className={`${btn} bg-ink text-white hover:bg-black`}>
            Odbij
          </button>
          <button
            type="button"
            onClick={() => setPrefs((v) => !v)}
            className={`${btn} border border-ink/30 bg-white font-medium hover:border-ink`}
          >
            Postavke
          </button>
        </div>
      </div>
    </div>
  );
}
