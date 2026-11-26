import { mapWordPressPost } from "../src/lib/listing-normalize.mjs";
const endpoint = process.env.GIGANT_WORDPRESS_API || "https://gigant.ba/wp-json/wp/v2/property";
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceKey) {
  throw new Error("Postavite NEXT_PUBLIC_SUPABASE_URL i SUPABASE_SERVICE_ROLE_KEY prije sinhronizacije.");
}

function plainText(html = "") {
  return html.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&#8217;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
}

function termNames(property, taxonomy) {
  return (property._embedded?.["wp:term"] ?? [])
    .flat()
    .filter((term) => term.taxonomy === taxonomy)
    .map((term) => term.name)
    .join(", ") || null;
}

let page = 1;
let totalPages = 1;
let synced = 0;

do {
  const response = await fetch(`${endpoint}?per_page=100&page=${page}&_embed`);
  if (!response.ok) throw new Error(`WordPress API vratio je HTTP ${response.status} na stranici ${page}.`);
  totalPages = Number(response.headers.get("x-wp-totalpages")) || 1;
  const posts = await response.json();
  const rows = posts.map((post) => ({ ...mapWordPressPost(post, plainText, termNames), synced_at: new Date().toISOString() }));

  if (rows.length) {
    const upsert = await fetch(`${supabaseUrl}/rest/v1/properties?on_conflict=id`, {
      method: "POST",
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates,return=minimal",
      },
      body: JSON.stringify(rows),
    });
    if (!upsert.ok) throw new Error(`Supabase upsert nije uspio (HTTP ${upsert.status}): ${await upsert.text()}`);
    synced += rows.length;
  }
  console.log(`Učitana stranica ${page}/${totalPages}`);
  page += 1;
} while (page <= totalPages);

console.log(`Sinhronizovano ${synced} oglasa.`);
