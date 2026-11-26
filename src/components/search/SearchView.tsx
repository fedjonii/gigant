'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import type { Property, PropertyStatus, PropertyType } from '@/lib/types';
import { STATUS_LABEL, TYPE_LABEL, TYPE_PLURAL, thousands, plural } from '@/lib/format';
import PropertyCard from '../PropertyCard';
import PropertyMap from '../map/PropertyMap';
import type { MapPoint } from '../map/types';
import { spreadDuplicates } from '../map/geo';
import Dropdown, { Option } from './Dropdown';
import { ArrowLeft, ArrowRight, Chevron, Close, Pin, SearchIcon, Sliders } from '../icons';

export interface Filters {
  q: string;
  lokacija: string;
  status: '' | PropertyStatus;
  tip: '' | PropertyType;
  min: string;
  max: string;
  sobe: string;
  povrsina: string;
  sort: 'novo' | 'cijena-asc' | 'cijena-desc' | 'povrsina';
  /** comma-separated listing slugs, e.g. the AI finder's recommendations */
  ids: string;
}

const EMPTY: Filters = { q: '', lokacija: '', status: '', tip: '', min: '', max: '', sobe: '', povrsina: '', sort: 'novo', ids: '' };
const PER_PAGE = 12;
const SORTS: Record<Filters['sort'], string> = {
  novo: 'Najnovije',
  'cijena-asc': 'Cijena ↑',
  'cijena-desc': 'Cijena ↓',
  povrsina: 'Površina',
};
const PRICE_PRESETS_SALE = [100000, 150000, 200000, 250000, 300000, 400000, 500000, 1000000];
const PRICE_PRESETS_RENT = [500, 1000, 1500, 2000, 3000, 4000, 5000];

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'dj');

const shortPrice = (p: Property) => {
  if (p.price == null) return 'Na upit';
  if (p.status === 'iznajmljivanje') return `${thousands(p.price)} KM/mj`;
  if (p.price >= 1000000) return `${String(Math.round(p.price / 100000) / 10).replace('.', ',')} mil. KM`;
  if (p.price >= 10000) return `${Math.round(p.price / 1000)}k KM`;
  return `${thousands(p.price)} KM`;
};

function readUrl(preset: Partial<Filters>): Filters {
  const f = { ...EMPTY, ...preset };
  if (typeof window === 'undefined') return f;
  const sp = new URLSearchParams(window.location.search);
  (Object.keys(EMPTY) as (keyof Filters)[]).forEach((k) => {
    const v = sp.get(k);
    if (v != null && !(k in preset)) (f as Record<string, string>)[k] = v;
  });
  return f;
}

