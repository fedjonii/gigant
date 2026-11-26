import type { Metadata } from 'next';
import Link from 'next/link';
import Reveal from '@/components/Reveal';
import InstagramFeed from '@/components/InstagramFeed';
import PropertyMap from '@/components/map/PropertyMap';
import { Eyebrow, Photo, Pill, TwoTone } from '@/components/ui';
import { agents } from '@/lib/agents';
import { getProperties } from '@/lib/properties';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  title: 'O nama',
  description: `${site.about} ${site.mission} Sjedište: ${site.address}, ${site.city}.`,
  alternates: { canonical: '/o-nama/' },
};

export default async function AboutPage() {
  const all = await getProperties();
  const cats = [
    ['Luksuzne nekretnine', '/img/nekretnine/sarajevo-waves-5/06', '/nekretnine/'],
    ['Moderni apartmani', '/img/nekretnine/apartman-trebevic/11', '/search/?tip=apartman'],
    ['Dom po mjeri', '/img/nekretnine/kuca-zabrdje/03', '/search/?tip=kuca'],
    ['Stambeni kompleksi', '/img/nekretnine/stan-sarajevo-waves-ilidza/00', '/search/?q=waves'],
  ];
  return (
    <div className="pt-[8.4rem] md:pt-[3.93rem]">
      <section className="wrap gutter pt-[5rem] md:pt-[6rem] split">
        <Reveal>
          <Eyebrow>O nama</Eyebrow>
        </Reveal>
        <Reveal>
          <h1 className="text-[5rem] md:text-[5rem] font-bold leading-[0.98] tracking-[-0.055em]">{site.tagline}.</h1>
          <p className="mt-[3rem] md:mt-[2.4rem] text-[2.2rem] md:text-[2.5rem] font-medium leading-[1.2] tight">
            <TwoTone a={site.about} b={site.specialization} />
          </p>
        </Reveal>
      </section>

      <section className="wrap gutter mt-[5rem] md:mt-[5rem]">
        <Reveal className="-mx-[2rem] md:mx-0 aspect-[380/300] md:aspect-[1290/560] overflow-hidden kenburns">
          <Photo base="/img/nekretnine/stan-otok/00" alt="Sarajevo s Otoke" sizes="100vw" className="h-full w-full object-cover" />
        </Reveal>
      </section>

      <section className="wrap gutter section-y grid gap-[4rem] md:grid-cols-3 md:gap-[1.5rem]">
        {[
          ['Ko smo mi?', site.about],
          ['Naša misija', site.mission],
          ['Naša vizija', site.vision],
        ].map(([t, d], i) => (
          <Reveal key={t} delay={i * 0.06} className="border-t border-black pt-[2rem] md:pt-[1.4rem]">
            <p className="text-[1.3rem] md:text-13 text-mute font-medium">0{i + 1}</p>
            <h2 className="mt-[1.6rem] md:mt-[1rem] text-[3rem] md:text-33 font-medium tight leading-[1.1]">{t}</h2>
            <p className="mt-[1.2rem] md:mt-[0.8rem] text-[1.7rem] md:text-18 font-medium leading-[1.45] text-ink/70">{d}</p>
          </Reveal>
        ))}
      </section>

      <section id="usluge" className="bg-ink text-white section-y scroll-mt-[4rem]">
        <div className="wrap gutter split">
          <Reveal>
            <h2 className="text-[4.4rem] md:text-54 font-medium leading-[1.02] tight">
              Naše
              <br />
              <span className="text-white/55">usluge</span>
            </h2>
          </Reveal>
          <Reveal delay={0.05} className="mt-[3rem] md:mt-0">
            <p className="text-[2rem] md:text-24 font-medium leading-[1.35] tight-2">
              <TwoTone light a="Promet nekretnina – kupovina, prodaja i iznajmljivanje." b="Pored toga, naš tim vam pruža:" />
            </p>
            <ul className="mt-[3rem] md:mt-[2.2rem] border-t border-white/15">
              {site.services.map((s, i) => (
                <li key={s} className="flex items-center gap-[2.4rem] md:gap-[3.4rem] border-b border-white/15 py-[2.2rem] md:py-[1.4rem]">
                  <span className="text-[1.3rem] md:text-13 text-white/45">0{i + 1}</span>
                  <span className="text-[2.4rem] md:text-33 font-medium tight">{s}</span>
                </li>
              ))}
            </ul>
            <div className="mt-[3rem] md:mt-[2.2rem]">
              <Pill href="/kontakt/#upit" variant="light">
                Zatražite uslugu
              </Pill>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="wrap gutter section-y">
        <Reveal>
          <h2 className="text-[4.4rem] md:text-54 font-medium leading-[1] tight">
            Izaberite svoj <span className="text-mute">novi dom</span>
          </h2>
        </Reveal>
        <div className="mt-[3rem] md:mt-[3rem] grid grid-cols-2 md:grid-cols-4 gap-[1rem] md:gap-[1.2rem]">
          {cats.map(([t, img, href], i) => (
            <Reveal key={t} delay={i * 0.06}>
              <Link href={href} className="group block">
                <div className="aspect-[3/4] overflow-hidden">
                  <Photo base={img} alt={t} sizes="(min-width:768px) 22vw, 50vw" className="h-full w-full object-cover transition-transform duration-[1.1s] ease-[var(--ease-find)] group-hover:scale-105" />
                </div>
                <p className="mt-[1.2rem] md:mt-[0.8rem] text-[1.3rem] md:text-13 text-mute font-medium">0{i + 1}</p>
                <p className="text-[2rem] md:text-24 font-medium tight-2">{t}</p>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-paper section-y">
        <div className="wrap gutter split">
          <Reveal>
            <h2 className="text-[4.4rem] md:text-54 font-medium leading-[1] tight">
              Naš <span className="text-mute">tim</span>
            </h2>
            <div className="mt-[3rem] md:mt-[2.2rem]">
              <Pill href="/agents/">Upoznajte agente</Pill>
            </div>
          </Reveal>
          <Reveal delay={0.05} className="mt-[3rem] md:mt-0 grid grid-cols-3 md:grid-cols-5 gap-[1rem] md:gap-[0.8rem]">
            {agents.map((a) => (
              <Link key={a.slug} href={`/agents/#${a.slug}`} className="group">
                <div className="aspect-[3/4] overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={a.photo} alt={a.name} loading="lazy" className="h-full w-full object-cover object-[50%_20%] transition-transform duration-700 group-hover:scale-105" />
                </div>
                <p className="mt-[0.8rem] md:mt-[0.6rem] text-[1.4rem] md:text-13 font-semibold leading-tight">{a.name}</p>
                <p className="text-[1.2rem] md:text-12 text-ink/55 font-medium">{a.role}</p>
              </Link>
            ))}
          </Reveal>
        </div>
      </section>

      <section className="wrap gutter section-y split">
        <Reveal>
          <h2 className="text-[4.4rem] md:text-54 font-medium leading-[1] tight">
            Posjetite <span className="text-mute">nas</span>
          </h2>
          <address className="mt-[2.4rem] md:mt-[1.8rem] not-italic text-[1.8rem] md:text-18 font-medium leading-[1.6]">
            {site.address}
            <br />
            {site.city}
            <br />
            <a href={site.phoneHref} className="ulink">
              {site.phone}
            </a>
            <br />
            <a href={site.emailHref} className="ulink">
              {site.email}
            </a>
          </address>
          <ul className="mt-[2.4rem] md:mt-[1.8rem] grid gap-[0.6rem] text-[1.3rem] md:text-12 text-ink/55 font-medium">
            {site.registry.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={0.05} className="mt-[3rem] md:mt-0">
          <PropertyMap
            points={[{ slug: 'ured', title: 'Gigant Nekretnine', lat: site.office.lat, lng: site.office.lng, label: 'Gigant', href: site.mapsLink, approx: true }]}
            single
            zoom={15}
            className="h-[34rem] md:h-[26rem]"
          />
          <a href={site.mapsLink} target="_blank" rel="noopener" className="mt-[1rem] inline-block text-[1.3rem] md:text-12 font-medium underline underline-offset-2">
            Otvori u Google Maps →
          </a>
        </Reveal>
      </section>

      <InstagramFeed
        fallback={all.filter((p) => p.images[0]).slice(0, 6).map((p) => ({ href: `/nekretnine/${p.slug}/`, image: p.images[0], title: p.title }))}
      />

      <section id="privatnost" className="wrap gutter pb-[7rem] md:pb-[7.5rem] scroll-mt-[5rem] split">
        <h2 className="text-[2.6rem] md:text-24 font-semibold tight-2">Privatnost i kolačići</h2>
        <div className="mt-[1.6rem] md:mt-0 grid gap-[1rem] text-[1.5rem] md:text-15 font-normal leading-[1.6] text-ink/75 max-w-[46rem]">
          <p>
            Podatke koje unesete u obrasce (ime, telefon, email i poruku) koristimo isključivo da bismo odgovorili na vaš upit. Ne
            prodajemo ih i ne dijelimo s trećim stranama.
          </p>
          <p>
            Stranica koristi neophodne kolačiće (npr. za pamćenje vašeg izbora o kolačićima). Ako prihvatite sve kolačiće, možemo
            koristiti i alate za mjerenje posjeta.
          </p>
          <p>
            Za uvid, ispravku ili brisanje podataka pišite na{' '}
            <a href={site.emailHref} className="underline">
              {site.email}
            </a>
            .
          </p>
        </div>
      </section>
    </div>
  );
}
