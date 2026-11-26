"use client";

import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { EmptyListings } from "@/components/EmptyListings";
import { ListingCard, type Property } from "@/components/ListingCard";
import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { canonicalMunicipality } from "@/lib/listing-normalize.mjs";
import { MapResults } from "@/components/MapResults";

type Result = { items?: Property[]; total?: number; error?: string };

export default function CatalogPage() {
  const [items, setItems] = useState<Property[]>([]);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState("");
  const [view, setView] = useState<"grid" | "map">("grid");
  const [loading, setLoading] = useState(true);
  const EMPTY = { q: "", location: "", status: "", type: "", category: "", minPrice: "", maxPrice: "", minArea: "", maxArea: "", bedrooms: "", bathrooms: "", sort: "recent" };
  const [form, setForm] = useState(EMPTY);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    // Sinhronizacija s URL-om nakon hidracije (izvor je window.location, vanjski sistem).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (params.get("view") === "map") setView("map");
    const fromUrl = Object.fromEntries(Object.keys(EMPTY).map((k) => [k, params.get(k) ?? (k === "sort" ? "recent" : "")])) as typeof EMPTY;
    const area = canonicalMunicipality(fromUrl.location);
    if (area) fromUrl.location = area;
    setForm(fromUrl);
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const load = useCallback(async (values: typeof form) => {
    setLoading(true);
    const query = new URLSearchParams({ perPage: "48", sort: values.sort });
    Object.entries(values).forEach(([key, value]) => { if (key === "bedrooms" && value) query.set("bedrooms", value); else if (value.trim()) query.set(key, value.trim()); });
    try {
      const response = await fetch(`/api/properties?${query.toString()}`, { cache: "no-store" });
      const data = await response.json() as Result;
      setItems(data.items ?? []); setTotal(data.total ?? 0); setError(data.error ?? "");
    } catch { setItems([]); setTotal(0); setError("Pretraga trenutno nije dostupna. Pokušajte ponovo."); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    if (!ready) return;
    const timer = window.setTimeout(() => { void load(form); }, 280);
    return () => window.clearTimeout(timer);
  }, [load, form, ready]);

  useEffect(() => {
    if (!ready) return;
    const params = new URLSearchParams();
    Object.entries(form).forEach(([key, value]) => { if (value.trim() && !(key === "sort" && value === "recent")) params.set(key, value.trim()); });
    if (view === "map") params.set("view", "map");
    const query = params.toString();
    window.history.replaceState(null, "", query ? `${window.location.pathname}?${query}` : window.location.pathname);
  }, [form, view, ready]);

  const filtersRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    const closeOthers = (event: Event) => { filtersRef.current?.querySelectorAll<HTMLDetailsElement>("details[open]").forEach((node) => { if (!node.contains(event.target as Node)) node.open = false; }); };
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") filtersRef.current?.querySelectorAll<HTMLDetailsElement>("details[open]").forEach((node) => { node.open = false; }); };
    document.addEventListener("pointerdown", closeOthers);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("pointerdown", closeOthers); document.removeEventListener("keydown", onKey); };
  }, []);

  const chips = useMemo(() => {
    const labels: Record<string, string> = { q: "Pretraga", location: "Lokacija", status: "Ponuda", type: "Prostor", category: "Kategorija", minPrice: "Cijena od", maxPrice: "Cijena do", minArea: "Površina od", maxArea: "Površina do", bedrooms: "Sobe od", bathrooms: "Kupatila od" };
    const suffix: Record<string, string> = { minPrice: " KM", maxPrice: " KM", minArea: " m²", maxArea: " m²" };
    return Object.entries(form).filter(([key, value]) => key !== "sort" && value.trim()).map(([key, value]) => ({ key: key as keyof typeof form, text: `${labels[key]}: ${value}${suffix[key] ?? ""}` }));
  }, [form]);

  function update(key: keyof typeof form, value: string) { setForm((current) => ({ ...current, [key]: value })); }
  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); void load(form); }
  function clearFilters() { const empty = { q: "", location: "", status: "", type: "", category: "", minPrice: "", maxPrice: "", minArea: "", maxArea: "", bedrooms: "", bathrooms: "", sort: "recent" }; setForm(empty); void load(empty); }

  return <><SiteHeader /><main className="catalog-page" id="top"><div className="catalog-intro"><div><span className="eyebrow"><i /> GIGANT NEKRETNINE</span><h1>Pronađite svoj<br /><em>prostor.</em></h1></div><p>Pažljivo pregledajte ponudu i pronađite nekretninu za svoj sljedeći korak.</p></div>
    <form className="catalog-filters" onSubmit={submit} ref={filtersRef}><div className="catalog-keyword"><label htmlFor="listing-search">PRETRAGA</label><input id="listing-search" value={form.q} onChange={(e) => update("q", e.target.value)} placeholder="Naselje, ulica ili ključna riječ" /></div>
      <label className="filter-select"><span>LOKACIJA</span><select value={form.location} onChange={(e) => update("location", e.target.value)}><option value="">Sve lokacije</option><option>Centar</option><option>Hadžići</option><option>Ilidža</option><option>Novi Grad</option><option>Novo Sarajevo</option><option>Stari Grad</option><option>Vogošća</option></select></label>
      <label className="filter-select"><span>PRODAJA / NAJAM</span><select value={form.status} onChange={(e) => update("status", e.target.value)}><option value="">Sve ponude</option><option value="Prodaja">Prodaja</option><option value="Iznajmljivanje">Iznajmljivanje</option></select></label>
      <label className="filter-select"><span>PROSTOR</span><select value={form.type} onChange={(e) => update("type", e.target.value)}><option value="">Sve vrste</option><option>Apartman</option><option>Kuća</option><option>Poslovni prostor</option><option>Zemlja</option></select></label>
      <label className="filter-select"><span>KATEGORIJA</span><select value={form.category} onChange={(e) => update("category", e.target.value)}><option value="">Sve kategorije</option><option>Novogradnja</option><option>Stara gradnja</option><option>U izgradnji</option></select></label>
      <details className="filter-popover"><summary>Cijena <span>⌄</span></summary><div className="filter-panel"><b>Raspon cijene</b><div className="range-inputs"><label><span>OD (KM)</span><input type="number" min="0" value={form.minPrice} onChange={(e) => update("minPrice", e.target.value)} placeholder="0" /></label><label><span>DO (KM)</span><input type="number" min="0" value={form.maxPrice} onChange={(e) => update("maxPrice", e.target.value)} placeholder="Bez limita" /></label></div></div></details>
      <details className="filter-popover"><summary>Površina <span>⌄</span></summary><div className="filter-panel"><b>Raspon površine</b><div className="range-inputs"><label><span>OD (m²)</span><input type="number" min="0" value={form.minArea} onChange={(e) => update("minArea", e.target.value)} placeholder="0" /></label><label><span>DO (m²)</span><input type="number" min="0" value={form.maxArea} onChange={(e) => update("maxArea", e.target.value)} placeholder="Bez limita" /></label></div></div></details>
      <details className="filter-popover"><summary>Sobe i kupatila <span>⌄</span></summary><div className="filter-panel"><b>Najmanji broj prostorija</b><div className="bedroom-options">{[1,2,3,4].map((n)=><button type="button" key={n} className={form.bedrooms === String(n) ? "selected" : ""} onClick={()=>update("bedrooms", form.bedrooms === String(n) ? "" : String(n))}>{n}{n===4?"+":""}</button>)}</div><b className="filter-subheading">Kupatila</b><div className="bedroom-options">{[1,2,3].map((n)=><button type="button" key={n} className={form.bathrooms === String(n) ? "selected" : ""} onClick={()=>update("bathrooms", form.bathrooms === String(n) ? "" : String(n))}>{n}{n===3?"+":""}</button>)}</div></div></details>
      <button className="filter-submit" type="submit">Primijeni <span>↗</span></button><button className="filter-reset" type="button" onClick={clearFilters}>Očisti</button>
    </form>
    {chips.length > 0 && <div className="active-filters" aria-label="Aktivni filteri">{chips.map((chip) => <button type="button" key={chip.key} onClick={() => update(chip.key, "")} aria-label={`Ukloni filter ${chip.text}`}>{chip.text} <span aria-hidden="true">×</span></button>)}<button type="button" className="active-filters-clear" onClick={clearFilters}>Očisti sve</button></div>}
    <section className="catalog-results"><div className="results-toolbar"><div><span className="eyebrow"><i /> REZULTATI PRETRAGE</span><h2 aria-live="polite">{error ? "Ponuda" : `${total} ${total === 1 ? "nekretnina" : total % 10 >= 2 && total % 10 <= 4 && (total < 12 || total > 14) ? "nekretnine" : "nekretnina"}`}</h2></div><div className="results-controls"><label className="sort-control"><span>Sortiraj</span><select value={form.sort} onChange={(e)=>update("sort",e.target.value)} aria-label="Sortiraj oglase"><option value="recent">Najnovije</option><option value="oldest">Najstarije</option><option value="price_asc">Cijena: niža prvo</option><option value="price_desc">Cijena: viša prvo</option><option value="area_desc">Najveća površina</option></select></label><div className="catalog-view-switch" role="group" aria-label="Prikaz rezultata"><button type="button" className={view === "map" ? "active" : ""} aria-pressed={view === "map"} onClick={() => setView("map")}>Mapa</button><button type="button" className={view === "grid" ? "active" : ""} aria-pressed={view === "grid"} onClick={() => setView("grid")}>Lista</button></div></div></div>
      <div className={`results-body${loading ? " is-loading" : ""}`} aria-busy={loading}>{loading && !items.length ? <div className="loading-state"><span className="loading-spinner" />Učitavanje ponude…</div> : view === "map" ? <MapResults items={items} total={total} error={error} onShowList={() => setView("grid")} /> : error || total === 0 ? <EmptyListings /> : <div className="catalog-grid">{items.map((item,i)=><ListingCard item={item} index={i} key={item.id}/>)}</div>}</div>
    </section></main><SiteFooter /></>;
}