export default function SearchView({
  all,
  preset = {},
  defaultView = 'map',
  heading,
  intro,
}: {
  all: Property[];
  preset?: Partial<Filters>;
  defaultView?: 'map' | 'list';
  heading?: string;
  intro?: string;
}) {
  const [f, setF] = useState<Filters>({ ...EMPTY, ...preset });
  const [view, setView] = useState<'map' | 'list'>(defaultView);
  const [page, setPage] = useState(1);
  const [hover, setHover] = useState<string | null>(null);
  const [sheet, setSheet] = useState(false);
  const [mobileMap, setMobileMap] = useState(false);

  // hydrate filters from the URL (?lokacija=Ilidža&status=prodaja&tip=stan&min=&max=&sobe=&q=)
  useEffect(() => {
    setF(readUrl(preset));
    const v = new URLSearchParams(window.location.search).get('prikaz');
    if (v === 'lista' || v === 'mapa') setView(v === 'lista' ? 'list' : 'map');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const sp = new URLSearchParams();
    (Object.keys(f) as (keyof Filters)[]).forEach((k) => {
      if (f[k] && f[k] !== EMPTY[k] && !(k in preset)) sp.set(k, f[k]);
    });
    const qs = sp.toString();
    window.history.replaceState(null, '', `${window.location.pathname}${qs ? `?${qs}` : ''}`);
    setPage(1);
  }, [f, preset]);

  const set = <K extends keyof Filters>(k: K, v: Filters[K]) => setF((o) => ({ ...o, [k]: v }));

  const municipalities = useMemo(() => {
    const m = new Map<string, number>();
    all.forEach((p) => m.set(p.municipality, (m.get(p.municipality) ?? 0) + 1));
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [all]);

  const results = useMemo(() => {
    const q = norm(f.q.trim());
    const min = Number(f.min) || 0;
    const max = Number(f.max) || Infinity;
    const r = all.filter((p) => {
      if (f.status && p.status !== f.status) return false;
      if (f.tip && p.type !== f.tip) return false;
      if (f.ids && !f.ids.split(',').includes(p.slug)) return false;
      if (f.lokacija) {
        const locs = f.lokacija.split(',').map((x) => x.trim()).filter(Boolean);
        if (!locs.some((l) => p.municipality === l || p.neighborhood === l)) return false;
      }
      if (f.sobe && (p.rooms ?? 0) < Number(f.sobe)) return false;
      if (f.povrsina && (p.area ?? 0) < Number(f.povrsina)) return false;
      if ((f.min || f.max) && (p.price == null || p.price < min || p.price > max)) return false;
      if (q) {
        const hay = norm(`${p.title} ${p.neighborhood} ${p.municipality} ${TYPE_LABEL[p.type]} ${p.description.slice(0, 3).join(' ')}`);
        if (!q.split(/\s+/).every((w) => hay.includes(w))) return false;
      }
      return true;
    });
    const price = (p: Property) => p.price ?? Number.POSITIVE_INFINITY;
    if (f.sort === 'cijena-asc') r.sort((a, b) => price(a) - price(b));
    if (f.sort === 'cijena-desc') r.sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
    if (f.sort === 'povrsina') r.sort((a, b) => (b.area ?? 0) - (a.area ?? 0));
    return r;
  }, [all, f]);

  const pages = Math.max(1, Math.ceil(results.length / PER_PAGE));
  const shown = results.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const points: MapPoint[] = useMemo(
    () =>
      spreadDuplicates(
        results.map((p) => ({
          slug: p.slug,
          title: p.title,
          lat: p.lat,
          lng: p.lng,
          label: shortPrice(p),
          href: `/nekretnine/${p.slug}/`,
          image: p.images[0],
          place: p.neighborhood,
          approx: p.coordsApprox,
        })),
      ),
    [results],
  );

  const activeCount = (['lokacija', 'status', 'tip', 'min', 'max', 'sobe', 'povrsina', 'q', 'ids'] as const).filter(
    (k) => f[k] && !(k in preset),
  ).length;
  const presets = f.status === 'iznajmljivanje' ? PRICE_PRESETS_RENT : PRICE_PRESETS_SALE;
  const priceLabel =
    f.min || f.max
      ? `${f.min ? thousands(Number(f.min)) : '0'} – ${f.max ? thousands(Number(f.max)) : '∞'}`
      : 'Cijena';
  const roomsLabel = f.sobe || f.povrsina ? [f.sobe && `${f.sobe}+ sobe`, f.povrsina && `${f.povrsina}+ m²`].filter(Boolean).join(', ') : 'Sobe i površina';

  /* ---------- shared filter controls (desktop dropdowns + phone sheet) ---------- */
  const locationList = (close?: () => void) => (
    <>
      <Option selected={!f.lokacija} onClick={() => (set('lokacija', ''), close?.())}>
        Sve lokacije
      </Option>
      {municipalities.map(([m, n]) => (
        <Option key={m} selected={f.lokacija === m} onClick={() => (set('lokacija', m), close?.())}>
          <span>
            {m} <span className="text-ink/40">({n})</span>
          </span>
        </Option>
      ))}
    </>
  );
  const statusList = (close?: () => void) => (
    <>
      {(['', 'prodaja', 'iznajmljivanje'] as const).map((s) => (
        <Option key={s || 'all'} selected={f.status === s} onClick={() => (set('status', s), set('min', ''), set('max', ''), close?.())}>
          {s ? STATUS_LABEL[s] : 'Prodaja i najam'}
        </Option>
      ))}
    </>
  );
  const typeList = (close?: () => void) => (
    <>
      <Option selected={!f.tip} onClick={() => (set('tip', ''), close?.())}>
        Sve vrste
      </Option>
      {(Object.keys(TYPE_PLURAL) as PropertyType[]).map((t) => (
        <Option key={t} selected={f.tip === t} onClick={() => (set('tip', t), close?.())}>
          {TYPE_PLURAL[t]}
        </Option>
      ))}
    </>
  );
  const priceBox = (big = false) => (
    <div>
      <div className="grid grid-cols-2 gap-[0.6rem]">
        {(['min', 'max'] as const).map((k) => (
          <label key={k} className="block">
            <span className={`block ${big ? 'text-[1.3rem]' : 'text-[0.75rem]'} text-ink/50 mb-[0.3rem]`}>
              {k === 'min' ? 'Od (KM)' : 'Do (KM)'}
            </span>
            <input
              inputMode="numeric"
              value={f[k]}
              onChange={(e) => set(k, e.target.value.replace(/[^\d]/g, ''))}
              placeholder={k === 'min' ? '0' : 'bez limita'}
              className={`w-full border border-black/15 px-[0.7rem] ${big ? 'h-[4.6rem] text-[1.6rem]' : 'h-[2.4rem] text-[0.87rem]'} outline-none focus:border-ink`}
            />
          </label>
        ))}
      </div>
      <div className="mt-[0.8rem] flex flex-wrap gap-[0.4rem]">
        {presets.map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => set('max', String(v))}
            className={`rounded-pill border px-[0.7rem] py-[0.25rem] ${big ? 'text-[1.3rem]' : 'text-[0.75rem]'} ${
              f.max === String(v) ? 'border-ink bg-ink text-white' : 'border-black/15 hover:border-black/40'
            }`}
          >
            do {thousands(v)}
          </button>
        ))}
      </div>
    </div>
  );
  const roomsBox = (big = false) => (
    <div className="grid gap-[0.9rem]">
      <div>
        <p className={`${big ? 'text-[1.3rem]' : 'text-[0.75rem]'} text-ink/50 mb-[0.4rem]`}>Broj soba (najmanje)</p>
        <div className="flex gap-[0.35rem]">
          {['', '1', '2', '3', '4'].map((n) => (
            <button
              key={n || 'any'}
              type="button"
              onClick={() => set('sobe', n)}
              className={`flex-1 border ${big ? 'h-[4.4rem] text-[1.5rem]' : 'h-[2.3rem] text-[0.83rem]'} ${
                f.sobe === n ? 'border-ink bg-ink text-white' : 'border-black/15 hover:border-black/40'
              }`}
            >
              {n ? `${n}+` : 'Sve'}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className={`${big ? 'text-[1.3rem]' : 'text-[0.75rem]'} text-ink/50 mb-[0.4rem]`}>Površina (najmanje)</p>
        <div className="flex flex-wrap gap-[0.35rem]">
          {['', '40', '60', '80', '100', '150'].map((n) => (
            <button
              key={n || 'any'}
              type="button"
              onClick={() => set('povrsina', n)}
              className={`border px-[0.7rem] ${big ? 'h-[4.4rem] text-[1.5rem]' : 'h-[2.3rem] text-[0.83rem]'} ${
                f.povrsina === n ? 'border-ink bg-ink text-white' : 'border-black/15 hover:border-black/40'
              }`}
            >
              {n ? `${n}+ m²` : 'Sve'}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  const resultWord = plural(results.length, 'rezultat', 'rezultata', 'rezultata');
  const grid =
    view === 'map'
      ? 'md:grid-cols-2 md:gap-x-[1.2rem] md:gap-y-[1.5rem]'
      : 'md:grid-cols-3 lg:grid-cols-4 md:gap-x-[1.2rem] md:gap-y-[2rem]';

  return (
    <div className="wrap gutter pt-[10.4rem] md:pt-[5.2rem] pb-[6rem] md:pb-[2.6rem]">
      {heading && (
        <div className="mb-[3rem] md:mb-[2.4rem] md:pt-[1.6rem]">
          <h1 className="text-[4.4rem] md:text-54 font-medium leading-[1] tight">{heading}</h1>
          {intro && <p className="mt-[1.6rem] md:mt-[1rem] max-w-[48rem] text-[1.7rem] md:text-18 text-ink/70 font-medium">{intro}</p>}
        </div>
      )}

      {/* Desktop filter bar */}
      <div className="hidden md:flex items-center gap-[0.55rem]">
        <label className="mr-[2.5rem] flex h-[2.87rem] w-[20rem] items-center border-b border-black/15 focus-within:border-ink">
          <span className="sr-only">Pretraga</span>
          <input
            value={f.q}
            onChange={(e) => set('q', e.target.value)}
            placeholder="Naselje, ulica ili naziv nekretnine"
            className="h-full flex-1 bg-transparent text-[0.9rem] font-medium placeholder:text-ink outline-none"
          />
          <SearchIcon className="size-[1.2rem]" />
        </label>
        <Dropdown label={f.lokacija || 'Lokacija'} active={!!f.lokacija}>
          {(c) => locationList(c)}
        </Dropdown>
        {!('status' in preset) && (
          <Dropdown label={f.status ? STATUS_LABEL[f.status] : 'Prodaja i najam'} active={!!f.status}>
            {(c) => statusList(c)}
          </Dropdown>
        )}
        <Dropdown label={priceLabel} active={!!(f.min || f.max)} width="19rem">
          {() => priceBox()}
        </Dropdown>
        <Dropdown label={f.tip ? TYPE_PLURAL[f.tip] : 'Vrsta'} active={!!f.tip}>
          {(c) => typeList(c)}
        </Dropdown>
        <Dropdown label={roomsLabel} active={!!(f.sobe || f.povrsina)} width="19rem">
          {() => roomsBox()}
        </Dropdown>
        {activeCount > 0 && (
          <button
            type="button"
            onClick={() => setF({ ...EMPTY, ...preset })}
            className="ml-[0.4rem] text-[0.8rem] font-medium text-ink/60 underline underline-offset-2 hover:text-ink"
          >
            Poništi
          </button>
        )}
        <div className="ml-auto flex">
          {(['map', 'list'] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className={`h-[2.87rem] w-[4.2rem] text-[0.83rem] font-medium transition-colors ${
                view === v ? 'bg-ink text-white' : 'border border-black/10 hover:border-black/30'
              }`}
            >
              {v === 'map' ? 'Mapa' : 'Lista'}
            </button>
          ))}
        </div>
      </div>

      {f.ids && (
        <div className="mt-[1.6rem] md:mt-[1rem] flex flex-wrap items-center justify-between gap-[1rem] bg-paper px-[1.6rem] md:px-[1rem] py-[1.2rem] md:py-[0.7rem] text-[1.4rem] md:text-13 font-medium">
          <span>✦ Prikazane su nekretnine koje je za vas pronašao Gigant asistent.</span>
          <button type="button" onClick={() => set('ids', '')} className="underline underline-offset-2">
            Prikaži cijelu ponudu
          </button>
        </div>
      )}

      {/* Phone filter button */}
      <button
        type="button"
        onClick={() => setSheet(true)}
        className="md:hidden flex h-[5.2rem] w-full items-center justify-between border border-black/15 px-[1.6rem] text-[1.6rem] font-medium"
      >
        <span>Filteri{activeCount ? ` (${activeCount})` : ''}</span>
        <Sliders className="size-[2.4rem]" />
      </button>

      <div className={`mt-[2rem] md:mt-[1.3rem] ${view === 'map' ? 'md:grid md:grid-cols-[42rem_1fr] md:gap-x-[2rem]' : ''}`}>
        {view === 'map' && (
          <div className="hidden md:block">
            <div className="sticky top-[4.6rem]">
              <PropertyMap points={points} active={hover} onSelect={setHover} className="h-[calc(100vh-6.4rem)] max-h-[50.7rem]" />
            </div>
          </div>
        )}

        <div>
          <div className="flex items-center justify-between py-[0.4rem] md:pt-[1.4rem] md:pb-[1.3rem]">
            <p className="text-[1.5rem] md:text-[0.95rem] font-semibold" aria-live="polite">
              {results.length} {resultWord}
            </p>
            <label className="flex items-center gap-[0.5rem] text-[1.5rem] md:text-[0.95rem] font-semibold">
              Sortiraj:
              <span className="relative inline-flex items-center text-link">
                <select
                  value={f.sort}
                  onChange={(e) => set('sort', e.target.value as Filters['sort'])}
                  className="appearance-none bg-transparent pr-[1.8rem] md:pr-[1.4rem] font-medium outline-none cursor-pointer"
                >
                  {Object.entries(SORTS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
                <Chevron className="pointer-events-none absolute right-0 size-[1.6rem] md:size-[1.1rem]" />
              </span>
            </label>
          </div>

          {mobileMap && (
            <div className="md:hidden mt-[1.6rem]">
              <PropertyMap points={points} active={hover} onSelect={setHover} className="h-[60vh]" />
            </div>
          )}

          {results.length === 0 ? (
            <div className="mt-[3rem] md:mt-[1rem] border border-dashed border-black/15 p-[3rem] md:p-[2.5rem] text-center">
              <p className="text-[2rem] md:text-24 font-medium tight-2">Nema nekretnina za odabrane filtere.</p>
              <p className="mt-[0.8rem] text-[1.5rem] md:text-15 text-ink/60">
                Pokušajte proširiti pretragu ili nam javite šta tražite – često imamo ponudu prije objave.
              </p>
              <button
                type="button"
                onClick={() => setF({ ...EMPTY, ...preset })}
                className="mt-[1.6rem] rounded-pill bg-ink px-[2.4rem] md:px-[1.5rem] h-[4.8rem] md:h-[2.93rem] text-[1.5rem] md:text-13 text-white"
              >
                Poništi filtere
              </button>
            </div>
          ) : (
            <div className={`mt-[1.6rem] md:mt-0 grid gap-y-[3rem] ${grid}`}>
              {shown.map((p, i) => (
                <motion.div
                  key={p.slug}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: Math.min(i, 8) * 0.04, ease: [0.22, 1, 0.36, 1] }}
                  className="min-w-0"
                >
                  <PropertyCard
                    p={p}
                    active={hover === p.slug}
                    onHover={setHover}
                    sizes={view === 'map' ? '(min-width:768px) 22vw, 100vw' : '(min-width:768px) 25vw, 100vw'}
                  />
                </motion.div>
              ))}
            </div>
          )}

          {pages > 1 && (
            <div role="navigation" aria-label="Stranice" className="mt-[4rem] md:mt-[3.4rem] flex items-center justify-center gap-[1.2rem] md:gap-[0.8rem]">
              <button
                type="button"
                disabled={page === 1}
                onClick={() => (setPage(page - 1), window.scrollTo({ top: 0, behavior: 'smooth' }))}
                aria-label="Prethodna stranica"
                className="flex size-[4.4rem] md:size-[2.6rem] items-center justify-center rounded-full border border-black/20 disabled:opacity-30"
              >
                <ArrowLeft className="size-[2rem] md:size-[1.2rem]" />
              </button>
              {Array.from({ length: pages }, (_, n) => n + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-current={n === page ? 'page' : undefined}
                  onClick={() => (setPage(n), window.scrollTo({ top: 0, behavior: 'smooth' }))}
                  className={`flex size-[4rem] md:size-[2rem] items-center justify-center rounded-full text-[1.5rem] md:text-[0.95rem] font-semibold ${
                    n === page ? 'bg-ink text-white' : 'hover:bg-paper'
                  }`}
                >
                  {n}
                </button>
              ))}
              <button
                type="button"
                disabled={page === pages}
                onClick={() => (setPage(page + 1), window.scrollTo({ top: 0, behavior: 'smooth' }))}
                aria-label="Sljedeća stranica"
                className="flex size-[4.4rem] md:size-[2.6rem] items-center justify-center rounded-full border border-black/20 disabled:opacity-30"
              >
                <ArrowRight className="size-[2rem] md:size-[1.2rem]" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Floating map toggle on phones (FIND's "Try AI search" pill position) */}
      <button
        type="button"
        onClick={() => setMobileMap((v) => !v)}
        className="md:hidden fixed bottom-[2.4rem] left-[1.7rem] z-30 flex h-[5.6rem] items-center gap-[1.2rem] rounded-pill bg-ink pl-[1.4rem] pr-[2.4rem] text-[1.7rem] font-medium text-white shadow-[0_8px_30px_rgba(0,0,0,0.3)]"
      >
        <span className="flex size-[3.2rem] items-center justify-center rounded-full bg-white text-ink">
          <Pin className="size-[1.8rem]" />
        </span>
        {mobileMap ? 'Sakrij mapu' : 'Prikaži mapu'}
      </button>

      {/* Phone filter sheet */}
      <AnimatePresence>
        {sheet && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="md:hidden fixed inset-0 z-[65] bg-black/40"
            onClick={() => setSheet(false)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="absolute inset-x-0 bottom-0 max-h-[90vh] overflow-y-auto bg-white px-[2.5rem] pt-[2.4rem] pb-[3rem]"
              role="dialog"
              aria-modal="true"
              aria-label="Filteri"
            >
              <div className="flex items-center justify-between">
                <p className="text-[2.4rem] font-medium tight-2">Filteri</p>
                <button type="button" aria-label="Zatvori" onClick={() => setSheet(false)}>
                  <Close className="size-[2.6rem]" />
                </button>
              </div>
              <label className="mt-[2rem] flex h-[5rem] items-center border-b border-black/20">
                <input
                  value={f.q}
                  onChange={(e) => set('q', e.target.value)}
                  placeholder="Naselje, ulica ili naziv"
                  className="flex-1 bg-transparent text-[1.6rem] outline-none"
                />
                <SearchIcon className="size-[2rem]" />
              </label>
              {[
                ['Lokacija', locationList()],
                ...(!('status' in preset) ? [['Prodaja ili najam', statusList()] as const] : []),
                ['Vrsta nekretnine', typeList()],
                ['Cijena', priceBox(true)],
                ['Sobe i površina', roomsBox(true)],
              ].map(([t, c]) => (
                <div key={t as string} className="mt-[2.4rem] [&_button]:!text-[1.5rem] [&_button]:!py-[1rem]">
                  <p className="mb-[0.8rem] text-[1.4rem] font-semibold">{t}</p>
                  {c}
                </div>
              ))}
              <div className="sticky bottom-0 mt-[3rem] grid grid-cols-2 gap-[1rem] bg-white pt-[1rem]">
                <button
                  type="button"
                  onClick={() => setF({ ...EMPTY, ...preset })}
                  className="h-[5rem] rounded-pill border border-black/20 text-[1.5rem]"
                >
                  Poništi
                </button>
                <button type="button" onClick={() => setSheet(false)} className="h-[5rem] rounded-pill bg-ink text-[1.5rem] text-white">
                  Prikaži {results.length}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
