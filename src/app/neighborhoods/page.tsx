import type { Metadata } from 'next';
import Link from 'next/link';
import Reveal from '@/components/Reveal';
import CountUp from '@/components/CountUp';
import { Photo } from '@/components/ui';
import { ArrowDown } from '@/components/icons';
import { getProperties } from '@/lib/properties';
import { areas, countIn, neighborhoodsOf } from '@/lib/locations';
import { agents } from '@/lib/agents';
import { plural } from '@/lib/format';

export const metadata: Metadata = {
  title: 'Lokacije',
  description:
    'Naselja u kojima Gigant Nekretnine ima ponudu: Ilidža, Novi Grad, Centar, Stari Grad, Novo Sarajevo, Bjelašnica i Trebević.',
  alternates: { canonical: '/neighborhoods/' },
};

const nekretnina = (n: number) => `${n} ${plural(n, 'nekretnina', 'nekretnine', 'nekretnina')}`;

export default async function NeighborhoodsPage() {
  const all = await getProperties();
  const hoods = new Map<string, { name: string; area: string; count: number; image: string }>();
  all.forEach((p) => {
    const k = `${p.municipality}|${p.neighborhood}`;
    const h = hoods.get(k);
    if (h) h.count++;
    else hoods.set(k, { name: p.neighborhood, area: p.municipality, count: 1, image: p.images[0] });
  });
  const busiest = [...hoods.values()].sort((a, b) => b.count - a.count).slice(0, 8);
  const activeAreas = areas.filter((a) => countIn(a.key, all) > 0);
  const regions = (['Sarajevo', 'Planine'] as const).map((r) => ({
    name: r === 'Sarajevo' ? 'Kanton Sarajevo' : 'Planine',
    list: activeAreas.filter((a) => a.region === r),
  }));
  const mosaic = [
    '/img/nekretnine/stan-otok/00',
    '/img/nekretnine/stan-sarajevo-waves-ilidza/00',
    '/img/nekretnine/sarajevo-waves-5/06',
    '/img/nekretnine/kuca-zabrdje/03',
    '/img/nekretnine/apartman-trebevic/11',
    '/img/nekretnine/kuca-pehlivanusa/00',
  ];

  return (
    <div className="pt-[8.4rem] md:pt-[3.93rem]">
      <section className="pt-[4rem] pb-[8rem]">
        <div className="wrap gutter">
          {/* Hero */}
          <div className="grid gap-[4rem] md:gap-[2rem] lg:grid-cols-[39rem_1fr] lg:gap-[3.4rem] lg:items-center">
            <header className="max-w-[110rem] md:max-w-[55rem]">
              <Reveal>
                <p className="text-[1.3rem] md:text-[0.78rem] tracking-[0.18em] uppercase text-ink/60 font-medium">Lokacije</p>
                <h1 className="mt-[1.2rem] md:mt-[0.8rem] text-[4.4rem] md:text-[4.8rem] font-bold leading-[0.95] tracking-[-0.06em]">
                  Mjesta koja s ponosom zovemo domom.
                </h1>
                <p className="mt-[2.4rem] md:mt-[1.8rem] text-[1.5rem] md:text-[1.2rem] font-medium leading-[1.5] tight-2">
                  Gigant agenti žive i rade u Sarajevu. Ovo su naselja koja najbolje poznajemo i u kojima trenutno imamo ponudu –
                  kratak izbor za svako mjesto, a ne imenik.
                </p>
                <a
                  href="#lokacije"
                  className="mt-[2.4rem] md:mt-[1.8rem] inline-flex h-[4.6rem] md:h-[2.27rem] items-center gap-[0.6rem] rounded-pill bg-ink px-[2rem] md:px-[1.2rem] text-[1.5rem] md:text-[0.78rem] font-semibold text-white"
                >
                  Istražite lokacije <ArrowDown className="size-[1.6rem] md:size-[0.9rem]" />
                </a>
              </Reveal>
            </header>
            <Reveal delay={0.1} className="grid grid-cols-2 auto-rows-[10.4rem] md:grid-cols-3 md:grid-rows-[repeat(3,9rem)] md:auto-rows-auto gap-[0.6rem]">
              {mosaic.map((b, i) => (
                <div key={b} className={`overflow-hidden rounded-[0.5rem] ${i === 0 ? 'col-span-2 row-span-2' : i === 5 ? 'hidden' : i >= 3 ? 'hidden md:block' : ''}`}>
                  <Photo base={b} alt="" sizes="(min-width:768px) 30vw, 50vw" className="h-full w-full object-cover" />
                </div>
              ))}
            </Reveal>
          </div>

          {/* Stats — computed from the live listings */}
          <Reveal className="mt-[5rem] md:mt-[4rem] grid grid-cols-2 gap-y-[3rem] md:grid-cols-4 rounded-[0.6rem] bg-ink px-[2.6rem] py-[3rem] md:px-[2.3rem] md:py-[2.3rem] text-white">
            {[
              [all.length, 'Nekretnina u ponudi'],
              [all.filter((p) => p.status === 'prodaja').length, 'Na prodaju'],
              [new Set(all.map((p) => p.neighborhood)).size, 'Naselja'],
              [agents.length, 'Gigant agenata'],
            ].map(([n, l]) => (
              <div key={l as string}>
                <p className="text-[4.6rem] md:text-[3.2rem] font-bold leading-none tracking-[-0.06em]"><CountUp value={n as number} /></p>
                <p className="mt-[0.8rem] md:mt-[0.5rem] text-[1.3rem] md:text-[0.75rem] font-medium">{l}</p>
              </div>
            ))}
          </Reveal>

          {/* Busiest neighbourhoods — a sideways row like FIND's */}
          <section className="mt-[6rem] md:mt-[5rem]">
            <h2 className="text-[2.8rem] md:text-[2.2rem] font-semibold tracking-[-0.04em] leading-[1.1]">Gdje imamo najviše ponude</h2>
            <p className="mt-[0.8rem] md:mt-[0.4rem] text-[1.5rem] md:text-[0.9rem] text-ink/65 font-medium">
              Naselja s najviše aktivnih Gigant nekretnina.
            </p>
            <div className="-mx-[2.5rem] md:mx-0 mt-[2.6rem] md:mt-[1.8rem] flex gap-[1.6rem] md:gap-[1.2rem] overflow-x-auto snap-x snap-mandatory px-[2.5rem] md:px-0 pb-[0.6rem] no-scrollbar">
              {busiest.map((h) => (
                <Link
                  key={`${h.area}-${h.name}`}
                  href={`/search/?lokacija=${encodeURIComponent(h.area)}&q=${encodeURIComponent(h.name)}`}
                  className="group block w-[26rem] md:w-[calc((100%-2.4rem)/2.65)] lg:w-[calc((100%-3.6rem)/4)] shrink-0 snap-start overflow-hidden rounded-[0.6rem] border border-black/10 bg-white transition-shadow hover:shadow-[0_12px_30px_rgba(0,0,0,0.08)]"
                >
                  <div className="aspect-[307/190] overflow-hidden">
                    {h.image && (
                      <Photo
                        base={h.image}
                        alt={h.name}
                        sizes="(min-width:768px) 22vw, 70vw"
                        className="h-full w-full object-cover transition-transform duration-[1.1s] ease-[var(--ease-find)] group-hover:scale-105"
                      />
                    )}
                  </div>
                  <div className="px-[1.8rem] py-[1.6rem] md:px-[1.25rem] md:py-[1.1rem]">
                    <p className="text-[1.1rem] md:text-[0.65rem] uppercase tracking-[0.16em] text-ink/60">{h.area}</p>
                    <p className="text-[2rem] md:text-[1.3rem] font-semibold tracking-[-0.03em]">{h.name}</p>
                    <p className="mt-[0.4rem] md:mt-[0.3rem] text-[1.3rem] md:text-[0.72rem] font-semibold">{nekretnina(h.count)} u ponudi</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* Areas */}
          <div id="lokacije" className="scroll-mt-[6rem]">
            {regions.map((r) => (
              <div key={r.name} className="mt-[7rem] md:mt-[6rem]">
                <h2 className="text-[2.8rem] md:text-[2.2rem] font-semibold tracking-[-0.04em]">{r.name}</h2>
                <div className="mt-[2rem] md:mt-[1.3rem] grid gap-[2rem] md:grid-cols-2 lg:grid-cols-3 md:gap-[1.2rem]">
                  {r.list.map((a, i) => (
                    <Reveal
                      key={a.key}
                      as="article"
                      delay={(i % 3) * 0.06}
                      className="overflow-hidden rounded-[0.6rem] border border-black/10 bg-white px-[2.5rem] py-[3rem] md:p-[2rem]"
                    >
                      <div className="-mx-[2.5rem] -mt-[3rem] md:-mx-[2rem] md:-mt-[2rem] aspect-[417/277] overflow-hidden">
                        <Photo base={a.cover} alt={a.name} sizes="(min-width:768px) 30vw, 100vw" className="h-full w-full object-cover" />
                      </div>
                      <h3 className="mt-[3rem] md:mt-[2rem] text-[2.8rem] md:text-[1.8rem] font-semibold tracking-[-0.04em]">{a.name}</h3>
                      <p className="mt-[0.8rem] md:mt-[0.6rem] text-[1.5rem] md:text-[0.9rem] font-medium leading-[1.45]">{a.blurb}</p>
                      <ul className="mt-[1.6rem] md:mt-[1rem] flex flex-wrap gap-[0.6rem] md:gap-[0.4rem]">
                        {neighborhoodsOf(a.key, all).map((n) => (
                          <li key={n.name}>
                            <Link
                              href={`/search/?lokacija=${encodeURIComponent(a.key)}&q=${encodeURIComponent(n.name)}`}
                              className="inline-block rounded-pill bg-paper px-[1.2rem] md:px-[0.7rem] py-[0.5rem] md:py-[0.3rem] text-[1.25rem] md:text-[0.72rem] font-medium hover:bg-ink hover:text-white transition-colors"
                            >
                              {n.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                      <Link
                        href={`/search/?lokacija=${encodeURIComponent(a.key)}`}
                        className="mt-[2rem] md:mt-[1.4rem] inline-block text-[1.4rem] md:text-[0.78rem] font-semibold"
                      >
                        {a.name}: {nekretnina(countIn(a.key, all))} →
                      </Link>
                    </Reveal>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
