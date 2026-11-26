// Samo za lokalni pregled: kad Supabase nije konfigurisan i postavljeno je GIGANT_LOCAL_PREVIEW=1,
// oglasi se čitaju iz Gigantovog javnog WordPress API-ja (isto mapiranje kao scripts/sync-wordpress.mjs).
// Nikad se ne uključuje u produkciji i ne zamjenjuje Supabase.
import { fold, locationMatches, mapWordPressPost } from "./listing-normalize.mjs";
const endpoint = process.env.GIGANT_WORDPRESS_API || "https://gigant.ba/wp-json/wp/v2/property";

export const localPreviewEnabled = () => process.env.GIGANT_LOCAL_PREVIEW === "1" && process.env.NODE_ENV !== "production";

type Row = Record<string, unknown> & { slug: string; title: string };

const plainText = (html = "") => html.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&#8217;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
type WpTerm = { taxonomy: string; name: string };
type WpImage = { full_src?: string; src?: string };
type WpPost = {
  id: number; slug: string; link: string; date_gmt?: string; modified_gmt?: string;
  title?: { rendered?: string }; excerpt?: { rendered?: string }; content?: { rendered?: string };
  meta_box?: Record<string, string | undefined>;
  featured_image_data?: { original_src?: string; src?: string };
  featured_gallery_data?: WpImage[];
  _embedded?: { "wp:term"?: WpTerm[][] };
};
const terms = (post: WpPost, taxonomy: string) => (post._embedded?.["wp:term"] ?? []).flat().filter((t) => t.taxonomy === taxonomy).map((t) => t.name).join(", ") || null;

let cache: { at: number; rows: Row[] } | null = null;

export async function loadLocalPreviewRows(): Promise<Row[]> {
  if (cache && Date.now() - cache.at < 10 * 60_000) return cache.rows;
  const response = await fetch(`${endpoint}?per_page=100&_embed`, { cache: "no-store" });
  if (!response.ok) throw new Error(`WordPress API HTTP ${response.status}`);
  const posts = await response.json() as WpPost[];
  const rows = posts.map((post) => mapWordPressPost(post, plainText, terms) as Row);
  cache = { at: Date.now(), rows };
  return rows;
}

export async function searchLocalPreview(params: URLSearchParams) {
  let rows = await loadLocalPreviewRows();
  const q = fold(params.get("q") ?? "");
  const has = (k: string) => params.has(k) && params.get(k) !== "" && Number.isFinite(Number(params.get(k)));
  const text = (k: string) => params.get(k)?.trim().toLowerCase();
  rows = rows.filter((r) => {
    const hay = fold(`${r.title} ${r.location ?? ""} ${r.location_area ?? ""} ${r.description ?? ""} ${r.property_type ?? ""}`);
    if (q && !q.split(/\s+/).every((w) => hay.includes(w))) return false;
    const loc = params.get("location")?.trim(); if (loc && !locationMatches(r as { location?: string; title?: string; location_area?: string }, loc)) return false;
    for (const [param, col] of [["type", "property_type"], ["status", "listing_status"], ["category", "category"]] as const) { const v = text(param); if (v && fold(String(r[col] ?? "")) !== fold(v)) return false; }
    const n = (c: string) => Number(r[c]);
    if (has("minPrice") && !(n("price") >= Number(params.get("minPrice")))) return false;
    if (has("maxPrice") && !(n("price") <= Number(params.get("maxPrice")))) return false;
    if (has("minArea") && !(n("area_m2") >= Number(params.get("minArea")))) return false;
    if (has("maxArea") && !(n("area_m2") <= Number(params.get("maxArea")))) return false;
    if (has("bedrooms") && !(n("bedrooms") >= Number(params.get("bedrooms")))) return false;
    if (has("bathrooms") && !(n("bathrooms") >= Number(params.get("bathrooms")))) return false;
    return true;
  });
  const sort = params.get("sort") || "recent";
  const key: Record<string, [string, number]> = { recent: ["source_updated_at", -1], oldest: ["source_created_at", 1], price_asc: ["price", 1], price_desc: ["price", -1], area_desc: ["area_m2", -1] };
  const [col, dir] = key[sort] ?? key.recent;
  rows = [...rows].sort((a, b) => { const x = a[col] as string | number | null, y = b[col] as string | number | null; if (x == null) return 1; if (y == null) return -1; return (x > y ? 1 : x < y ? -1 : 0) * dir; });
  const page = Math.max(1, Number(params.get("page")) || 1), perPage = Math.min(48, Math.max(1, Number(params.get("perPage")) || 12));
  return { items: rows.slice((page - 1) * perPage, page * perPage), total: rows.length, page, perPage };
}
