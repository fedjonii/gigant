import type { Property } from '../types';
import { formatPrice, TYPE_LABEL } from '../format';
import { FEATURE_LABEL, type Criteria, type FeatureKey, type RoomsChoice } from './criteria';
import { norm, resolvePlace } from './locations';

/*
  Deterministic matching of validated criteria against the real Gigant catalogue.
  Nothing here guesses: a feature counts only if the listing's own text or category states it.
  Unknown stays unknown (shown as "nije navedeno u oglasu"), and the budget is never exceeded.
*/

export type Tri = 'yes' | 'no' | 'unknown';

const text = (p: Property) => norm(`${p.title} ${p.description.join(' ')}`);

/** Rooms as stated in the title (trosoban …) or, if absent, the listing's room field. */
export function roomCount(p: Property): number | null {
  const t = norm(p.title);
  if (/garsonjer/.test(t)) return 1;
  if (/jednosob/.test(t)) return 1;
  if (/dvoiposob/.test(t)) return 2.5;
  if (/dvosob/.test(t)) return 2;
  if (/trosob/.test(t)) return 3;
  if (/cetverosob/.test(t)) return 4;
  if (/petosob/.test(t)) return 5;
  return p.rooms ?? null;
}

const floorFromText = (t: string): number | null => {
  if (/visoko prizemlj|\bprizemlj/.test(t)) return 0;
  const m = t.match(/\b(\d{1,2})\s*\.?\s*(sprat|kat)\b/);
  return m ? Number(m[1]) : null;
};

export function feature(p: Property, key: FeatureKey): Tri {
  const t = text(p);
  switch (key) {
    case 'elevator':
      if (/(nema|bez)\s+lift/.test(t)) return 'no';
      return /\blift/.test(t) ? 'yes' : 'unknown';
    case 'garage':
      if (/bez\s+garaz/.test(t)) return 'no';
      return /garaz/.test(t) ? 'yes' : 'unknown';
    case 'parking':
      return /parking|garaz/.test(t) ? 'yes' : 'unknown';
    case 'balcony':
      return /balkon|lodj/.test(t) ? 'yes' : 'unknown';
    case 'terrace':
      return /teras/.test(t) ? 'yes' : 'unknown';
    case 'yard':
      return /dvorist|basta|basti|baste|okucnic/.test(t) ? 'yes' : 'unknown';
    case 'furnished':
      if (/nenamjest|ne namjest/.test(t)) return 'no';
      return /namjest/.test(t) ? 'yes' : 'unknown';
    case 'newBuild':
      if (p.category === 'Novogradnja' || /novogradnj|novije gradnje|nova gradnja|nova zgrada/.test(t)) return 'yes';
      if (p.category === 'Stara gradnja') return 'no';
      return 'unknown';
    case 'notGroundFloor': {
      const f = floorFromText(t);
      return f == null ? 'unknown' : f > 0 ? 'yes' : 'no';
    }
    case 'highFloor': {
      const f = floorFromText(t);
      return f == null ? 'unknown' : f >= 3 ? 'yes' : 'no';
    }
  }
}

const roomsOk = (n: number | null, want: RoomsChoice[]) =>
  n != null &&
  want.some((w) => (w === 'studio' ? n <= 1 : w === 5 ? n >= 5 : Math.floor(n) === w));

export interface Alternative {
  p: Property;
  notes: string[]; // which requirements it misses or can't confirm
}

export interface SearchResult {
  exact: Property[];
  alternatives: Alternative[];
  /** places the user asked for that have no listings at all */
  emptyPlaces: string[];
}

