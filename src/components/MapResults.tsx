"use client";

import { useEffect, useRef, useState } from "react";
import { EmptyListings } from "@/components/EmptyListings";
import { ListingCard, formatPrice, type Property } from "@/components/ListingCard";

/* eslint-disable @typescript-eslint/no-explicit-any */
const MAPS_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
let mapsPromise: Promise<any> | null = null;
function loadMaps(): Promise<any> {
  const w = window as any;
  if (w.google?.maps) return Promise.resolve(w.google.maps);
  mapsPromise ??= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(MAPS_KEY ?? "")}&v=weekly&loading=async&callback=__gigantMapsReady`;
    s.async = true;
    w.__gigantMapsReady = () => resolve(w.google.maps);
    s.onerror = () => { mapsPromise = null; reject(new Error("maps")); };
    document.head.appendChild(s);
  });
  return mapsPromise;
}

export function MapResults({ items, total, error, onShowList }: { items: Property[]; total: number; error: string; onShowList: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [mapError, setMapError] = useState(false);
  const located = items.filter((i) => i.latitude != null && i.longitude != null);

  useEffect(() => {
    if (!MAPS_KEY || !located.length || !ref.current) return;
    let cancelled = false;
    loadMaps().then((maps) => {
      if (cancelled || !ref.current) return;
      const map = new maps.Map(ref.current, { center: { lat: 43.8563, lng: 18.4131 }, zoom: 12, mapTypeControl: false, streetViewControl: false });
      const bounds = new maps.LatLngBounds();
      const info = new maps.InfoWindow();
      located.forEach((item) => {
        const position = { lat: item.latitude as number, lng: item.longitude as number };
        const marker = new maps.Marker({ map, position, title: item.title });
        marker.addListener("click", () => {
          const box = document.createElement("a");
          box.href = `/nekretnine/${encodeURIComponent(item.slug)}`;
          box.style.cssText = "display:block;color:#17211d;text-decoration:none;font:14px system-ui";
          const strong = document.createElement("strong"); strong.textContent = item.title;
          const price = document.createElement("div"); price.textContent = formatPrice(item.price);
          box.append(strong, price);
          info.setContent(box); info.open(map, marker);
        });
        bounds.extend(position);
      });
      if (located.length > 1) map.fitBounds(bounds, 56); else { map.setCenter(bounds.getCenter()); map.setZoom(15); }
    }).catch(() => { if (!cancelled) setMapError(true); });
    return () => { cancelled = true; };
  }, [located]);

  const missing = items.length - located.length;
  const status = error ? "Baza nije povezana"
    : total === 0 ? "Nema oglasa za prikaz"
    : !MAPS_KEY ? "Mapa nije konfigurisana"
    : mapError ? "Mapa trenutno nije dostupna"
    : !located.length ? "Za ove oglase nema provjerenih koordinata" : null;

  return <div className="map-results-layout">
    {status ? <div className="map-grid-art" role="status"><span className="map-road road-a" /><span className="map-road road-b" /><span className="map-road road-c" /><span className="map-road road-d" /><div className="map-status"><span>⌂</span><b>{status}</b></div><span className="map-attribution">SARAJEVO · LOKACIJE OGLASA</span></div>
      : <div className="map-canvas" ref={ref} role="region" aria-label="Mapa oglasa" />}
    <aside className="map-results-panel">{items.length ? <><div className="map-panel-heading"><span className="eyebrow"><i /> LISTA REZULTATA</span><h3>{total} {total === 1 ? "nekretnina" : "nekretnina"}</h3>
      <p>{located.length ? `${located.length} od ${items.length} oglasa ima provjerenu lokaciju na mapi.${missing ? " Ostali su samo u listi." : ""}` : "Lista ostaje potpuna; oznake se prikazuju samo uz provjerene koordinate."}</p></div>
      <div className="map-list-cards">{items.map((item, index) => <ListingCard key={item.id} item={item} index={index} />)}</div><button className="text-link map-list-button" type="button" onClick={onShowList}>Otvori listu oglasa <span>↗</span></button></>
      : error ? <EmptyListings compact /> : <div className="map-no-results"><span className="eyebrow">PRIKAZ LOKACIJA</span><h3>Mapa vaših rezultata</h3><p>Trenutno nema oglasa u odabranim kriterijima.</p><button className="text-link" type="button" onClick={onShowList}>Prikaži listu oglasa <span>↗</span></button></div>}</aside></div>;
}
