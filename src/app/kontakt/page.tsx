import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { Reveal } from "@/components/Reveal";

export default function ContactPage() {
  return <><SiteHeader /><main className="editorial-page" id="top"><div className="editorial-crumb"><Link href="/">Početna</Link><span>/</span>Kontakt</div><Reveal className="editorial-intro"><span className="eyebrow">KONTAKT</span><h1>Razgovarajmo<br /><em>o vašim planovima.</em></h1><p className="editorial-lead">Recite nam šta tražite ili pitajte sve što vas zanima. Tu smo da pomognemo.</p></Reveal><Reveal className="editorial-body"><div className="editorial-rule"><span>GIGANT · NEKRETNINE</span><i /></div><div className="editorial-copy"><p>Javite nam se putem e-maila ili pregledajte aktuelnu ponudu. Odgovorit ćemo vam čim budemo u mogućnosti.</p><div className="contact-details"><a href="mailto:info@gigant.ba"><span>E-MAIL</span>info@gigant.ba</a><Link href="/nekretnine"><span>AKTUELNA PONUDA</span>Pregledajte oglase ↗</Link></div><a className="button-primary" href="mailto:info@gigant.ba?subject=Upit%20za%20nekretninu">Pošaljite e-mail <span>↗</span></a></div></Reveal></main><SiteFooter /></>;
}
