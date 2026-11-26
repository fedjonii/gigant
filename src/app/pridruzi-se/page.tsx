import { EditorialPage } from "@/components/EditorialPage";

export default function JoinPage() {
  return <EditorialPage eyebrow="PRIDRUŽITE NAM SE" title={<>Gradimo zajedno<br />više od <em>adrese.</em></>} lead="Zanima vas rad s nekretninama i ljudima? Javite se Gigant timu i predstavite nam se." paragraphs={["Vjerujemo u pažljiv pristup, pouzdanu komunikaciju i odnose koji traju duže od jedne transakcije.", "Pošaljite kratku poruku o sebi i iskustvu. Tim će vam odgovoriti putem e-maila."]} action="Pošaljite e-mail" href="mailto:info@gigant.ba?subject=Pridru%C5%BEite%20se%20Gigant%20timu" blank="Trenutno nema objavljenih otvorenih pozicija." />;
}
