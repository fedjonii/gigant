import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { Reveal } from "@/components/Reveal";

const articles = [{
  slug: "vodic-za-kupovinu-stana",
  title: "Kupovina stana: pitanja koja vrijedi postaviti prije odluke",
  excerpt: "Praktičan vodič kroz prioritete, pregled nekretnine, dokumentaciju i razgovor s agentom.",
  category: "VODIČ ZA KUPCE",
  image: "/images/gigant-hero-apartment.jpg",
  read: "6 minuta čitanja",
}];

export default function BlogPage() {
  return <><SiteHeader /><main className="blog-page" id="top"><div className="editorial-crumb"><Link href="/">Početna</Link><span>/</span>Blog</div><Reveal className="blog-intro"><span className="eyebrow"><i /> GIGANT · SAVJETI I VODIČI</span><h1>Znanje za vaš<br /><em>sljedeći korak.</em></h1><p>Jasne informacije za odluke o domu, prostoru i tržištu nekretnina.</p></Reveal><section className="blog-list" aria-label="Članci"><span className="eyebrow">IZDVOJENI VODIČ</span>{articles.map((article) => <Reveal key={article.slug}><Link className="blog-card" href={`/blog/${article.slug}`}><div className="blog-card-image" style={{ backgroundImage: `url("${article.image}")` }} /><div className="blog-card-copy"><span className="eyebrow">{article.category} <i /> {article.read}</span><h2>{article.title}</h2><p>{article.excerpt}</p><span className="text-link">Pročitajte vodič <b aria-hidden="true">↗</b></span></div></Link></Reveal>)}</section><section className="blog-note"><span className="eyebrow">IMATE PITANJE?</span><p>Kontaktirajte Gigant tim za informacije o aktuelnoj ponudi i uslugama.</p><Link className="button-primary" href="/kontakt">Razgovarajmo <span>↗</span></Link></section></main><SiteFooter /></>;
}
