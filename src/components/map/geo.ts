import type { MapPoint } from './types';

/**
 * Listings whose location is only known to the neighbourhood share the same coordinates,
 * which stacks their price pins on top of each other. Spread such duplicates in a small
 * ring (~120 m) so every pin stays readable. Order is stable, so pins don't jump around.
 */
export function spreadDuplicates(points: MapPoint[]): MapPoint[] {
  const seen = new Map<string, number>();
  return points.map((p) => {
    const key = `${p.lat.toFixed(5)},${p.lng.toFixed(5)}`;
    const n = seen.get(key) ?? 0;
    seen.set(key, n + 1);
    if (n === 0) return p;
    const angle = n * 2.399963; // golden angle — evenly spaced ring
    const r = 0.0011 * Math.sqrt(n); // ≈ 120 m per step at Sarajevo's latitude
    return { ...p, lat: p.lat + r * Math.sin(angle), lng: p.lng + (r * Math.cos(angle)) / Math.cos((p.lat * Math.PI) / 180) };
  });
}

/**
 * Points to frame when the map opens: the main cluster around the median location.
 * Far-away listings (e.g. mountain apartments) stay on the map but don't force a
 * zoomed-out view of the whole region.
 */
export function framingPoints(points: MapPoint[], maxKm = 9): MapPoint[] {
  if (points.length < 3) return points;
  const med = (xs: number[]) => {
    const s = [...xs].sort((a, b) => a - b);
    return s[Math.floor(s.length / 2)];
  };
  const lat0 = med(points.map((p) => p.lat));
  const lng0 = med(points.map((p) => p.lng));
  const km = (p: MapPoint) =>
    Math.hypot((p.lat - lat0) * 111, (p.lng - lng0) * 111 * Math.cos((lat0 * Math.PI) / 180));
  const core = points.filter((p) => km(p) <= maxKm);
  return core.length >= 2 ? core : points;
}
