import { EditorialPage } from "@/components/EditorialPage";

export default function ServicesPage() {
  return <EditorialPage eyebrow="NAŠE USLUGE" title={<>Podrška koja<br />prati vaše <em>planove.</em></>} lead="Od prve pretrage do dogovora — uz vas smo u važnim odlukama o nekretninama." paragraphs={["KUPOVINA I NAJAM. Pregledajte ponudu i pronađite stan, kuću, poslovni prostor ili zemljište koji odgovaraju vašim potrebama.", "PRODAJA. Predstavite svoju nekretninu ljudima koji traže prostor poput vašeg i razgovarajte s našim timom o narednim koracima.", "SAVJETOVANJE. Podijelite svoje ciljeve i pitanja. Zajedno možemo razjasniti opcije prije nego što donesete odluku."]} action="Pošaljite upit" href="/kontakt" blank="Za detalje o dostupnim uslugama razgovarajte direktno s Gigant timom." />;
}
