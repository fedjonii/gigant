import { NextRequest, NextResponse } from "next/server";
import { getSupabasePublic } from "@/lib/supabase";
import { locationAliases } from "@/lib/listing-normalize.mjs";
import { localPreviewEnabled, searchLocalPreview } from "@/lib/local-preview";

export async function GET(request: NextRequest) {
  const supabase = getSupabasePublic();
  if (!supabase && localPreviewEnabled()) {
    try { return NextResponse.json(await searchLocalPreview(request.nextUrl.searchParams)); } catch { return NextResponse.json({ error: "Lokalni pregled oglasa trenutno nije dostupan.", items: [] }, { status: 502 }); }
  }
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase nije konfigurisan.", items: [] },
      { status: 503 },
    );
  }

  const params = request.nextUrl.searchParams;
  const query = params.get("q")?.trim().slice(0, 200);
  const location = params.get("location")?.trim();
  const type = params.get("type")?.trim();
  const status = params.get("status")?.trim();
  const category = params.get("category")?.trim();
  const sort = params.get("sort")?.trim() || "recent";
  const minPrice = Number(params.get("minPrice"));
  const maxPrice = Number(params.get("maxPrice"));
  const minArea = Number(params.get("minArea"));
  const maxArea = Number(params.get("maxArea"));
  const bedrooms = Number(params.get("bedrooms"));
  const page = Math.min(10_000, Math.max(1, Number(params.get("page")) || 1));
  const perPage = Math.min(48, Math.max(1, Number(params.get("perPage")) || 12));

  let requestQuery = supabase
    .from("properties")
    .select("*", { count: "exact" });

  if (query) {
    requestQuery = requestQuery.textSearch("search_document", query, {
      config: "simple",
      type: "websearch",
    });
  }
  if (location) {
    const forms = locationAliases(location).map((f) => f.replace(/[,()*%]/g, ""));
    requestQuery = requestQuery.or(forms.flatMap((f) => [`location_area.ilike.${f}`, `location.ilike.*${f}*`]).join(","));
  }
  if (type) requestQuery = requestQuery.eq("property_type", type);
  if (status) requestQuery = requestQuery.eq("listing_status", status);
  if (category) requestQuery = requestQuery.eq("category", category);
  if (Number.isFinite(minPrice) && params.has("minPrice")) requestQuery = requestQuery.gte("price", minPrice);
  if (Number.isFinite(maxPrice) && params.has("maxPrice")) requestQuery = requestQuery.lte("price", maxPrice);
  if (Number.isFinite(minArea) && params.has("minArea")) requestQuery = requestQuery.gte("area_m2", minArea);
  if (Number.isFinite(maxArea) && params.has("maxArea")) requestQuery = requestQuery.lte("area_m2", maxArea);
  if (Number.isFinite(bedrooms) && params.has("bedrooms")) requestQuery = requestQuery.gte("bedrooms", bedrooms);
  if (params.has("bathrooms")) {
    const bathrooms = Number(params.get("bathrooms"));
    if (Number.isFinite(bathrooms)) requestQuery = requestQuery.gte("bathrooms", bathrooms);
  }

  const sortOptions: Record<string, { column: string; ascending: boolean }> = {
    recent: { column: "source_updated_at", ascending: false },
    oldest: { column: "source_created_at", ascending: true },
    price_asc: { column: "price", ascending: true },
    price_desc: { column: "price", ascending: false },
    area_desc: { column: "area_m2", ascending: false },
  };
  const ordering = sortOptions[sort] ?? sortOptions.recent;
  requestQuery = requestQuery.order(ordering.column, { ascending: ordering.ascending, nullsFirst: false })
    .range((page - 1) * perPage, page * perPage - 1);

  const { data, error, count } = await requestQuery;
  if (error) return NextResponse.json({ error: "Pretraga trenutno nije dostupna." }, { status: 500 });
  return NextResponse.json({ items: data, total: count ?? 0, page, perPage });
}
