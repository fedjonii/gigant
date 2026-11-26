"use client";

import { CONTACT, inquiryLinks } from "@/lib/contact";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { EmptyListings } from "@/components/EmptyListings";
import { formatPrice, type Property } from "@/components/ListingCard";
import { SiteFooter, SiteHeader } from "@/components/SiteHeader";

const cleanText = (text = "") => text.replace(/\s*\[(?:&hellip;|…)\]\s*$/, "…").replace(/&hellip;/g, "…").replace(/&amp;/g, "&").replace(/&#8217;/g, "’").replace(/&#8211;/g, "–").replace(/&nbsp;/g, " ").trim();

type PropertyDetail = Property & { description?: string; excerpt?: string; gallery_urls?: string[]; floor?: string | null };

export default function PropertyDetailClient({ slug }: { slug: string }) {
  const [item, setItem] = useState<PropertyDetail | null>(null);
  const [error, setError] = useState("");
  const [photoIndex, setPhotoIndex] = useState(0);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const photos = item ? [...new Set([item.image_url, ...(item.gallery_urls ?? [])].filter((url): url is string => Boolean(url)))] : [];
  const photo = photos[photoIndex] ?? "";
  const closeRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const touchX = useRef<number | null>(null);
  const step = (delta: number) => setPhotoIndex((index) => (index + delta + photos.length) % photos.length);
  const openGallery = (index?: number) => { if (!photos.length) return; openerRef.current = document.activeElement as HTMLElement | null; if (index !== undefined) setPhotoIndex(index); setGalleryOpen(true); };
  const closeGallery = () => { setGalleryOpen(false); window.setTimeout(() => openerRef.current?.focus(), 0); };

  useEffect(() => {
    let active = true;
    fetch(`/api/properties/${encodeURIComponent(slug)}`, { cache: "no-store" }).then(async (response) => {
      const data = await response.json() as { item?: PropertyDetail; error?: string };
      if (!active) return;
      setItem(data.item ?? null); setError(data.error ?? "");
      if (data.item) setPhotoIndex(0);
    }).catch(() => { if (active) setError("Detalji trenutno nisu dostupni."); });
    return () => { active = false; };
  }, [slug]);

  useEffect(() => {
    if (!galleryOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeGallery();
      if (event.key === "ArrowRight") setPhotoIndex((index) => (index + 1) % photos.length);
      if (event.key === "ArrowLeft") setPhotoIndex((index) => (index - 1 + photos.length) % photos.length);
    };
    window.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => { window.removeEventListener("keydown", onKeyDown); document.body.style.overflow = ""; };
  }, [galleryOpen, photos.length]);

  const links = inquiryLinks(item?.title ?? "Nekretnina", item ? `${typeof window === "undefined" ? "" : window.location.origin}/nekretnine/${item.slug}` : undefined);
  return <><SiteHeader /><main className="detail-page" id="top"><div className="detail-crumb"><Link href="/nekretnine">Ponuda</Link><span>/</span>{item?.title ?? "Detalj oglasa"}</div>{error || !item ? <div className="detail-empty"><span className="eyebrow">DETALJ NEKRETNINE</span><h1>{error || "Oglas nije dostupan."}</h1><p>{error.includes("konfigurisan") ? "Oglasi će se prikazati nakon povezivanja baze i sinhronizacije Gigantovog izvora." : "Vratite se na ponudu i pregledajte dostupne oglase."}</p><EmptyListings compact /></div> : <><div className="detail-title-row"><div><span className="eyebrow"><i /> {item.listing_status || "GIGANT NEKRETNINE"}</span><h1>{item.title}</h1><p>{item.location || "Bosna i Hercegovina"}</p></div><a className="button-primary" href={links.email}>Kontaktirajte Gigant <span>↗</span></a></div><div className="detail-gallery"><button type="button" className="detail-main-photo" aria-label="Otvori galeriju fotografija" style={photo ? { backgroundImage: `url("${photo}")` } : undefined} onClick={() => openGallery()}>{!photo && <span className="photo-placeholder">G</span>}{photos.length > 1 && <span className="gallery-count">{photoIndex + 1} / {photos.length} fotografija</span>}</button><div className="detail-side-photos">{photos.filter((_, index) => index !== photoIndex).slice(0, 2).map((url, index) => <button key={url} type="button" aria-label={`Prikaži fotografiju ${index + 2}`} style={{ backgroundImage: `url("${url}")` }} onClick={() => openGallery(photos.indexOf(url))} />)}</div></div>{photos.length > 1 && <div className="gallery-thumbnails" aria-label="Fotografije nekretnine">{photos.map((url, index) => <button key={url} type="button" aria-label={`Fotografija ${index + 1}`} aria-current={index === photoIndex} className={index === photoIndex ? "selected" : ""} style={{ backgroundImage: `url("${url}")` }} onClick={() => setPhotoIndex(index)} />)}</div>}<div className="detail-facts"><strong>{formatPrice(item.price)}</strong>{[[item.area_m2 ? `${item.area_m2} m²` : "—", "POVRŠINA"], [item.rooms ? `${item.rooms} soba` : "—", "SOBE"], [item.bedrooms ? `${item.bedrooms}` : "—", "SPAVAĆE SOBE"], [item.bathrooms ? `${item.bathrooms}` : "—", "KUPATILA"]].map(([value, label]) => <div key={label}><span>{label}</span><b>{value}</b></div>)}</div><div className="detail-description"><div><span className="eyebrow">DETALJI</span><h2>O ovoj<br /><em>nekretnini.</em></h2></div><div><p>{cleanText(item.description || item.excerpt) || "Za više informacija o nekretnini kontaktirajte Gigant."}</p><a className="text-link" href={item.source_url} target="_blank" rel="noreferrer">Pogledajte izvorni oglas <span>↗</span></a></div></div><section className="detail-contact"><span className="eyebrow">NAPRAVITE SLJEDEĆI KORAK</span><h2>Zanima vas ova nekretnina?</h2><p>Navedite naziv oglasa i Gigantov tim će vas usmjeriti pravoj osobi. Pozovite {CONTACT.phoneDisplay} ili pošaljite poruku.</p><div className="contact-actions"><a className="button-primary button-light" href={links.tel}>Pozovi <span>↗</span></a><a className="button-primary button-light" href={links.whatsapp} target="_blank" rel="noreferrer">WhatsApp <span>↗</span></a><a className="button-primary button-light" href={links.viber}>Viber <span>↗</span></a><a className="button-primary button-light" href={links.email}>Email <span>↗</span></a></div></section>{galleryOpen && <div className="gallery-lightbox" role="dialog" aria-modal="true" aria-label="Galerija fotografija" onClick={(event) => { if (event.target === event.currentTarget) closeGallery(); }} onTouchStart={(event) => { touchX.current = event.touches[0].clientX; }} onTouchEnd={(event) => { if (touchX.current === null) return; const delta = event.changedTouches[0].clientX - touchX.current; touchX.current = null; if (Math.abs(delta) > 50) step(delta < 0 ? 1 : -1); }}><button ref={closeRef} className="gallery-close" type="button" aria-label="Zatvori galeriju" onClick={closeGallery}>×</button><button className="gallery-arrow previous" type="button" aria-label="Prethodna fotografija" onClick={() => step(-1)}>‹</button><div className="lightbox-photo" key={photo} style={{ backgroundImage: `url("${photo}")` }} /><button className="gallery-arrow next" type="button" aria-label="Sljedeća fotografija" onClick={() => step(1)}>›</button><span className="lightbox-counter">{photoIndex + 1} / {photos.length}</span><div className="lightbox-strip" aria-label="Fotografije">{photos.map((url, index) => <button key={url} type="button" aria-label={`Fotografija ${index + 1}`} aria-current={index === photoIndex} className={index === photoIndex ? "selected" : ""} style={{ backgroundImage: `url("${url}")` }} onClick={() => setPhotoIndex(index)} />)}</div></div>}</>}</main><SiteFooter /></>;
}
