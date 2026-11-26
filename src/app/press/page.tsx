import { EditorialPage } from "@/components/EditorialPage";

export default function PressPage() {
  return <EditorialPage eyebrow="MEDIJI" title={<>Gigant u<br /><em>medijima.</em></>} lead="Informacije za medije i upiti o saradnji." paragraphs={["Za novinarske upite, izjave ili saradnju, kontaktirajte Gigant putem e-maila."]} action="Kontakt za medije" href="mailto:info@gigant.ba?subject=Medijski%20upit" blank="Press materijali nisu objavljeni." />;
}
