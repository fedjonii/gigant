import Link from 'next/link';
import Hero from '@/components/home/Hero';
import Featured from '@/components/home/Featured';
import ServiceRows from '@/components/home/ServiceRows';
import Reveal from '@/components/Reveal';
import { Eyebrow, Photo, Pill, TwoTone } from '@/components/ui';
import { getProperties } from '@/lib/properties';
import { formatDate, formatPrice, placeLabel } from '@/lib/format';
import { areas, neighborhoodsOf } from '@/lib/locations';
import { site } from '@/lib/site';

export default async function HomePage() {
  const all = await getProperties();
  const withPhotos = all.filter((p) => p.images.length > 0);
  const featuredSlugs = [
    'luksuzno-namjesten-cetverosoban-stan',
    'stan-sarajevo-waves-ilidza',
    'kuca-pehlivanusa',
    'dvosoban-stan-novo-mojmilo',
    'stan-otok',
  ];
  const featured = featuredSlugs
    .map((s) => withPhotos.find((p) => p.slug === s))
    .filter(Boolean) as typeof all;
  const latest = withPhotos.filter((p) => p.description.length > 0).slice(0, 3);
  const strip = areas.slice(0, 3);

  return (
    <>
      <Hero />

      {/* Zašto Gigant — "Why FIND" */}
      <section className="bg-white section-y">
        <div className="wrap gutter">
          <div className="split">
            <Reveal>
              <Eyebrow as="h2">Zašto Gigant</Eyebrow>
            </Reveal>
            <Reveal delay={0.05}>
              <p className="text-[2.8rem] md:text-42 font-medium leading-[1.15] md:leading-[1.14] tight">
                <TwoTone
                  a="Ko smo mi? Stručnjaci za prodaju i kupovinu nekretnina."
                  b="Uz vas smo u svakom koraku – od prvog razgovora do potpisanog ugovora."
                />
              </p>
            </Reveal>
          </div>
          <Reveal className="mt-[6.4rem] md:mt-[5.2rem] -mx-[2rem] md:mx-0 overflow-hidden">
            <div className="kenburns aspect-[380/467] md:aspect-[1275/732] overflow-hidden">
              <Photo
                base="/img/nekretnine/sarajevo-waves-5/06"
                alt="Dnevni boravak stana u kompleksu Sarajevo Waves"
                sizes="(min-width:768px) 90vw, 100vw"
                className="h-full w-full object-cover"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Ovo nije samo priča o nekretninama — chevrons */}
      <section className="pt-[4rem] pb-[4rem] md:pt-[7.5rem] md:pb-[7.5rem]">
        <div className="wrap gutter text-center">
          <div>
          <Reveal>
            <h2 className="text-[4.6rem] md:text-54 font-medium leading-[1] tight">
              <TwoTone a="Ovo nije samo" b="priča o nekretninama." />
            </h2>
          </Reveal>
          <Reveal delay={0.1} className="mt-[4rem] md:mt-[4rem] flex justify-center">
            <div className="flex">
              {[
                '/img/nekretnine/sarajevo-waves-5/00',
                '/img/nekretnine/sarajevo-waves-5/04',
                '/img/nekretnine/sarajevo-waves-5/01',
                '/img/nekretnine/kuca-zabrdje/03',
              ].map((b, i) => (
                <div
                  key={b}
                  className={`chevron w-[9.6rem] h-[12.2rem] md:w-[17.33rem] md:h-[22rem] overflow-hidden ${i ? '-ml-[2.1rem] md:-ml-[3.4rem]' : ''} ${
                    i === 3 ? 'opacity-50' : ''
                  }`}
                  style={{ transform: `scale(${[1, 1, 0.985, 0.91][i]})` }}
                >
                  <Photo base={b} alt="" eager sizes="20vw" className="h-full w-full object-cover" />
                </div>
              ))}
            </div>
          </Reveal>
          </div>
          <Reveal delay={0.15}>
            <p className="mx-auto mt-[4.6rem] md:mt-[4rem] max-w-[40.6rem] text-left md:text-center text-[2rem] md:text-24 font-medium leading-[1.45] md:leading-[1.3] tight-2">
              <TwoTone
                a="Riječ je o sigurnosti. Povjerenju. Novom početku. Ne tražite samo kvadrate."
                b="Tražite mjesto za život, posao i porodicu. Mi vam pomažemo da ga pronađete."
              />
            </p>
          </Reveal>
        </div>
      </section>

      {/* Nekretnine, jednostavno — steps */}
      <section>
        <div className="wrap gutter split md:items-start pt-[2rem] pb-[6rem] md:pt-[7.5rem] md:pb-[7.5rem]">
          <Reveal>
            <h2 className="text-[4.4rem] md:text-54 font-medium leading-[1] tight">
              Nekretnine,
              <br />
              <span className="text-mute">jednostavno.</span>
            </h2>
            <div className="mt-[3.4rem] md:mt-[2rem]">
              <Pill href="/search/">Započnite pretragu</Pill>
            </div>
          </Reveal>
          <Reveal delay={0.08} className="mt-[4rem] md:mt-0">
            <p className="text-[2.1rem] md:text-24 font-medium tight-2 pb-[3.4rem] md:pb-[2.4rem]">Koraci:</p>
            <ol>
              {[
                ['Razgovarajte s agentom.', 'Saslušamo šta vam zaista treba – budžet, lokacija, rokovi.'],
                ['Pronađite pravu nekretninu.', 'Biramo iz provjerene ponude i zakazujemo obilaske.'],
                ['Zaključite sigurno.', 'Vodimo vas kroz ugovor, uknjižbu i pripremu za kredit.'],
              ].map(([a, b], i) => (
                <li
                  key={a}
                  className="flex flex-col gap-[3.6rem] md:flex-row md:items-center md:gap-[3.4rem] border-t border-ink/10 py-[3.6rem] md:py-[1.65rem] last:border-b"
                >
                  <span className="text-[1.3rem] md:text-13 text-mute font-medium">0{i + 1}</span>
                  <p className="text-[2rem] md:text-33 font-medium leading-[1.2] md:leading-[1.15] tight">
                    <TwoTone a={a} b={b} />
                  </p>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      {/* Naš tim — "For Agents" */}
      <section>
        <div className="wrap gutter split pt-[4rem] pb-[6rem] md:pt-[7.5rem] md:pb-[7.5rem]">
          <div className="flex flex-col">
            <Reveal>
              <Eyebrow className="!text-[1.6rem] md:!text-15 !font-semibold">Naš tim</Eyebrow>
            </Reveal>
            <Reveal delay={0.1} className="hidden md:block mt-[16.5rem] w-[18.2rem]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/img/tim/jasmin-saric.jpg"
                alt="Jasmin Šarić, CEO Gigant Nekretnina"
                loading="lazy"
                className="aspect-[273/323] w-full object-cover object-[50%_20%]"
              />
            </Reveal>
          </div>
          <div>
            <Reveal>
              <h2 className="mt-[2rem] md:mt-[-0.4rem] text-[3rem] md:text-54 font-medium leading-[1.05] tight">
                <TwoTone a="Agenti kojima se vjeruje." b="Lokalno." />
              </h2>
            </Reveal>
            <Reveal delay={0.05} className="mt-[4rem] md:mt-[4.4rem] -mx-[2rem] md:mx-0">
              <div className="aspect-[380/467] md:aspect-[732/516] overflow-hidden">
                <Photo
                  base="/img/nekretnine/kuca-pehlivanusa/00"
                  alt="Sarajevo noću, pogled s Pehlivanuše"
                  sizes="(min-width:768px) 52vw, 100vw"
                  className="h-full w-full object-cover"
                />
              </div>
            </Reveal>
            <Reveal delay={0.05}>
              <p className="mt-[4rem] md:mt-[4.4rem] text-[2rem] md:text-24 font-medium leading-[1.45] md:leading-[1.3] tight-2">
                <TwoTone
                  a="Jasmin Šarić je ime kojem se vjeruje kada su u pitanju nekretnine u Sarajevu."
                  b="Uz njega, tim Gigant nekretnina čine agenti s godinama iskustva na lokalnom tržištu – posvećeni svakom klijentu, od prve poruke do predaje ključeva."
                />
              </p>
              <div className="mt-[3.4rem] md:mt-[2.2rem]">
                <Pill href="/agents/" className="w-full md:w-auto">
                  Upoznajte naš tim
                </Pill>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Izdvojene nekretnine — testimonial carousel layout */}
      <section className="bg-paper section-y">
        <div className="wrap gutter">
          <Reveal>
            <h2 className="text-[4.4rem] md:text-54 font-medium leading-[1] tight">
              <TwoTone a="Izdvojene" b="nekretnine." />
            </h2>
          </Reveal>
          <Featured items={featured} />
        </div>
      </section>

      {/* Kako vam Gigant može pomoći — Buy / Sell / Rent */}
      <section className="bg-ink text-white pt-[6rem] pb-[6rem] md:pt-[7.5rem] md:pb-[7.5rem]">
        <div className="wrap gutter split">
          <Reveal className="hidden md:block">
            <Eyebrow>Usluge</Eyebrow>
          </Reveal>
          <Reveal>
            <h2 className="text-[4.4rem] md:text-54 font-medium leading-[1.05] tight">
              Kako vam Gigant
              <br />
              <span className="text-white/65">može pomoći</span>
            </h2>
          </Reveal>
        </div>
        <ServiceRows
          rows={[
            {
              word: 'Kupi',
              text: 'Kupujte sigurno uz agente koji poznaju sarajevsko tržište – od prvog obilaska do uknjižbe i pripreme za kredit.',
              href: '/nekretnine/prodaja/',
              image: '/img/nekretnine/sarajevo-waves-5/00',
            },
            {
              word: 'Prodaj',
              text: 'Procjena, profesionalna prezentacija i kupci iz naše baze. Mi ne nudimo samo prodaju – mi nudimo rezultat.',
              href: '/join/',
              image: '/img/nekretnine/kuca-zabrdje/00',
            },
            {
              word: 'Iznajmi',
              text: 'Stanovi, kuće i poslovni prostori za iznajmljivanje u Sarajevu. Povezujemo vlasnike i zakupce i brinemo o detaljima.',
              href: '/nekretnine/iznajmljivanje/',
              image: '/img/nekretnine/stan-ilidza/11',
            },
          ]}
        />
        <div className="wrap gutter mt-[5rem] md:mt-[3.4rem]">
          <Reveal>
            <p className="max-w-[43rem] text-[2rem] md:text-33 font-medium leading-[1.45] md:leading-[1.15] tight">
              <TwoTone
                light
                a="Naši agenti vas vode kroz svaki korak kupoprodaje"
                b="uz stručno znanje i pouzdanu podršku."
              />
            </p>
            <div className="mt-[3.4rem] md:mt-[2.2rem]">
              <Pill href="/kontakt/" variant="outline-light">
                Kontaktirajte Gigant
              </Pill>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Više od kupovine i prodaje — 3 cards */}
      <section className="bg-ink text-white pt-[4rem] pb-[6rem] md:pt-[7.5rem] md:pb-[7.5rem]">
        <div className="wrap gutter">
          <div className="split">
            <Reveal>
              <h2 className="text-[4.4rem] md:text-54 font-medium leading-[1.05] tight">
                Više od
                <br />
                kupovine <span className="text-white/45">i</span>
                <br />
                <span className="text-white/45">prodaje</span>
              </h2>
            </Reveal>
            <Reveal delay={0.05} className="mt-[3rem] md:mt-0">
              <p className="text-[2rem] md:text-24 font-medium leading-[1.4] md:leading-[1.2] tight-2">
                <TwoTone
                  light
                  a="Pored prometa nekretnina, naš tim vam pruža"
                  b="savjetovanje, procjene nekretnina, povezivanje i prevođenje računa te uknjižbu i pripremu za kredit."
                />
              </p>
              <div className="mt-[3.4rem] md:mt-[2.2rem]">
                <Pill href="/o-nama/#usluge" variant="light">
                  Pogledajte usluge
                </Pill>
              </div>
            </Reveal>
          </div>
          <div className="mt-[5rem] md:mt-[5.3rem] -mx-[2.5rem] md:mx-0 flex md:grid md:grid-cols-3 gap-[1.6rem] md:gap-[1.5rem] overflow-x-auto snap-x snap-mandatory px-[2.5rem] md:px-0 no-scrollbar">
            {[
              {
                t: 'Savjetovanje',
                d: 'Iskreni savjeti o cijeni, lokaciji i pravom trenutku za kupovinu ili prodaju.',
                img: '/img/nekretnine/sarajevo-waves-5/06',
              },
              {
                t: 'Procjene nekretnina',
                d: 'Realna procjena vrijednosti vaše nekretnine prije izlaska na tržište.',
                img: '/img/nekretnine/kuca-zabrdje/01',
              },
              {
                t: 'Uknjižba i priprema za kredit',
                d: 'Uređena dokumentacija, povezivanje i prevođenje računa te priprema za kredit.',
                img: '/img/nekretnine/apartman-trebevic/11',
              },
            ].map((c, i) => (
              <Reveal key={c.t} delay={i * 0.08} className="snap-start shrink-0 w-[31.5rem] md:w-auto">
                <Link
                  href="/kontakt/#upit"
                  className="group relative block h-[43rem] md:h-[23.7rem] overflow-hidden"
                >
                  <Photo
                    base={c.img}
                    alt=""
                    sizes="(min-width:768px) 30vw, 80vw"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.2s] ease-[var(--ease-find)] group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(21,23,23,0.55),rgba(21,23,23,0.25)_55%,rgba(21,23,23,0.6))]" />
                  <div className="relative flex h-full flex-col p-[3.2rem] md:p-[2.6rem]">
                    <h3 className="text-[3.2rem] md:text-33 font-medium leading-[1.12] tight-2 max-w-[17.3rem]">{c.t}</h3>
                    <p className="mt-[2.4rem] md:mt-[2.6rem] text-[1.6rem] md:text-15 font-medium leading-[1.5] max-w-[17.3rem]">{c.d}</p>
                    <span className="mt-auto inline-flex w-fit items-center gap-[0.8rem] rounded-pill border border-white/60 h-[5rem] md:h-[2.93rem] px-[2.4rem] md:px-[1.5rem] text-[1.6rem] md:text-13 transition-colors group-hover:bg-white group-hover:text-ink">
                      Saznajte više <span aria-hidden>→</span>
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Najnovije u ponudi — "Blog & Resources" */}
      <section className="bg-paper section-y">
        <div className="wrap gutter">
          <div className="split">
            <Reveal>
              <h2 className="text-[4.4rem] md:text-60 font-medium leading-[1] tight">
                Najnovije
                <br />
                <span className="text-mute">u ponudi</span>
              </h2>
            </Reveal>
            <Reveal delay={0.05} className="mt-[3rem] md:mt-0">
              <p className="text-[2rem] md:text-24 font-medium leading-[1.4] md:leading-[1.3] tight-2">
                Pogledajte nekretnine koje su upravo stigle u našu ponudu – stanovi, kuće i apartmani širom Sarajeva.
              </p>
              <div className="mt-[3.4rem] md:mt-[1.6rem]">
                <Pill href="/nekretnine/">Sve nekretnine</Pill>
              </div>
            </Reveal>
          </div>
          <div className="mt-[5rem] md:mt-[6.5rem]">
            {latest.map((p) => (
              <Reveal key={p.slug} as="article" className="grid border-t border-ink/10 py-[0] md:grid-cols-[34.7rem_1fr] md:gap-x-[3.5rem] md:py-[1.5rem]">
                <Link
                  href={`/nekretnine/${p.slug}/`}
                  className="order-1 md:order-2 -mx-[2rem] md:mx-0 block aspect-[380/260] md:aspect-[732/338] overflow-hidden"
                >
                  <Photo
                    base={p.images[0]}
                    alt={p.title}
                    sizes="(min-width:768px) 50vw, 100vw"
                    className="h-full w-full object-cover transition-transform duration-[1.2s] ease-[var(--ease-find)] hover:scale-[1.04]"
                  />
                </Link>
                <div className="order-2 md:order-1 flex flex-col pt-[3.6rem] pb-[6rem] md:py-0">
                  <time dateTime={p.date} className="text-[1.5rem] md:text-15 font-medium">
                    {formatDate(p.date)}
                  </time>
                  <Link href={`/nekretnine/${p.slug}/`} className="mt-[3.6rem] md:mt-auto">
                    <h3 className="text-[2.3rem] md:text-33 font-medium leading-[1.15] tight-2 hover:text-ink/70 transition-colors">
                      {p.title}
                    </h3>
                  </Link>
                  <p className="mt-[1.6rem] md:mt-[1.2rem] text-[1.6rem] md:text-12 font-medium leading-[1.5]">
                    {placeLabel(p)} · {formatPrice(p)}
                  </p>
                  <div className="mt-[3.4rem] md:mt-auto md:pt-[2.4rem]">
                    <Pill href={`/nekretnine/${p.slug}/`} variant="outline" className="!border-ink/20">
                      Detaljnije
                    </Pill>
                  </div>
                </div>
              </Reveal>
            ))}
            <div className="border-t border-ink/10" />
          </div>
        </div>
      </section>

      {/* CTA — "Find You. We'll Help You Get There." */}
      <section
        className="relative flex h-[55rem] md:h-[45rem] items-center bg-cover bg-center"
        style={{
          backgroundImage:
            'linear-gradient(rgba(21,23,23,0.45),rgba(21,23,23,0.45)), image-set(url(/img/nekretnine/sarajevo-waves-5/04-m.jpg) 1x, url(/img/nekretnine/sarajevo-waves-5/04.jpg) 2x)',
        }}
      >
        <div className="mx-auto flex w-full md:w-[67rem] max-w-[1920px] flex-col items-center px-[2.5rem] text-center text-white">
          <Reveal>
            <h2 className="text-[4rem] md:text-54 font-medium leading-[1.05] tight">
              Zakažite termin <span className="text-white/60">za svoju nekretninu.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1} className="mt-[3rem] md:mt-[1.9rem]">
            <Pill href="/kontakt/#upit" variant="light">
              Zakažite termin
            </Pill>
          </Reveal>
        </div>
      </section>

      {/* Izdvojene lokacije — "Featured neighborhoods" */}
      <section className="bg-white pt-[4rem] pb-[6rem] md:pt-[2rem] md:pb-[3rem]">
        <div className="wrap gutter">
          <div className="flex flex-col gap-[1.6rem] md:flex-row md:items-end md:justify-between">
            <h2 className="text-[2.6rem] md:text-30 font-semibold text-ink tight-2 leading-[1.15]">
              Izdvojene lokacije širom Sarajeva
            </h2>
            <Link href="/neighborhoods/" className="text-[1.4rem] md:text-12 font-normal text-ink underline underline-offset-2">
              Istražite sve lokacije →
            </Link>
          </div>
          <div className="mt-[3rem] md:mt-[1rem] grid gap-[3rem] md:grid-cols-3 md:gap-[1.6rem]">
            {strip.map((a) => (
              <div key={a.key}>
                <h3 className="text-[1.6rem] md:text-15 font-semibold text-ink">{a.name}</h3>
                <ul className="mt-[1.2rem] md:mt-[0.6rem] grid gap-[1rem] md:gap-[0.5rem]">
                  {neighborhoodsOf(a.key, all)
                    .slice(0, 4)
                    .map((n) => (
                      <li key={n.name}>
                        <Link
                          href={`/search/?lokacija=${encodeURIComponent(a.key)}&q=${encodeURIComponent(n.name)}`}
                          className="text-[1.4rem] md:text-12 font-normal text-ink underline underline-offset-2 hover:text-ink/60"
                        >
                          {n.name}
                        </Link>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
      <span className="sr-only">{site.tagline}</span>
    </>
  );
}
