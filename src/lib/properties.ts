import local from '@/data/properties.json';
import type { Property, PropertyStatus, PropertyType } from './types';

/*
  Data access. Today the listings come from src/data/properties.json (exported from gigant.ba).
  When SUPABASE_URL and SUPABASE_ANON_KEY are set at build time, the same shape is read from
  the `properties` table instead (see supabase/schema.sql and scripts/seed-supabase.mjs).
  Everything runs at build time, so no key ever reaches the browser.
*/

let cache: Property[] | null = null;

async function fromSupabase(): Promise<Property[] | null> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  try {
    const res = await fetch(`${url.replace(/\/$/, '')}/rest/v1/properties?select=*&published=eq.true&order=date.desc`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
    });
    if (!res.ok) throw new Error(`Supabase ${res.status}`);
    const rows = (await res.json()) as Record<string, unknown>[];
    return rows.map((r) => ({
      id: r.id as number,
      slug: r.slug as string,
      title: r.title as string,
      date: String(r.date).slice(0, 10),
      status: r.status as PropertyStatus,
      type: r.type as PropertyType,
      category: (r.category as string) ?? null,
      municipality: r.municipality as string,
      neighborhood: r.neighborhood as string,
      price: (r.price as number) ?? null,
      priceText: (r.price_text as string) ?? null,
      area: (r.area as number) ?? null,
      rooms: (r.rooms as number) ?? null,
      bedrooms: (r.bedrooms as number) ?? null,
      baths: (r.baths as number) ?? null,
      garages: (r.garages as number) ?? null,
      floor: (r.floor as string) ?? null,
      yearBuilt: (r.year_built as number) ?? null,
      ceiling: (r.ceiling as string) ?? null,
      amenities: (r.amenities as string[]) ?? [],
      description: (r.description as string[]) ?? [],
      lat: r.lat as number,
      lng: r.lng as number,
      coordsApprox: Boolean(r.coords_approx),
      images: (r.images as string[]) ?? [],
      videos: (r.videos as string[]) ?? [],
      source: (r.source as string) ?? '',
    }));
  } catch (e) {
    console.warn('[gigant] Supabase unavailable, using local data:', (e as Error).message);
    return null;
  }
}

export async function getProperties(): Promise<Property[]> {
  if (cache) return cache;
  const remote = await fromSupabase();
  const list = (remote ?? (local as Property[])).slice();
  list.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.id - a.id));
  cache = list;
  return list;
}

export async function getProperty(slug: string) {
  return (await getProperties()).find((p) => p.slug === slug) ?? null;
}

export function relatedTo(p: Property, all: Property[], n = 4) {
  const score = (q: Property) =>
    (q.status === p.status ? 3 : 0) + (q.municipality === p.municipality ? 2 : 0) + (q.type === p.type ? 1 : 0);
  return all
    .filter((q) => q.slug !== p.slug)
    .map((q) => ({ q, s: score(q) }))
    .sort((a, b) => b.s - a.s || (a.q.date < b.q.date ? 1 : -1))
    .slice(0, n)
    .map((x) => x.q);
}
