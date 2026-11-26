'use client';

import dynamic from 'next/dynamic';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import GoogleMap from './GoogleMap';
import type { MapProps, MapType, StreetViewRequest } from './types';

const LeafletMap = dynamic(() => import('./LeafletMap'), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-[#e8eef3]" />,
});

/** Google's public Street View link (no API key needed) — used when no key is configured. */
const streetViewUrl = (lat: number, lng: number) =>
  `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${lat.toFixed(6)},${lng.toFixed(6)}`;

/**
 * Uses the Google Maps JavaScript API when NEXT_PUBLIC_GOOGLE_MAPS_API_KEY is set,
 * otherwise an OpenStreetMap fallback so the map still works.
 * Both get the same toolbar: Mapa / Satelit and Street View.
 */
export default function PropertyMap(props: MapProps) {
  const hasKey = Boolean(process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY);
  const [mapType, setMapType] = useState<MapType>('roadmap');
  const [sv, setSv] = useState<StreetViewRequest | null>(null);
  const [svOpen, setSvOpen] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [focus, setFocus] = useState<string | null>(null);
  const [full, setFull] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);

  // Fullscreen: an in-page overlay (works on iPhone too, where element fullscreen isn't available)
  useEffect(() => {
    window.dispatchEvent(new Event('resize'));
    if (!full) return;
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setFull(false);
    document.addEventListener('keydown', esc);
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', esc);
      document.documentElement.style.overflow = prev;
    };
  }, [full]);

  // Remember the last property the visitor pointed at, so Street View can follow it
  useEffect(() => {
    if (props.active) {
      setFocus(props.active);
    }
  }, [props.active]);

  useEffect(() => {
    if (!note) return;
    const t = setTimeout(() => setNote(null), 3500);
    return () => clearTimeout(t);
  }, [note]);

  const target = props.single || props.points.length === 1 ? props.points[0] : props.points.find((p) => p.slug === focus);

  const openStreetView = () => {
    if (!target) return;
    if (hasKey) setSv({ lat: target.lat, lng: target.lng, n: Date.now() });
    else window.open(streetViewUrl(target.lat, target.lng), '_blank', 'noopener');
  };

  const impl = {
    ...props,
    mapType,
    streetView: sv,
    onStreetViewChange: (open: boolean, message?: string) => {
      setSvOpen(open);
      if (message) setNote(message);
    },
    className: 'absolute inset-0',
  };

  const btn = 'relative h-[3.8rem] md:h-[2.2rem] px-[1.6rem] md:px-[0.95rem] text-[1.3rem] md:text-[0.78rem] font-semibold rounded-pill transition-colors';
  const preview = target && !props.single && props.points.length > 1 ? target : null;
  const mapsUrl = target ? `https://www.google.com/maps/search/?api=1&query=${target.lat.toFixed(6)},${target.lng.toFixed(6)}` : null;

  return (
    <div
      ref={wrap}
      className={`overflow-hidden bg-[#e8eef3] ${full ? 'fixed inset-0 z-[88] !h-auto !max-h-none' : `relative ${props.className ?? ''}`}`}
    >
      {hasKey ? <GoogleMap {...impl} /> : <LeafletMap {...impl} />}

      {!svOpen && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute left-[1.2rem] top-[1.2rem] md:left-[0.8rem] md:top-[0.8rem] z-[1000] flex flex-wrap gap-[0.6rem] md:gap-[0.4rem]"
        >
          <div role="group" aria-label="Vrsta karte" className="pointer-events-auto flex rounded-pill bg-white p-[0.3rem] md:p-[0.2rem] shadow-[0_4px_18px_rgba(21,23,23,0.18)]">
            {(['roadmap', 'satellite', 'hybrid'] as const).map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={mapType === t}
                onClick={() => setMapType(t)}
                className={`${btn} ${mapType === t ? 'text-white' : 'text-ink hover:text-ink/70'}`}
              >
                {mapType === t && (
                  <motion.span
                    layoutId={`maptype-${props.points[0]?.slug ?? 'map'}`}
                    className="absolute inset-0 rounded-pill bg-ink"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  />
                )}
                <span className="relative">{t === 'roadmap' ? 'Mapa' : t === 'satellite' ? 'Satelit' : 'Hibrid'}</span>
              </button>
            ))}
          </div>
          <AnimatePresence>
            {target && (
              <motion.button
                key="sv"
                type="button"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.25 }}
                onClick={openStreetView}
                title={hasKey ? `Street View: ${target.title}` : `Street View: ${target.title} (otvara Google Maps)`}
                className={`${btn} pointer-events-auto flex items-center gap-[0.6rem] md:gap-[0.4rem] bg-white text-ink shadow-[0_4px_18px_rgba(21,23,23,0.18)] hover:bg-ink hover:text-white`}
              >
                <svg viewBox="0 0 24 24" className="size-[1.6rem] md:size-[0.95rem]" fill="currentColor" aria-hidden>
                  <circle cx="12" cy="4.5" r="2.5" />
                  <path d="M9 8.5h6l1 6h-2l-.6 7h-2.8L10 14.5H8z" />
                </svg>
                Street View
                {!hasKey && <span aria-hidden>↗</span>}
              </motion.button>
            )}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Fullscreen + open in Google Maps (top right) */}
      {!svOpen && (
        <div className="absolute right-[1.2rem] top-[1.2rem] md:right-[0.8rem] md:top-[0.8rem] z-[1000] flex gap-[0.6rem] md:gap-[0.4rem]">
          {mapsUrl && (
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener"
              className={`${btn} flex items-center bg-white text-ink shadow-[0_4px_18px_rgba(21,23,23,0.18)] hover:bg-ink hover:text-white`}
            >
              Google Maps ↗
            </a>
          )}
          <button
            type="button"
            onClick={() => setFull((v) => !v)}
            aria-label={full ? 'Zatvori prikaz preko cijelog ekrana' : 'Prikaži mapu preko cijelog ekrana'}
            className={`${btn} flex items-center bg-white text-ink shadow-[0_4px_18px_rgba(21,23,23,0.18)] hover:bg-ink hover:text-white`}
          >
            {full ? 'Zatvori ✕' : 'Cijeli ekran'}
          </button>
        </div>
      )}

      {/* Preview of the selected property */}
      <AnimatePresence>
        {preview && !svOpen && (
          <motion.a
            key={preview.slug}
            href={preview.href}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="absolute bottom-[1.2rem] left-[1.2rem] md:bottom-[0.8rem] md:left-[0.8rem] z-[1000] flex w-[28rem] md:w-[17rem] overflow-hidden rounded-[0.5rem] bg-white shadow-[0_10px_30px_rgba(21,23,23,0.25)]"
          >
            {preview.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={`${preview.image}-m.jpg`} alt="" className="h-[8rem] w-[9rem] md:h-[5.2rem] md:w-[5.6rem] shrink-0 object-cover" />
            )}
            <span className="min-w-0 p-[1rem] md:p-[0.6rem]">
              <span className="block text-[1.5rem] md:text-[0.9rem] font-semibold">{preview.label}</span>
              <span className="block truncate text-[1.3rem] md:text-[0.75rem] text-ink/70">{preview.title}</span>
              {preview.approx && <span className="block text-[1.15rem] md:text-[0.68rem] text-ink/50">Približna lokacija (naselje)</span>}
            </span>
          </motion.a>
        )}
      </AnimatePresence>
      {props.single && props.points[0]?.approx && !svOpen && (
        <span className="absolute bottom-[1.2rem] left-[1.2rem] md:bottom-[0.8rem] md:left-[0.8rem] z-[1000] rounded-pill bg-white/90 px-[1.2rem] md:px-[0.7rem] py-[0.5rem] md:py-[0.3rem] text-[1.2rem] md:text-[0.72rem] font-medium text-ink/70">
          Približna lokacija
        </span>
      )}

      <AnimatePresence>
        {note && (
          <motion.p
            role="status"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute inset-x-0 bottom-[1.2rem] z-[1000] mx-auto w-fit rounded-pill bg-ink px-[1.6rem] md:px-[1rem] py-[0.8rem] md:py-[0.45rem] text-[1.3rem] md:text-[0.78rem] font-medium text-white shadow-lg"
          >
            {note}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
