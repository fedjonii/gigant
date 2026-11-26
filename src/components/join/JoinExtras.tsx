import Reveal from '../Reveal';
import CountUp from '../CountUp';
import PropertyMap from '../map/PropertyMap';
import { Photo, Pill } from '../ui';
import { Calendar, Expand, Mail, Phone, Pin, SearchIcon, Send, Sliders } from '../icons';
import { agents } from '@/lib/agents';
import { site } from '@/lib/site';

/*
  The lower half of the owner page, laid out like FIND's join page (ownership text + checklist,
  amenities grid, figures band, offices) but filled only with Gigant's real services, numbers and office.
*/

const checklist = [
  'Procjena vrijednosti nekretnine',
  'Savjetovanje o cijeni i pripremi',
  'Fotografije i oglašavanje ponude',
  'Obilasci s provjerenim kupcima',
  'Uknjižba i priprema za kredit',
  'Povezivanje i prevođenje računa',
];

const tiles: ({ kind: 'icon'; title: string; text: string; Icon: typeof Calendar } | { kind: 'photo'; base: string })[] = [
  { kind: 'icon', title: 'Procjena nekretnine', text: 'Realna vrijednost prije izlaska na tržište.', Icon: SearchIcon },
  { kind: 'icon', title: 'Savjetovanje', text: 'Cijena, priprema i pravi trenutak za prodaju ili najam.', Icon: Sliders },
  { kind: 'photo', base: '/img/nekretnine/sarajevo-waves-5/04' },
  { kind: 'icon', title: 'Fotografije i oglas', text: 'Vaša nekretnina predstavljena u najboljem svjetlu.', Icon: Expand },
  { kind: 'photo', base: '/img/nekretnine/stan-otok/00' },
  { kind: 'icon', title: 'Obilasci', text: 'Organizujemo i vodimo obilaske sa zainteresovanim kupcima.', Icon: Calendar },
  { kind: 'icon', title: 'Pregovori i ugovor', text: 'Uz vas smo do potpisa i predaje ključeva.', Icon: Send },
  { kind: 'photo', base: '/img/nekretnine/kuca-zabrdje/03' },
  { kind: 'icon', title: 'Uknjižba i kredit', text: 'Pomoć oko uknjižbe i pripreme dokumentacije za kredit.', Icon: Pin },
  { kind: 'icon', title: 'Prevođenje računa', text: 'Računi i režije prelaze na novog vlasnika bez komplikacija.', Icon: Mail },
  { kind: 'photo', base: '/img/nekretnine/apartman-trebevic/11' },
  { kind: 'icon', title: 'Uvijek dostupni', text: `Pozovite ${site.phone} ili pišite na WhatsApp i Viber.`, Icon: Phone },
];

