import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { Reveal } from "@/components/Reveal";

const guideSlug = "vodic-za-kupovinu-stana";

export function generateStaticParams() {
  return [{ slug: guideSlug }];
}

export default async function BlogArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (slug !== guideSlug) notFound();
  return <><SiteHeader /><main className="article-page" id="top"><div className="editorial-crumb"><Link href="/">Početna</Link><span>/</span><Link href="/blog">Blog</Link><span>/</span>Vodič za kupce</div><header className="article-header"><span className="eyebrow"><i /> VODIČ ZA KUPCE · 6 MINUTA ČITANJA</span><h1>Kupovina stana: pitanja koja vrijedi postaviti prije odluke</h1><p>Pripremite prioritete, pregledajte prostor pažljivo i zatražite informacije koje su vam potrebne za pouzdan izbor.</p></header><div className="article-cover" role="img" aria-label="Interijer stana iz Gigantove ponude" /><div className="article-content"><aside><span>U OVOM VODIČU</span><a href="#prioriteti">Prioriteti</a><a href="#pregled">Pregled stana</a><a href="#dokumentacija">Dokumentacija</a><a href="#pitanja">Pitanja za agenta</a></aside><article><Reveal><p className="article-lead">Dobra odluka počinje jasnim kriterijima. Prije obilaska zapišite šta vam je neophodno, a gdje možete biti fleksibilni.</p><h2 id="prioriteti">Odredite svoje prioritete</h2><p>Razmislite o lokaciji, rasporedu prostorija, površini i ukupnom budžetu. Razdvojite stvari bez kojih ne možete od onih koje bi bile poželjne. Tako ćete lakše uporediti oglase i postaviti pitanja koja su važna baš za vas.</p><h2 id="pregled">Pažljivo pregledajte stan</h2><p>Tokom obilaska obratite pažnju na stanje prostorija, prirodno svjetlo, prozore, instalacije i zajedničke dijelove zgrade. Zabilježite šta želite dodatno provjeriti i zamolite za pojašnjenje kada nešto nije jasno.</p><h2 id="dokumentacija">Zatražite dostupnu dokumentaciju</h2><p>Pitajte koje informacije i dokumenti su dostupni za nekretninu i kome se možete obratiti za njihovu provjeru. Za pravne i finansijske odluke potražite savjet ovlaštenih stručnjaka.</p><h2 id="pitanja">Pripremite pitanja za agenta</h2><p>Zapišite pitanja o cijeni, načinu kupovine, dostupnosti i narednim koracima. Ako ste zainteresovani za konkretan oglas, pošaljite Gigantu njegov naziv i tim će vas usmjeriti odgovarajućoj osobi.</p><div className="article-callout"><b>Sljedeći korak</b><p>Pregledajte ponudu i javite se Gigant timu kada želite dodatne informacije.</p><Link className="button-primary" href="/nekretnine">Pogledajte ponudu <span>↗</span></Link></div></Reveal></article></div></main><SiteFooter /></>;
}
