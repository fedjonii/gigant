import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { Reveal } from "@/components/Reveal";

const locations = [
  { slug: "centar", name: "Centar", image: "/images/gigant-hero-apartment.jpg" },
  { slug: "hadzici", name: "Hadžići", image: "/images/gigant-featured-home.jpeg" },
  { slug: "ilidza", name: "Ilidža", image: "/images/gigant-hero-apartment.jpg" },
  { slug: "novi-grad", name: "Novi Grad", image: "/images/gigant-featured-home.jpeg" },
  { slug: "novo-sarajevo", name: "Novo Sarajevo", image: "/images/gigant-hero-apartment.jpg" },
  { slug: "stari-grad", name: "Stari Grad", image: "/images/gigant-featured-home.jpeg" },
  { slug: "vogosca", name: "Vogošća", image: "/images/gigant-hero-apartment.jpg" },
];

export default function NeighborhoodsPage() {
  return <><SiteHeader /><main className="neighborhood-page" id="top"><div className="editorial-crumb"><Link href="/">Početna</Link><span>/</span>Naselja</div><Reveal className="neighborhood-intro"><span className="eyebrow"><i /> LOKACIJE</span><h1>Pronađite ritam<br />svog <em>naselja.</em></h1><p>Lokacija oblikuje svakodnevicu. Istražite dijelove Sarajeva i okolinu koje Gigant koristi u svojoj ponudi.</p></Reveal><div className="neighborhood-grid">{locations.map((location, index) => <Reveal key={location.slug} delay={index * 70}><Link className="neighborhood-card" href={`/naselja/${location.slug}`}><div className="neighborhood-photo" style={{ backgroundImage: `url("${location.image}")` }} /><div className="neighborhood-card-copy"><span className="eyebrow">SARAJEVO I OKOLINA</span><h2>{location.name}</h2><p>Pregledajte Gigantovu ponudu nekretnina na ovoj lokaciji.</p><span className="text-link">Istražite lokaciju <b aria-hidden="true">↗</b></span></div></Link></Reveal>)}</div><section className="neighborhood-cta"><div><span className="eyebrow">VEĆ ZNATE ŠTA TRAŽITE?</span><h2>Pronađite svoj<br /><em>sljedeći prostor.</em></h2></div><Link className="button-primary" href="/nekretnine">Pretražite ponudu <span>↗</span></Link></section></main><SiteFooter /></>;
}
