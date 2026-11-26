import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { Reveal } from "@/components/Reveal";

const locations: Record<string, { name: string; summary: string; image: string }> = {
  centar: { name: "Centar", summary: "Pregledajte Gigantove oglase u općini Centar i suzite izbor prema vrsti nekretnine, cijeni i površini.", image: "/images/gigant-hero-apartment.jpg" },
  hadzici: { name: "Hadžići", summary: "Istražite Gigantovu ponudu u Hadžićima i odaberite filtere za svoj naredni korak.", image: "/images/gigant-featured-home.jpeg" },
  ilidza: { name: "Ilidža", summary: "Pregledajte Gigantove oglase na Ilidži i suzite izbor kroz filtere kataloga.", image: "/images/gigant-hero-apartment.jpg" },
  "novi-grad": { name: "Novi Grad", summary: "Istražite Gigantovu ponudu u Novom Gradu i uporedite oglase prema svojim kriterijima.", image: "/images/gigant-featured-home.jpeg" },
  "novo-sarajevo": { name: "Novo Sarajevo", summary: "Pregledajte oglase u Novom Sarajevu i pronađite prostor koji prati vaše planove.", image: "/images/gigant-hero-apartment.jpg" },
  "stari-grad": { name: "Stari Grad", summary: "Istražite Gigantove oglase u Starom Gradu i upotrijebite filtere za precizniji izbor.", image: "/images/gigant-featured-home.jpeg" },
  vogosca: { name: "Vogošća", summary: "Pregledajte dostupne oglase u Vogošći i kontaktirajte Gigant za dodatne informacije.", image: "/images/gigant-hero-apartment.jpg" },
};

export function generateStaticParams() {
  return Object.keys(locations).map((slug) => ({ slug }));
}

export default async function NeighborhoodDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const location = locations[decodeURIComponent(slug).toLowerCase()];
  if (!location) notFound();
  return <><SiteHeader /><main className="neighborhood-detail" id="top"><div className="editorial-crumb"><Link href="/">Početna</Link><span>/</span><Link href="/naselja">Naselja</Link><span>/</span>{location.name}</div><section className="neighborhood-detail-hero"><div className="neighborhood-detail-photo" style={{ backgroundImage: `url("${location.image}")` }} /><div className="neighborhood-detail-copy"><span className="eyebrow"><i /> LOKACIJA · SARAJEVO I OKOLINA</span><h1>{location.name}</h1><p>{location.summary}</p><Link className="button-primary" href={`/nekretnine?location=${encodeURIComponent(location.name)}`}>Pogledajte oglase <span>↗</span></Link></div></section><section className="neighborhood-detail-info"><Reveal><span className="eyebrow">VAŠA POTRAGA</span><h2>Prvo odaberite<br /><em>šta vam je važno.</em></h2></Reveal><Reveal><p>Katalog možete filtrirati prema cijeni, površini, vrsti nekretnine i broju soba. Oglasi se prikazuju kada Supabase baza bude povezana.</p><Link className="text-link" href={`/nekretnine?location=${encodeURIComponent(location.name)}`}>Otvori filtriranu ponudu <span>↗</span></Link></Reveal></section></main><SiteFooter /></>;
}