export default function JoinExtras({ listings, areas }: { listings: number; areas: number }) {
  const years = Math.max(...agents.map((a) => parseInt(a.experience, 10) || 0));
  return (
    <>
      {/* "Agent Ownership" → selling with Gigant */}
      <section className="wrap gutter section-y split">
        <Reveal>
          <h2 className="text-[4.4rem] md:text-54 font-medium leading-[1] tight">
            Od procjene
            <br />
            <span className="text-mute">do ključeva</span>
          </h2>
          <div className="mt-[3rem] md:mt-[2.2rem] flex flex-wrap gap-[1rem] md:gap-[0.6rem]">
            <Pill href="#prijava">Pošaljite nekretninu</Pill>
            <Pill href={site.phoneHref} variant="outline">
              Pozovite nas
            </Pill>
          </div>
        </Reveal>
        <Reveal delay={0.06} className="mt-[4rem] md:mt-0">
          <p className="text-[1.7rem] md:text-18 font-medium leading-[1.55] tight-2">
            Kada nam povjerite nekretninu, vodimo cijeli proces umjesto vas. {site.about} {site.mission}
          </p>
          <ul className="mt-[3rem] md:mt-[2.2rem] grid gap-x-[1.6rem] border-t border-black/10 md:grid-cols-2">
            {checklist.map((c) => (
              <li key={c} className="flex items-center gap-[1rem] md:gap-[0.6rem] border-b border-black/10 py-[1.6rem] md:py-[0.9rem] text-[1.5rem] md:text-13 font-medium">
                <span aria-hidden className="text-gold">✓</span>
                {c}
              </li>
            ))}
          </ul>
          <div className="-mx-[2rem] md:mx-0 mt-[4rem] md:mt-[3rem] aspect-[380/240] md:aspect-[732/300] overflow-hidden kenburns">
            <Photo base="/img/nekretnine/sarajevo-waves-5/06" alt="Dnevni boravak stana u kompleksu Sarajevo Waves" sizes="(min-width:768px) 52vw, 100vw" className="h-full w-full object-cover" />
          </div>
        </Reveal>
      </section>

      {/* "Agent Amenities" → what owners get */}
      <section className="wrap gutter pb-[6rem] md:pb-[7.5rem]">
        <Reveal>
          <h2 className="text-[4.4rem] md:text-54 font-medium leading-[1] tight">
            Šta dobijate <span className="text-mute">uz Gigant</span>
          </h2>
          <p className="mt-[1.6rem] md:mt-[1rem] text-[1.5rem] md:text-13 font-medium text-ink/70">
            Usluge koje dobijate kada prodajete ili izdajete nekretninu s nama.
          </p>
        </Reveal>
        <div className="mt-[3rem] md:mt-[2.6rem] grid grid-cols-2 md:grid-cols-4 border-l border-t border-black/10">
          {tiles.map((t, i) => (
            <Reveal key={i} delay={(i % 4) * 0.05} className="border-b border-r border-black/10 aspect-square md:aspect-[322/250] overflow-hidden">
              {t.kind === 'photo' ? (
                <Photo base={t.base} alt="" sizes="(min-width:768px) 22vw, 50vw" className="h-full w-full object-cover transition-transform duration-[1.2s] ease-[var(--ease-find)] hover:scale-105" />
              ) : (
                <div className="group flex h-full flex-col p-[1.8rem] md:p-[1.6rem] transition-colors duration-300 hover:bg-paper">
                  <t.Icon className="size-[2.2rem] md:size-[1.3rem] transition-transform duration-500 group-hover:-translate-y-[0.2rem]" />
                  <p className="mt-auto text-[1.5rem] md:text-15 font-semibold tight-2">{t.title}</p>
                  <p className="mt-[0.6rem] md:mt-[0.4rem] text-[1.25rem] md:text-12 font-medium leading-[1.45] text-ink/65">{t.text}</p>
                </div>
              )}
            </Reveal>
          ))}
        </div>
      </section>

      {/* "We're always growing!" → Gigant in numbers (all computed from the site's own data) */}
      <section
        className="relative bg-ink bg-cover bg-center text-white"
        style={{
          backgroundImage:
            'linear-gradient(rgba(21,23,23,0.72),rgba(21,23,23,0.72)), image-set(url(/img/nekretnine/stan-otok/00-m.jpg) 1x, url(/img/nekretnine/stan-otok/00.jpg) 2x)',
        }}
      >
        <div className="wrap gutter section-y">
          <Reveal className="text-center">
            <h2 className="text-[4.4rem] md:text-54 font-medium leading-[1] tight">
              <span className="text-white/60">Gigant</span> u brojkama
            </h2>
            <div className="mt-[2.4rem] md:mt-[1.6rem] flex justify-center gap-[1rem] md:gap-[0.6rem]">
              <Pill href="#prijava" variant="light">
                Pošaljite nekretninu
              </Pill>
              <Pill href="/nekretnine/" variant="outline-light">
                Pogledajte ponudu
              </Pill>
            </div>
          </Reveal>
          <div className="mt-[5rem] md:mt-[5rem] grid gap-[4rem] md:grid-cols-2 md:gap-x-[4rem] md:gap-y-[3.4rem] md:max-w-[56rem]">
            {[
              [listings, 'nekretnina u ponudi'],
              [areas, 'naselja u kojima imamo ponudu'],
              [agents.length, 'agenata u timu'],
              [years, 'godina iskustva na tržištu'],
            ].map(([n, l]) => (
              <Reveal key={l as string}>
                <p className="text-[8rem] md:text-[6.4rem] font-normal leading-none tight">
                  <CountUp value={n as number} />
                  {l === 'godina iskustva na tržištu' ? '+' : ''}
                </p>
                <p className="mt-[1rem] md:mt-[0.6rem] text-[1.5rem] md:text-13 font-medium text-white/75">{l}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* "Our Offices" → the Sarajevo office */}
      <section className="wrap gutter section-y">
        <div className="flex flex-col gap-[2rem] md:flex-row md:items-end md:justify-between">
          <Reveal>
            <h2 className="text-[4.4rem] md:text-54 font-medium leading-[1] tight">
              <span className="text-mute">Naš</span> ured
            </h2>
          </Reveal>
          <Reveal className="text-[1.5rem] md:text-15 font-medium md:text-right">
            <span className="text-ink/55">Svratite na razgovor o vašoj nekretnini.</span>
            <br />
            <a href={site.mapsLink} target="_blank" rel="noopener" className="ulink">
              {site.address}, {site.city}
            </a>
          </Reveal>
        </div>
        <div className="mt-[3rem] md:mt-[2.6rem] grid gap-[1.6rem] md:grid-cols-[1fr_27rem] md:gap-[1.2rem]">
          <Reveal>
            <PropertyMap
              points={[{ slug: 'ured', title: 'Gigant Nekretnine', lat: site.office.lat, lng: site.office.lng, label: 'Gigant', href: site.mapsLink }]}
              single
              zoom={15}
              className="h-[34rem] md:h-[26rem]"
            />
          </Reveal>
          <Reveal delay={0.06} className="flex flex-col bg-paper p-[2.6rem] md:p-[2rem]">
            <p className="text-[2.2rem] md:text-24 font-medium tight-2">Sarajevo – sjedište</p>
            <p className="mt-[1rem] md:mt-[0.6rem] text-[1.5rem] md:text-13 font-medium text-ink/70 leading-[1.6]">
              {site.address}
              <br />
              {site.city}
            </p>
            <div className="mt-[2rem] md:mt-[1.4rem] grid gap-[0.6rem] text-[1.5rem] md:text-13 font-medium">
              <a href={site.phoneHref} className="ulink w-fit">{site.phone}</a>
              <a href={site.emailHref} className="ulink w-fit">{site.email}</a>
            </div>
            <div className="mt-auto pt-[2.4rem]">
              <Pill href={site.mapsLink} variant="dark" target="_blank" rel="noopener">
                Upute za dolazak
              </Pill>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
