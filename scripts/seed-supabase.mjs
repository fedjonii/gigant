// Imports src/data/properties.json into Supabase.
// Usage: SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... npm run seed:supabase
import { readFile } from 'node:fs/promises';

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY first.');
  process.exit(1);
}
const list = JSON.parse(await readFile(new URL('../src/data/properties.json', import.meta.url), 'utf8'));
const rows = list.map((p) => ({
  id: p.id, slug: p.slug, title: p.title, date: p.date, status: p.status, type: p.type,
  category: p.category, municipality: p.municipality, neighborhood: p.neighborhood,
  price: p.price, price_text: p.priceText, area: p.area, rooms: p.rooms, bedrooms: p.bedrooms,
  baths: p.baths, garages: p.garages, floor: p.floor, year_built: p.yearBuilt, ceiling: p.ceiling,
  amenities: p.amenities, description: p.description, lat: p.lat, lng: p.lng,
  coords_approx: p.coordsApprox, images: p.images, videos: p.videos, source: p.source, published: true,
}));
const res = await fetch(`${url.replace(/\/$/, '')}/rest/v1/properties?on_conflict=slug`, {
  method: 'POST',
  headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates' },
  body: JSON.stringify(rows),
});
if (!res.ok) {
  console.error('Supabase error', res.status, await res.text());
  process.exit(1);
}
console.log(`Imported ${rows.length} listings.`);
