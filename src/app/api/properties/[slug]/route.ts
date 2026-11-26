import { NextResponse } from "next/server";
import { getSupabasePublic } from "@/lib/supabase";
import { loadLocalPreviewRows, localPreviewEnabled } from "@/lib/local-preview";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const supabase = getSupabasePublic();
  if (!supabase && localPreviewEnabled()) {
    const { slug } = await params;
    try { const item = (await loadLocalPreviewRows()).find((row) => row.slug === slug); return item ? NextResponse.json({ item }) : NextResponse.json({ error: "Oglas nije pronađen." }, { status: 404 }); } catch { return NextResponse.json({ error: "Detalji oglasa trenutno nisu dostupni." }, { status: 502 }); }
  }
  if (!supabase) return NextResponse.json({ error: "Supabase nije konfigurisan." }, { status: 503 });
  const { slug } = await params;
  const { data, error } = await supabase.from("properties").select("*").eq("slug", slug).maybeSingle();
  if (error) return NextResponse.json({ error: "Detalji oglasa trenutno nisu dostupni." }, { status: 500 });
  if (!data) return NextResponse.json({ error: "Oglas nije pronađen." }, { status: 404 });
  return NextResponse.json({ item: data });
}