export function searchProperties(all: Property[], c: Criteria): SearchResult {
  const places = (c.locations ?? []).map((l) => resolvePlace(l) ?? { name: l, municipality: l, re: /$^/ });
  const emptyPlaces = places
    .filter((pl) => !all.some((p) => p.neighborhood === pl.name || p.municipality === pl.name))
    .map((pl) => pl.name);

  const exact: Property[] = [];
  const alternatives: Alternative[] = [];

  for (const p of all) {
    // Hard limits — never relaxed
    if (c.status && p.status !== c.status) continue;
    if (c.maxPrice != null && p.price != null && p.price > c.maxPrice) continue;
    if (c.minPrice != null && p.price != null && p.price < c.minPrice) continue;
    if (c.types?.length && !c.types.includes(p.type)) continue;

    const notes: string[] = [];
    let soft = 0; // 0 = exact

    if (c.maxPrice != null && p.price == null) {
      notes.push('cijena na upit');
      soft++;
    }

    if (places.length) {
      const inPlace = places.some((pl) => p.neighborhood === pl.name || p.municipality === pl.name);
      if (!inPlace) {
        const sameArea = places.find((pl) => p.municipality === pl.municipality);
        if (!sameArea) continue;
        notes.push(`nije ${sameArea.name}, nego ${p.neighborhood || p.municipality} (${p.municipality})`);
        soft++;
      }
    }

    if (c.rooms?.length) {
      const n = roomCount(p);
      if (!roomsOk(n, c.rooms)) {
        if (n == null) {
          notes.push('broj soba nije naveden');
        } else {
          const close = c.rooms.some((w) => w !== 'studio' && Math.abs(Math.floor(n) - w) === 1);
          if (!close) continue;
          notes.push(`${n} ${n === 1 ? 'soba' : n < 5 ? 'sobe' : 'soba'}`);
        }
        soft++;
      }
    }

    if (c.minArea != null) {
      if (p.area == null) {
        notes.push('površina nije navedena');
        soft++;
      } else if (p.area < c.minArea) {
        if (p.area < c.minArea * 0.85) continue;
        notes.push(`${p.area} m² (manje od ${c.minArea} m²)`);
        soft++;
      }
    }
    if (c.maxArea != null && p.area != null && p.area > c.maxArea) {
      if (p.area > c.maxArea * 1.15) continue;
      notes.push(`${p.area} m² (više od ${c.maxArea} m²)`);
      soft++;
    }
    if (c.minBedrooms != null && (p.bedrooms ?? 0) < c.minBedrooms) {
      notes.push(p.bedrooms == null ? 'broj spavaćih soba nije naveden' : `${p.bedrooms} spavaće sobe`);
      soft++;
    }
    if (c.minBaths != null && (p.baths ?? 0) < c.minBaths) {
      notes.push(p.baths == null ? 'broj kupatila nije naveden' : `${p.baths} kupatilo`);
      soft++;
    }

    for (const [k, want] of Object.entries(c.features ?? {}) as [FeatureKey, boolean][]) {
      const has = feature(p, k);
      if (want === true) {
        if (has === 'no') {
          soft += 10; // explicitly fails — not offered as an alternative
          break;
        }
        if (has === 'unknown') {
          notes.push(`${FEATURE_LABEL[k]}: nije navedeno u oglasu`);
          soft++;
        }
      } else if (want === false && has === 'yes') {
        soft += 10;
        break;
      }
    }

    if (soft === 0) exact.push(p);
    else if (soft < 10) alternatives.push({ p, notes });
  }

  alternatives.sort((a, b) => a.notes.length - b.notes.length);
  return { exact, alternatives: alternatives.slice(0, 6), emptyPlaces };
}

/** Short human summary of the criteria, e.g. "Kupovina · do 250.000 KM · Ilidža · Trosoban" */
export function describeCriteria(c: Criteria): string {
  const parts: string[] = [];
  if (c.status) parts.push(c.status === 'prodaja' ? 'Kupovina' : 'Iznajmljivanje');
  if (c.maxPrice != null)
    parts.push(`do ${formatPrice({ price: c.maxPrice, status: c.status ?? 'prodaja' }).replace(' / mj.', '/mj.')}`);
  if (c.minPrice != null) parts.push(`od ${formatPrice({ price: c.minPrice, status: 'prodaja' })}`);
  if (c.locations?.length) parts.push(c.locations.join(', '));
  if (c.types?.length) parts.push(c.types.map((t) => TYPE_LABEL[t]).join(', '));
  if (c.rooms?.length)
    parts.push(
      c.rooms
        .map((r) =>
          r === 'studio' ? 'Garsonjera' : r === 5 ? '5+ soba' : ['', 'Jednosoban', 'Dvosoban', 'Trosoban', 'Četverosoban'][r],
        )
        .join(', '),
    );
  if (c.minArea != null) parts.push(`min. ${c.minArea} m²`);
  if (c.maxArea != null) parts.push(`max. ${c.maxArea} m²`);
  for (const [k, v] of Object.entries(c.features ?? {}) as [FeatureKey, boolean][])
    parts.push(v ? FEATURE_LABEL[k] : `bez: ${FEATURE_LABEL[k]}`);
  return parts.join(' · ') || 'Sve nekretnine';
}
