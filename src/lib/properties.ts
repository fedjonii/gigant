import { getSupabasePublic } from "@/lib/supabase";
import { loadLocalPreviewRows, localPreviewEnabled } from "@/lib/local-preview";

export async function getPropertyBySlug(slug: string): Promise<Record<string, unknown> | null> {
  try {
    const supabase = getSupabasePublic();
    if (!supabase) return localPreviewEnabled() ? (await loadLocalPreviewRows()).find((r) => r.slug === slug) ?? null : null;
    const { data } = await supabase.from("properties").select("*").eq("slug", slug).maybeSingle();
    return data;
  } catch { return null; }
}
