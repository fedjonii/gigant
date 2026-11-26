"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { EmptyListings } from "@/components/EmptyListings";
import { ListingCard, type Property } from "@/components/ListingCard";
import { Reveal } from "@/components/Reveal";
import { SiteFooter, SiteHeader } from "@/components/SiteHeader";

type SearchResult = { items?: Property[]; total?: number; error?: string };

export default function Home() {
  const [items, setItems] = useState<Property[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    fetch("/api/properties?perPage=3", { cache: "no-store" }).then((response) => response.json()).then((data: SearchResult) => {
      if (!active) return;
      setItems(data.items ?? []);
      setError(data.error ?? "");
    }).catch(() => { if (active) setError("Pretraga trenutno nije dostupna."); });
    return () => { active = false; };
  }, []);

  return <><SiteHeader /><main id="top">
    <section className="gh" aria-labelledby="gh-title">
      <div className="gh-photo" role="img" aria-label="Svijetao dnevni boravak sa trpezarijom i velikim prozorima, iz Gigantovog oglasa u Sarajevu" />
      <div className="gh-copy">
        <span className="gh-kicker">Gigant nekretnine · Sarajevo</span>
        <h1 id="gh-title">Prostor za život u <em>Sarajevu.</em></h1>
        <p>Stanovi, kuće i poslovni prostori na jednom mjestu. Gigant vas vodi od prvog razgledanja do potpisa ugovora.</p>
        <div className="gh-actions"><Link className="gh-cta" href="/nekretnine">Pogledaj ponudu <span aria-hidden="true">→</span></Link><Link className="gh-ghost" href="/kontakt">Razgovarajmo</Link></div>
      </div>
      <a className="gh-scroll" href="#pretraga" aria-label="Skrolajte do brze pretrage"><span aria-hidden="true">↓</span></a>
    </section>

    <section className="gh-quick" id="pretraga" aria-label="Brza pretraga nekretnina">
      <form className="gh-search" action="/nekretnine" role="search">
        <label className="gh-field gh-field-wide"><span>Lokacija ili ključna riječ</span><input name="q" placeholder="Otoka, Ilidža, apartman…" /></label>
        <label className="gh-field"><span>Vrsta</span><select name="type" defaultValue=""><option value="">Sve vrste</option><option value="Apartman">Apartman</option><option value="Kuća">Kuća</option><option value="Poslovni prostor">Poslovni prostor</option><option value="Zemlja">Zemlja</option></select></label>
        <label className="gh-field"><span>Ponuda</span><select name="status" defaultValue=""><option value="">Sve ponude</option><option value="Prodaja">Prodaja</option><option value="Iznajmljivanje">Iznajmljivanje</option></select></label>
        <button type="submit">Pretraži</button>
      </form>
    </section>

    <section className="featured-section"><Reveal className="section-heading"><div><span className="eyebrow"><i /> ODABRANO ZA VAS</span><h2>Prostor koji<br /><em>može biti vaš.</em></h2></div><p>Pregledajte aktuelne nekretnine i pronađite onu koja najbolje odgovara vašim planovima.</p><Link className="text-link" href="/nekretnine">Svi oglasi <span>↗</span></Link></Reveal>
      {error ? <Reveal><EmptyListings compact /></Reveal> : items.length ? <div className="property-grid">{items.map((item, i) => <Reveal key={item.id} delay={i * 90}><ListingCard item={item} index={i} /></Reveal>)}</div> : <Reveal><EmptyListings compact /></Reveal>}
    </section>

    <section className="home-story"><Reveal className="story-image"><span className="story-image-tag">VAŠ PARTNER NA PUTU DO DOMA</span><span className="story-image-caption">SARAJEVO · BOSNA I HERCEGOVINA</span></Reveal><Reveal className="story-copy"><span className="eyebrow"><i /> LOKALNO POZNAVANJE. LIČNA PODRŠKA.</span><h2>Dobro mjesto<br />mijenja <em>sve.</em></h2><p>Dom nije samo adresa. To je osjećaj sigurnosti, prostor za rast i mjesto kojem se uvijek vraćate. Tu smo da vam pomognemo pronaći baš takvo mjesto.</p><Link className="text-link" href="/o-nama">Više o Gigantu <span>↗</span></Link></Reveal></section>

    <section className="services-section"><Reveal className="services-intro"><span className="eyebrow"><i /> KAKO VAM MOŽEMO POMOĆI</span><h2>Jasan put<br />do pravog <em>prostora.</em></h2><Link className="text-link" href="/usluge">Otkrijte usluge <span>↗</span></Link></Reveal><div className="service-list">{[{n:"01",t:"Kupovina nekretnine",d:"Pronađite dom ili investiciju koja prati vaše ciljeve."},{n:"02",t:"Prodaja i procjena",d:"Predstavite svoju nekretninu pravim kupcima."},{n:"03",t:"Najam i savjetovanje",d:"Podrška pri izboru i sigurnom dogovoru."}].map((s,i)=><Reveal key={s.n} delay={i*90} className="service-row"><span>{s.n}</span><div><h3>{s.t}</h3><p>{s.d}</p></div><Link href="/usluge" aria-label={`Saznajte više: ${s.t}`}>↗</Link></Reveal>)}</div></section>

    <section className="home-cta"><Reveal><span className="eyebrow"><i /> VAŠA SLJEDEĆA PRIČA POČINJE OVDJE</span><h2>Razgovarajmo<br /><em>o vašim planovima.</em></h2><Link className="button-primary button-light" href="/kontakt">Javite nam se <span>↗</span></Link></Reveal><span className="cta-orbit orbit-one" /><span className="cta-orbit orbit-two" /></section>
  </main><SiteFooter /></>;
}
