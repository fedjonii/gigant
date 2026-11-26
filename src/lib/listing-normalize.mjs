// Zajedničko normalizovanje oglasa za lokalni pregled, import skriptu i upite.
// Čisti JS (.mjs) da ga mogu koristiti i Next.js i `node scripts/sync-wordpress.mjs`.

export const fold = (value = "") =>
  String(value).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/gi, "d").toLowerCase().trim();

// Poznate varijante pisanja → kanonski naziv. Ključevi su fold()-ovani.
const LOCATION_ALIASES = {
  ilidza: "Ilidža", iliza: "Ilidža", ilidze: "Ilidža",
  "novi grad": "Novi Grad", "novo sarajevo": "Novo Sarajevo", "stari grad": "Stari Grad",
  centar: "Centar", hadzici: "Hadžići", vogosca: "Vogošća", trnovo: "Trnovo",
};
export const CANONICAL_LOCATIONS = ["Centar", "Hadžići", "Ilidža", "Novi Grad", "Novo Sarajevo", "Stari Grad", "Vogošća"];

/** Kanonska općina iz bilo kojeg teksta (term, adresa, naslov) ili null. */
export function canonicalMunicipality(...texts) {
  for (const text of texts) {
    const f = ` ${fold(text).replace(/[^a-z0-9]+/g, " ")} `;
    for (const [alias, name] of Object.entries(LOCATION_ALIASES)) if (f.includes(` ${alias} `)) return name;
  }
  return null;
}

/** Svi zapisi koji odgovaraju kanonskoj lokaciji (za ILIKE upite u bazi). */
export const locationAliases = (name) => {
  const key = fold(name);
  const canonical = LOCATION_ALIASES[key] ?? name;
  const forms = new Set([canonical]);
  for (const [alias, value] of Object.entries(LOCATION_ALIASES)) if (value === canonical) forms.add(alias);
  return [...forms];
};

export function locationMatches(listing, wanted) {
  if (!wanted) return true;
  const target = canonicalMunicipality(wanted) ?? wanted;
  const key = fold(target);
  return fold(listing.location_area ?? "") === key || canonicalMunicipality(listing.location, listing.title) === target || fold(listing.location ?? "").includes(key);
}

const TYPE_RULES = [
  ["Poslovni prostor", /\b(poslovn\w*|kancelarij\w*|lokal\w*|ured\w*)\b/],
  ["Zemlja", /\b(zemljist\w*|parcel\w*|plac)\b/],
  ["Kuća", /\b(kuca|kuce|kucu|vila|vile)\b/],
  ["Apartman", /\b(apartman\w*)\b/],
  ["Stan", /\b(stan|stana|stanu|dvosoban|trosoban|cetverosoban|garsonjer\w*|dvoiposoban|jednosoban)\b/],
];

/** Tip nekretnine: izvorni term ima prednost; inače samo iz naslova/slug-a gdje je jasan. */
export function normalizePropertyType(sourceType, title = "", slug = "") {
  if (sourceType) {
    const f = fold(sourceType);
    if (f.includes("kuc")) return "Kuća";
    if (f.includes("poslov")) return "Poslovni prostor";
    if (f.includes("zemlj")) return "Zemlja";
    if (f.includes("apart")) return "Apartman";
    return sourceType;
  }
  const hay = fold(`${title} ${String(slug).replace(/-/g, " ")}`);
  const hits = TYPE_RULES.filter(([, re]) => re.test(hay)).map(([name]) => name);
  // Dvosmislenost (npr. "kuća ... poslovni prostor") ostaje neodređena.
  return hits.length === 1 ? hits[0] : hits.includes("Poslovni prostor") && hits.length === 2 && hits.includes("Stan") ? "Poslovni prostor" : null;
}

/** Status ponude: izvorni term, inače samo eksplicitne riječi u naslovu/slug-u. */
export function normalizeListingStatus(sourceStatus, title = "", slug = "") {
  if (sourceStatus) {
    const f = fold(sourceStatus);
    if (f.includes("najam") || f.includes("iznajm")) return "Iznajmljivanje";
    if (f.includes("prodaj")) return "Prodaja";
    return sourceStatus;
  }
  const hay = fold(`${title} ${String(slug).replace(/-/g, " ")}`);
  const rent = /\b(iznajmljivanje|iznajmljuje|izdaje|izdavanje|najam)\b/.test(hay);
  const sale = /\b(prodaja|prodaje|prodajem)\b/.test(hay);
  return rent && !sale ? "Iznajmljivanje" : sale && !rent ? "Prodaja" : null;
}

// Sarajevo i okolina (Trebević, Bjelašnica, Hadžići). WordPress izvor često ima
// zadanu vrijednost (-6.23, -35.05) u oceanu, koja se mora odbaciti.
const BOUNDS = { minLat: 43.6, maxLat: 44.0, minLng: 18.0, maxLng: 18.7 };
export function validCoordinates(lat, lng) {
  const la = Number(lat), lo = Number(lng);
  if (!Number.isFinite(la) || !Number.isFinite(lo) || lat === "" || lng === "") return null;
  if (la < BOUNDS.minLat || la > BOUNDS.maxLat || lo < BOUNDS.minLng || lo > BOUNDS.maxLng) return null;
  return { latitude: la, longitude: lo };
}

/** Jedinstveno mapiranje WordPress posta u red `properties`. */
export function mapWordPressPost(post, plainText, terms) {
  const meta = post.meta_box ?? {};
  const gallery = (post.featured_gallery_data ?? []).map((i) => i.full_src ?? i.src).filter((u) => typeof u === "string" && /\.(jpe?g|png|webp)$/i.test(u));
  const title = plainText(post.title?.rendered);
  const rawLocation = meta.address_property?.trim() || terms(post, "property_location");
  const location = (rawLocation && LOCATION_ALIASES[fold(rawLocation)]) || rawLocation;
  const coords = validCoordinates(meta.map?.latitude, meta.map?.longitude);
  return {
    id: post.id, slug: post.slug, title, excerpt: plainText(post.excerpt?.rendered), description: plainText(post.content?.rendered),
    source_url: post.link,
    image_url: post.featured_image_data?.original_src ?? post.featured_image_data?.src ?? gallery[0] ?? null,
    gallery_urls: gallery,
    listing_status: normalizeListingStatus(terms(post, "property_status"), title, post.slug),
    property_type: normalizePropertyType(terms(post, "property_type"), title, post.slug),
    category: terms(post, "property_category"),
    location,
    location_area: canonicalMunicipality(terms(post, "property_location"), location, title),
    price: Number(meta.mb_property_price) || null, area_m2: Number(meta.mb_property_area) || null,
    rooms: Number(meta.mb_property_rooms) || null, bedrooms: Number(meta.mb_property_bedrooms) || null,
    bathrooms: Number(meta.mb_property_baths) || null, floor: meta.mb_property_floor || null,
    latitude: coords?.latitude ?? null, longitude: coords?.longitude ?? null,
    source_created_at: post.date_gmt ? `${post.date_gmt}Z` : null, source_updated_at: post.modified_gmt ? `${post.modified_gmt}Z` : null,
  };
}
