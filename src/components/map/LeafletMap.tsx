'use client';

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { MapImplProps } from './types';
import { framingPoints } from './geo';

/**
 * Fallback map (OpenStreetMap via Leaflet) used while no Google Maps API key is configured.
 * Same pins and behaviour as the Google version, plus a satellite layer (Esri World Imagery, no key needed).
 */
export default function LeafletMap({
  points,
  active,
  onSelect,
  zoom = 12,
  className = '',
  single = false,
  mapType = 'roadmap',
}: MapImplProps) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const layers = useRef<{ road: L.TileLayer; sat: L.TileLayer; labels: L.TileLayer } | null>(null);
  const markers = useRef<Map<string, L.Marker>>(new Map());

  useEffect(() => {
    if (!el.current) return;
    const m = L.map(el.current, {
      center: [points[0]?.lat ?? 43.8563, points[0]?.lng ?? 18.4131],
      zoom,
      scrollWheelZoom: false,
      zoomControl: false,
      attributionControl: true,
    });
    const road = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap',
    });
    const sat = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19,
      attribution: 'Snimci &copy; Esri, Maxar, Earthstar Geographics',
    });
    const labels = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
      { maxZoom: 19 },
    );
    (mapType === 'roadmap' ? road : sat).addTo(m);
    if (mapType === 'hybrid') labels.addTo(m);
    L.control.zoom({ position: 'bottomright' }).addTo(m); // FIND keeps +/− bottom right; top left holds our toolbar
    layers.current = { road, sat, labels };
    map.current = m;
    return () => {
      m.remove();
      map.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const m = map.current;
    if (!m) return;
    markers.current.forEach((mk) => mk.remove());
    markers.current.clear();
    points.forEach((pt) => {
      const icon = L.divIcon({
        className: '',
        html: `<span class="price-pin">${(single ? pt.title : pt.label).replace(/</g, '&lt;')}</span>`,
        iconSize: [0, 0],
      });
      const mk = L.marker([pt.lat, pt.lng], { icon, title: pt.title, riseOnHover: true }).addTo(m);
      mk.on('click', () => {
        window.location.href = pt.href;
      });
      mk.on('mouseover', () => onSelect?.(pt.slug));
      mk.on('mouseout', () => onSelect?.(null));
      markers.current.set(pt.slug, mk);
    });
    if (points.length > 1) {
      const frame = framingPoints(points);
      m.fitBounds(L.latLngBounds(frame.map((p) => [p.lat, p.lng] as [number, number])), { padding: [48, 48], maxZoom: 15 });
    } else if (points[0]) {
      m.setView([points[0].lat, points[0].lng], zoom);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [points.map((p) => p.slug).join('|')]);

  useEffect(() => {
    const m = map.current;
    const l = layers.current;
    if (!m || !l) return;
    const want = mapType === 'roadmap' ? [l.road] : mapType === 'satellite' ? [l.sat] : [l.sat, l.labels];
    [l.road, l.sat, l.labels].forEach((layer) => {
      if (want.includes(layer)) {
        if (!m.hasLayer(layer)) layer.addTo(m);
      } else if (m.hasLayer(layer)) m.removeLayer(layer);
    });
  }, [mapType]);

  useEffect(() => {
    markers.current.forEach((mk, slug) => {
      const n = mk.getElement()?.querySelector('.price-pin');
      n?.classList.toggle('is-active', slug === active);
      if (slug === active) mk.setZIndexOffset(1000);
      else mk.setZIndexOffset(0);
    });
  }, [active]);

  return <div ref={el} className={`z-0 ${className}`} />;
}
