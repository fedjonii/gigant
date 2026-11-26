import { FEATURE_KEYS, type Criteria, type FeatureKey, type RoomsChoice } from './criteria';
import { resolvePlace } from './locations';
import type { PropertyType } from '../types';

const TYPES: PropertyType[] = ['stan', 'kuca', 'apartman', 'poslovni'];
const num = (v: unknown, min: number, max: number) => {
  const n = typeof v === 'string' ? Number(v.replace(/[^\d.]/g, '')) : typeof v === 'number' ? v : NaN;
  return Number.isFinite(n) && n >= min && n <= max ? Math.round(n) : undefined;
};

/**
 * Validate criteria coming from an untrusted source (the AI model, a URL, localStorage).
 * Unknown keys are dropped, numbers are clamped, locations must resolve to known places.
 */
export function sanitizeCriteria(input: unknown): Criteria {
  const o = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>;
  const c: Criteria = {};
  if (o.status === 'prodaja' || o.status === 'iznajmljivanje') c.status = o.status;
  c.minPrice = num(o.minPrice, 0, 50_000_000);
  c.maxPrice = num(o.maxPrice, 1, 50_000_000);
  if (Array.isArray(o.locations)) {
    const names = o.locations
      .filter((x): x is string => typeof x === 'string')
      .map((x) => resolvePlace(x)?.name)
      .filter((x): x is string => Boolean(x));
    if (names.length) c.locations = [...new Set(names)].slice(0, 8);
  }
  if (Array.isArray(o.types)) {
    const t = o.types.filter((x): x is PropertyType => TYPES.includes(x as PropertyType));
    if (t.length) c.types = [...new Set(t)];
  }
  if (Array.isArray(o.rooms)) {
    const r = o.rooms
      .map((x) => (x === 'studio' ? 'studio' : num(x, 1, 5)))
      .filter((x): x is RoomsChoice => x != null) as RoomsChoice[];
    if (r.length) c.rooms = [...new Set(r)];
  }
  c.minArea = num(o.minArea, 1, 100_000);
  c.maxArea = num(o.maxArea, 1, 100_000);
  c.minBedrooms = num(o.minBedrooms, 1, 20);
  c.minBaths = num(o.minBaths, 1, 20);
  if (o.features && typeof o.features === 'object') {
    const f: Partial<Record<FeatureKey, boolean>> = {};
    for (const k of FEATURE_KEYS) {
      const v = (o.features as Record<string, unknown>)[k];
      if (typeof v === 'boolean') f[k] = v;
    }
    if (Object.keys(f).length) c.features = f;
  }
  if (c.minPrice != null && c.maxPrice != null && c.minPrice > c.maxPrice) delete c.minPrice;
  (Object.keys(c) as (keyof Criteria)[]).forEach((k) => c[k] === undefined && delete c[k]);
  return c;
}

/** Merge a refinement into the current criteria (new values win; features accumulate). */
export function mergeCriteria(base: Criteria, next: Criteria): Criteria {
  const out: Criteria = { ...base, ...next };
  if (base.features || next.features) out.features = { ...base.features, ...next.features };
  (Object.keys(out) as (keyof Criteria)[]).forEach((k) => out[k] === undefined && delete out[k]);
  return out;
}
