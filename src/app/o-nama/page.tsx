import { EditorialPage } from "@/components/EditorialPage";

export default function AboutPage() {
  return <EditorialPage eyebrow="O NAMA" title={<>Dom počinje<br /><em>dobrim izborom.</em></>} lead="Gigant je tu da potraga za nekretninom bude jasnija, jednostavnija i bliža onome što vam zaista treba." paragraphs={["Vjerujemo da pravi prostor nije samo kvadratura ili adresa. To je mjesto za svakodnevni život, nove planove i osjećaj da ste stigli gdje treba.", "Zato gradimo ponudu koja povezuje ljude s prostorima i pratimo ih kroz svaki važan korak — od prve ideje do odluke."]} blank="Gigantova ponuda nekretnina i kontakt podaci dostupni su u katalogu i na stranici za kontakt." />;
}
