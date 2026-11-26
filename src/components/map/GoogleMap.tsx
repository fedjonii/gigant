'use client';
/* eslint-disable @typescript-eslint/no-explicit-any */

import { useEffect, useRef, useState } from 'react';
import type { MapImplProps } from './types';
import { framingPoints } from './geo';

declare global {
  interface Window {
    google?: any;
    __gigantMapsReady?: Promise<any>;
    __gigantMapsInit?: () => void;
  }
}

function loadGoogleMaps(key: string): Promise<any> {
  if (window.google?.maps) return Promise.resolve(window.google);
  if (window.__gigantMapsReady) return window.__gigantMapsReady;
  window.__gigantMapsReady = new Promise((resolve, reject) => {
    window.__gigantMapsInit = () => resolve(window.google);
    const s = document.createElement('script');
    s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&v=weekly&loading=async&language=bs&region=BA&callback=__gigantMapsInit`;
    s.async = true;
    s.onerror = () => reject(new Error('Google Maps se nije učitao'));
    document.head.appendChild(s);
  });
  return window.__gigantMapsReady;
}

const STYLE = [
  { featureType: 'poi.business', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
];

/**
 * Google Maps JavaScript API with price pins drawn as HTML overlays (no Map ID needed),
 * roadmap / satellite switching and Street View inside the map.
 */
export default function GoogleMap({
  points,
  active,
  onSelect,
  zoom = 12,
  className = '',
  single = false,
  mapType = 'roadmap',
  streetView = null,
  onStreetViewChange,
}: MapImplProps) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<any>(null);
  const [ready, setReady] = useState(false);
  const pins = useRef<Map<string, HTMLElement>>(new Map());
  const [error, setError] = useState<string | null>(null);
  const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY as string;

  useEffect(() => {
    let cancelled = false;
    const overlays: any[] = [];
    let clusters: any[] = [];
    let idle: any = null;
    loadGoogleMaps(key)
      .then((google) => {
        if (cancelled || !el.current) return;
        const g = google.maps;
        map.current = new g.Map(el.current, {
          center: { lat: points[0]?.lat ?? 43.8563, lng: points[0]?.lng ?? 18.4131 },
          zoom,
          disableDefaultUI: true,
          zoomControl: true,
          zoomControlOptions: { position: g.ControlPosition.RIGHT_BOTTOM },
          streetViewControl: true, // Google's own "pegman" for dropping into Street View anywhere
          gestureHandling: 'cooperative',
          styles: STYLE,
          mapTypeId: mapType,
          mapId: process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID || undefined,
        });
        const pano = map.current.getStreetView();
        pano.setOptions({ enableCloseButton: true, addressControl: false, fullscreenControl: false });
        pano.addListener('visible_changed', () => onStreetViewChange?.(pano.getVisible()));
        setReady(true);
        class Pin extends g.OverlayView {
          div: HTMLElement;
          pos: any;
          constructor(pos: any, div: HTMLElement) {
            super();
            this.pos = pos;
            this.div = div;
          }
          onAdd() {
            this.getPanes().overlayMouseTarget.appendChild(this.div);
          }
          draw() {
            const p = this.getProjection().fromLatLngToDivPixel(this.pos);
            if (p) {
              this.div.style.position = 'absolute';
              this.div.style.left = `${p.x}px`;
              this.div.style.top = `${p.y}px`;
            }
          }
          onRemove() {
            this.div.remove();
          }
        }
        const bounds = new g.LatLngBounds();
        points.forEach((pt) => {
          const d = document.createElement('a');
          d.href = pt.href;
          d.className = 'price-pin';
          d.textContent = single ? pt.title : pt.label;
          d.title = pt.title;
          d.addEventListener('mouseenter', () => onSelect?.(pt.slug));
          d.addEventListener('mouseleave', () => onSelect?.(null));
          pins.current.set(pt.slug, d);
          const o = new Pin(new g.LatLng(pt.lat, pt.lng), d);
          o.setMap(map.current);
          overlays.push(o);
        });
        framingPoints(points).forEach((pt) => bounds.extend({ lat: pt.lat, lng: pt.lng }));
        if (points.length > 1) map.current.fitBounds(bounds, 48);

        // Clustering: pins closer than ~46 px merge into one "N nekretnina" pin that zooms in on click
        const recluster = () => {
          clusters.forEach((c) => c.setMap(null));
          clusters = [];
          if (single || overlays.length < 2) return;
          const proj = overlays[0].getProjection?.();
          if (!proj) return;
          const items = overlays.map((o) => ({ o, px: proj.fromLatLngToDivPixel(o.pos) }));
          const used = new Set<number>();
          items.forEach((a, i) => {
            if (used.has(i) || !a.px) return;
            const group = [i];
            items.forEach((b, j) => {
              if (j <= i || used.has(j) || !b.px) return;
              if (Math.hypot(a.px.x - b.px.x, a.px.y - b.px.y) < 46) group.push(j);
            });
            if (group.length === 1) {
              a.o.div.style.display = '';
              return;
            }
            group.forEach((k) => {
              used.add(k);
              items[k].o.div.style.display = 'none';
            });
            const lat = group.reduce((t, k) => t + items[k].o.pos.lat(), 0) / group.length;
            const lng = group.reduce((t, k) => t + items[k].o.pos.lng(), 0) / group.length;
            const d = document.createElement('button');
            d.type = 'button';
            d.className = 'price-pin price-cluster';
            const n = group.length;
            d.textContent = `${n} ${n < 5 ? 'nekretnine' : 'nekretnina'}`;
            d.addEventListener('click', () => {
              const b = new g.LatLngBounds();
              group.forEach((k) => b.extend(items[k].o.pos));
              map.current.fitBounds(b, 70);
            });
            const c = new Pin(new g.LatLng(lat, lng), d);
            c.setMap(map.current);
            clusters.push(c);
          });
        };
        idle = map.current.addListener('idle', recluster);
      })
      .catch((e) => setError(e.message));
    return () => {
      cancelled = true;
      overlays.forEach((o) => o.setMap(null));
      clusters.forEach((c) => c.setMap(null));
      idle?.remove?.();
      pins.current.clear();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [points.map((p) => p.slug).join('|')]);

  useEffect(() => {
    pins.current.forEach((d, slug) => d.classList.toggle('is-active', slug === active));
  }, [active]);

  // Roadmap ↔ satellite (Google's hybrid keeps street names on the photo)
  useEffect(() => {
    if (!ready || !map.current) return;
    map.current.setMapTypeId(mapType); // 'roadmap' | 'satellite' | 'hybrid'
  }, [mapType, ready]);

  // Open Street View at the requested point, if Google has imagery within 300 m
  useEffect(() => {
    if (!ready || !map.current || !streetView) return;
    const g = window.google.maps;
    const sv = new g.StreetViewService();
    sv.getPanorama(
      { location: { lat: streetView.lat, lng: streetView.lng }, radius: 300, source: g.StreetViewSource.OUTDOOR },
      (data: any, status: string) => {
        const pano = map.current.getStreetView();
        if (status === 'OK' && data?.location?.latLng) {
          pano.setPosition(data.location.latLng);
          pano.setPov({ heading: 0, pitch: 0 });
          pano.setVisible(true);
        } else {
          onStreetViewChange?.(false, 'Street View nije dostupan u blizini ove lokacije.');
        }
      },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [streetView?.n, ready]);

  return (
    <div className={`relative ${className}`}>
      <div ref={el} className="absolute inset-0" />
      {error && (
        <p className="absolute inset-0 flex items-center justify-center bg-paper p-6 text-center text-sm text-ink/60">
          {error}
        </p>
      )}
    </div>
  );
}
