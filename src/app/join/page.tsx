import type { Metadata } from 'next';
import Accordion from '@/components/Accordion';
import InquiryForm from '@/components/InquiryForm';
import ContactButtons from '@/components/ContactButtons';
import Reveal from '@/components/Reveal';
import { Eyebrow, Logo, Photo, Pill, TwoTone } from '@/components/ui';
import { site } from '@/lib/site';
import { getProperties } from '@/lib/properties';

export const metadata: Metadata = {
  title: 'Prodajte ili izdajte nekretninu s Gigantom',
  description:
    'Vlasnici nekretnina: prodaja, iznajmljivanje, procjena, uknjižba i priprema za kredit uz Gigant Nekretnine u Sarajevu. Pošaljite podatke o nekretnini.',
  alternates: { canonical: '/join/' },
};

export default async function JoinPage() {
  const all = await getProperties();
  const sale = all.filter((p) => p.status === 'prodaja').length;
  const rent = all.length - sale;

  const plans = [
    {
      name: 'Prodaja',
      line: `${sale} nekretnina trenutno na prodaju`,
      best: 'Vlasnici stanova, kuća, apartmana i poslovnih prostora koji žele prodati brzo i po pravoj cijeni.',
      points: ['Procjena vrijednosti', 'Fotografisanje i oglašavanje', 'Obilasci s provjerenim kupcima', 'Vođenje do potpisa ugovora'],
    },
    {
      name: 'Najam',
      line: `${rent} nekretnina trenutno za najam`,
      best: 'Vlasnici koji žele pouzdanog zakupca za stan, kuću ili poslovni prostor.',
      points: ['Prijedlog mjesečne cijene', 'Odabir i provjera zakupaca', 'Organizacija obilazaka', 'Pomoć oko ugovora'],
    },
    {
      name: 'Procjena',
      line: 'Prvi korak prije odluke',
      best: 'Svi koji žele znati realnu vrijednost nekretnine prije prodaje, kupovine ili kredita.',
      points: ['Analiza lokacije i stanja', 'Uporedne cijene u naselju', 'Preporuka za izlazak na tržište'],
    },
    {
      name: 'Uknjižba',
      line: 'Dokumentacija bez stresa',
      best: 'Kupci i prodavci kojima treba pomoć oko uknjižbe, prevođenja računa i pripreme za kredit.',
      points: ['Uknjižba i ZK izvadak', 'Povezivanje i prevođenje računa', 'Priprema za kredit'],
      highlight: true,
    },
  ];

  return (
    <div className="pt-[8.4rem] md:pt-[3.93rem]">
      {/* Hero */}
      <section
        className="relative flex h-[70rem] md:h-[48.7rem] items-center bg-ink bg-cover bg-center"
        style={{
          backgroundImage:
            'linear-gradient(180deg,rgba(21,23,23,0.45),rgba(21,23,23,0.35) 50%,rgba(21,23,23,0.55)), image-set(url(/img/nekretnine/kuca-pehlivanusa/00-m.jpg) 1x, url(/img/nekretnine/kuca-pehlivanusa/00.jpg) 2x)',
        }}
      >
        <div className="mx-auto flex w-full max-w-[1920px] flex-col items-center px-[2.5rem] text-center text-white">
          <Logo white className="w-[24rem] md:w-[21rem] h-auto" />
          <h1 className="mt-[1rem] md:mt-[0.6rem] text-[5.6rem] md:text-[10rem] font-medium leading-[0.9] tracking-[-0.06em]">Sarajevo</h1>
          <p className="mt-[3rem] md:mt-[3rem] max-w-[30rem] md:max-w-[31rem] text-[1.6rem] md:text-24 font-medium leading-[1.3] tight-2">
            Prodajte ili izdajte svoju nekretninu uz agenciju koja nudi rezultat
          </p>
          <div className="mt-[3.6rem] md:mt-[2.6rem]">
            <Pill href="#prijava" variant="outline-light">
              Pošaljite nekretninu
            </Pill>
          </div>
        </div>
      </section>

      {/* Empowering — one two-column block like FIND's */}
      <section>
      <div className="wrap gutter section-y split">
        <div className="hidden md:flex flex-col">
          <Reveal>
            <Eyebrow>Za vlasnike</Eyebrow>
          </Reveal>
          <Reveal className="mt-[21rem]">
            <div className="w-[18.2rem] aspect-[273/323] overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/img/tim/jasmin-saric.jpg" alt="Jasmin Šarić" loading="lazy" className="h-full w-full object-cover object-[50%_20%]" />
            </div>
          </Reveal>
        </div>
        <div>
          <Reveal>
            <h2 className="text-[4.4rem] md:text-54 font-medium leading-[1] tight">
              <span className="text-mute">Vaša nekretnina</span> u pravim rukama
            </h2>
          </Reveal>
          <Reveal className="-mx-[2rem] md:mx-0 mt-[4rem] md:mt-[4.2rem]">
            <div className="aspect-[380/300] md:aspect-[732/486] overflow-hidden">
              <Photo
                base="/img/nekretnine/sarajevo-waves-5/00"
                alt="Dnevni boravak stana u kompleksu Sarajevo Waves"
                sizes="(min-width:768px) 52vw, 100vw"
                className="h-full w-full object-cover"
              />
            </div>
          </Reveal>
          <Reveal>
            <p className="mt-[4rem] md:mt-[4.4rem] text-[2rem] md:text-24 font-medium leading-[1.45] md:leading-[1.3] tight-2">
              <TwoTone
                a={`${site.about} Uz procjenu, profesionalnu prezentaciju i kupce iz naše baze,`}
                b="vodimo vas kroz cijeli proces – od prvog obilaska do uknjižbe. Mi ne nudimo samo prodaju, mi nudimo rezultat."
              />
            </p>
            <div className="mt-[3.4rem] md:mt-[2.2rem] flex flex-col gap-[1.2rem] md:flex-row md:gap-[0.6rem]">
              <Pill href="#prijava">Pošaljite nekretninu</Pill>
              <Pill href={site.phoneHref} variant="outline">
                Razgovarajte s nama
              </Pill>
            </div>
          </Reveal>
        </div>
      </div>
      </section>

      {/* Why choose */}
      <section>
      <div className="wrap gutter pb-[6rem] md:pb-[7.5rem] split">
        <Reveal>
          <h2 className="text-[4.4rem] md:text-54 font-medium leading-[1] tight">
            <span className="text-mute">Zašto</span> odabrati
            <br />
            Gigant?
          </h2>
          <div className="mt-[3rem] md:mt-[2.2rem]">
            <Pill href="/o-nama/">Više o Gigantu</Pill>
          </div>
        </Reveal>
        <Reveal delay={0.06} className="mt-[4rem] md:mt-[3.5rem]">
          <Accordion openOnPhone={false}
            items={[
              { title: 'Rezultat, ne samo oglas', body: site.slogan },
              { title: 'Procjena nekretnine', body: 'Prije izlaska na tržište dobijate realnu procjenu vrijednosti vaše nekretnine.' },
              { title: 'Savjetovanje', body: 'Savjetujemo vas o cijeni, pripremi nekretnine i najboljem trenutku za prodaju ili najam.' },
              { title: 'Uknjižba i priprema za kredit', body: 'Pomažemo kupcima i prodavcima oko uknjižbe i pripreme za kredit – što ubrzava kupoprodaju.' },
              { title: 'Povezivanje i prevođenje računa', body: 'Brinemo o prenosu računa i režija na novog vlasnika ili zakupca.' },
              { title: 'Registrovana agencija', body: site.registry.join(' ') },
            ]}
          />
        </Reveal>
      </div>
      </section>

      {/* Services — FIND's membership cards */}
      <section className="bg-ink text-white">
      <div className="section-y">
        <div className="mx-auto max-w-[165rem] md:max-w-[82.5rem] px-[2.5rem] md:px-0 text-center">
          <Reveal>
            <h2 className="text-[4.4rem] md:text-54 font-medium leading-[1] tight">
              <span className="text-white/65">Usluge</span> osmišljene za vas
            </h2>
            <p className="mt-[1.8rem] md:mt-[1.6rem] text-[1.8rem] md:text-[1.2rem] font-medium">Vi odlučujete. Mi brinemo o detaljima.</p>
          </Reveal>
        </div>
        <div className="mx-auto max-w-[165rem] md:max-w-[82.5rem] mt-[5rem] md:mt-[4.4rem]">
          <div className="flex md:grid md:grid-cols-4 gap-[1.6rem] md:gap-[1.53rem] overflow-x-auto snap-x snap-mandatory px-[2.5rem] md:px-0 no-scrollbar">
            {plans.map((p, i) => (
              <Reveal key={p.name} delay={i * 0.06} className="snap-start shrink-0 w-[30rem] md:w-auto">
                <div className={`flex h-full flex-col px-[2.6rem] py-[3.4rem] md:px-[2.5rem] md:py-[2.5rem] ${p.highlight ? 'bg-white text-ink' : 'bg-[#212323]'}`}>
                  <p className="text-[4.4rem] md:text-54 font-medium leading-none tight">{p.name}</p>
                  <div className={`mt-[2rem] md:mt-[1.4rem] border-t ${p.highlight ? 'border-black/15' : 'border-white/15'}`} />
                  <p className="mt-[2rem] md:mt-[1.4rem] text-[1.8rem] md:text-[1.2rem] font-medium">{p.line}</p>
                  <p className={`mt-[1.6rem] md:mt-[1.4rem] text-[1.4rem] md:text-[0.87rem] font-medium leading-[1.55] ${p.highlight ? 'text-ink/60' : 'text-white/60'}`}>
                    <strong className="font-semibold">Za koga:</strong> {p.best}
                  </p>
                  <ul className={`mt-[2rem] md:mt-[1.4rem] grid gap-[0.8rem] md:gap-[0.5rem] text-[1.4rem] md:text-[0.87rem] ${p.highlight ? 'text-ink/80' : 'text-white/80'}`}>
                    {p.points.map((x) => (
                      <li key={x} className="flex gap-[0.6rem]">
                        <span aria-hidden>✓</span>
                        {x}
                      </li>
                    ))}
                  </ul>
                  <a
                    href="#prijava"
                    className={`mt-auto pt-[2.6rem] md:pt-[2rem] block`}
                  >
                    <span
                      className={`flex h-[5rem] md:h-[2.93rem] items-center justify-center rounded-pill text-[1.5rem] md:text-13 font-medium ${
                        p.highlight ? 'bg-ink text-white' : 'bg-white text-ink'
                      }`}
                    >
                      Pošaljite upit
                    </span>
                  </a>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
      </section>



      {/* Owner form */}
      <section id="prijava" className="scroll-mt-[5rem]">
      <div className="wrap gutter section-y split">
        <Reveal>
          <h2 className="text-[4.4rem] md:text-54 font-medium leading-[1] tight">
            Pošaljite
            <br />
            <span className="text-mute">nekretninu</span>
          </h2>
          <p className="mt-[2rem] md:mt-[1.6rem] max-w-[30rem] text-[1.7rem] md:text-15 font-medium text-ink/70 leading-[1.5]">
            Ostavite osnovne podatke i agent će vas kontaktirati radi obilaska i procjene. Radije biste razgovarali odmah?
          </p>
          <div className="mt-[2.4rem] md:mt-[1.6rem] max-w-[26rem]">
            <ContactButtons message="Pozdrav, želim prodati / izdati nekretninu." />
          </div>
        </Reveal>
        <Reveal delay={0.06} className="mt-[4rem] md:mt-0">
          <InquiryForm owner subject="Nova nekretnina od vlasnika" variant="paper" />
        </Reveal>
      </div>
      </section>
    </div>
  );
}
