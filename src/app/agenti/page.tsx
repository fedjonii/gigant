import { EditorialPage } from "@/components/EditorialPage";

export default function AgentsPage() {
  return <EditorialPage eyebrow="NAŠ TIM" title={<>Ljudi uz vas<br />na svakom <em>koraku.</em></>} lead="Dobra odluka počinje razgovorom. Gigantov tim je tu da sasluša vaše planove i pomogne vam da pronađete pravi sljedeći korak." paragraphs={["Kupovina, prodaja ili najam nekretnine nose važne odluke. Stručna i otvorena komunikacija čini taj put sigurnijim.", "Javite nam se s pitanjem ili pregledajte ponudu kako bismo zajedno započeli potragu."]} action="Kontaktirajte nas" href="/kontakt" blank="Profili i direktni kontakti agenata nisu dostupni u trenutnom izvoru." />;
}
