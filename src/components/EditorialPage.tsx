import Link from "next/link";
import type { ReactNode } from "react";
import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { Reveal } from "@/components/Reveal";

export function EditorialPage({ eyebrow, title, lead, paragraphs, action = "Pogledajte ponudu", href = "/nekretnine", blank = "Ova stranica nema objavljen sadržaj.", image = "/images/gigant-featured-home.jpeg", imageAlt = "Prostor iz Gigantove ponude nekretnina" }: { eyebrow: string; title: ReactNode; lead: string; paragraphs: string[]; action?: string; href?: string; blank?: string; image?: string; imageAlt?: string }) {
  return <><SiteHeader /><main className="editorial-page" id="top"><div className="editorial-crumb"><Link href="/">Početna</Link><span>/</span>{eyebrow}</div><section className="editorial-hero"><Reveal className="editorial-intro"><span className="eyebrow"><i /> {eyebrow}</span><h1>{title}</h1><p className="editorial-lead">{lead}</p></Reveal><Reveal className="editorial-hero-visual"><div className="editorial-hero-image" role="img" aria-label={imageAlt} style={{ backgroundImage: `url("${image}")` }} /><span>GIGANT · SARAJEVO</span></Reveal></section><Reveal className="editorial-body"><div className="editorial-rule"><span>GIGANT · NEKRETNINE</span><i /></div><div className="editorial-copy">{paragraphs.map((p) => <p key={p}>{p}</p>)}<div className="editorial-note"><span className="note-icon">↗</span><span>{blank}</span></div><Link className="button-primary" href={href}>{action}<span>↗</span></Link></div></Reveal></main><SiteFooter /></>;
}
