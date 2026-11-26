import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Gallery from '@/components/Gallery';
import InquiryForm from '@/components/InquiryForm';
import ContactButtons from '@/components/ContactButtons';
import PropertyCard from '@/components/PropertyCard';
import PropertyMap from '@/components/map/PropertyMap';
import Reveal from '@/components/Reveal';
import { Pin } from '@/components/icons';
import { getProperties, getProperty, relatedTo } from '@/lib/properties';
import { formatArea, formatDate, formatPrice, placeLabel, STATUS_LABEL, TYPE_LABEL } from '@/lib/format';
import { agents } from '@/lib/agents';
import { site } from '@/lib/site';

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getProperties()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProperty(slug);
  if (!p) return {};
  const desc = `${STATUS_LABEL[p.status]} · ${TYPE_LABEL[p.type]} · ${formatArea(p.area)} · ${placeLabel(p)} · ${formatPrice(p)}. ${
    p.description.find((d) => d.length > 50) ?? ''
  }`.slice(0, 300);
  return {
    title: `${p.title} – ${formatPrice(p)}`,
    description: desc,
    alternates: { canonical: `/nekretnine/${p.slug}/` },
    openGraph: {
      type: 'article',
      title: `${p.title} | ${site.name}`,
      description: desc,
      images: p.images[0] ? [{ url: `${p.images[0]}.jpg`, alt: p.title }] : undefined,
    },
  };
}

export default async function PropertyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const all = await getProperties();
  const p = all.find((x) => x.slug === slug);
  if (!p) notFound();
  const related = relatedTo(p, all, 4);
  const ceo = agents[0];
  const msg = `Pozdrav, zanima me nekretnina "${p.title}" (${formatPrice(p)}) – ${site.url}/nekretnine/${p.slug}/`;

  const facts: [string, string][] = (
    [
      ['Cijena', formatPrice(p)],
      ['Status', STATUS_LABEL[p.status]],
      ['Vrsta', TYPE_LABEL[p.type]],
      ['Površina', formatArea(p.area)],
      ['Ukupno soba', p.rooms ? String(p.rooms) : ''],
      ['Sobe', p.bedrooms ? String(p.bedrooms) : ''],
      ['Kupatila', p.baths ? String(p.baths) : ''],
      ['Sprat', p.floor ?? ''],
      ['Garaža', p.garages != null ? String(p.garages) : ''],
      ['Godina izgradnje', p.yearBuilt ? String(p.yearBuilt) : ''],
      ['Visina stropa', p.ceiling ?? ''],
      ['Kategorija', p.category ?? ''],
      ['Lokacija', placeLabel(p)],
    ] as [string, string][]
  ).filter(([, v]) => v);

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    name: p.title,
    url: `${site.url}/nekretnine/${p.slug}/`,
    datePosted: p.date,
    image: p.images.slice(0, 6).map((i) => `${site.url}${i}.jpg`),
    description: p.description.slice(0, 4).join(' '),
    offers: {
      '@type': 'Offer',
      priceCurrency: 'BAM',
      ...(p.price != null ? { price: p.price } : {}),
      businessFunction: p.status === 'prodaja' ? 'http://purl.org/goodrelations/v1#Sell' : 'http://purl.org/goodrelations/v1#LeaseOut',
      seller: { '@type': 'RealEstateAgent', name: site.name, telephone: site.phone },
    },
    about: {
      '@type': p.type === 'kuca' ? 'House' : p.type === 'poslovni' ? 'Place' : 'Apartment',
      ...(p.area ? { floorSize: { '@type': 'QuantitativeValue', value: p.area, unitCode: 'MTK' } } : {}),
      ...(p.rooms ? { numberOfRooms: p.rooms } : {}),
      address: { '@type': 'PostalAddress', addressLocality: p.neighborhood, addressRegion: p.municipality, addressCountry: 'BA' },
    },
  };

  return (
    <article className="wrap gutter pt-[10.4rem] md:pt-[5.4rem] pb-[6rem] md:pb-[6rem]">
      <nav aria-label="Putanja" className="text-[1.3rem] md:text-12 font-medium text-ink/55">
        <Link href="/nekretnine/" className="hover:text-ink">
          Nekretnine
        </Link>
        <span className="mx-[0.6rem]">/</span>
        <Link href={p.status === 'prodaja' ? '/nekretnine/prodaja/' : '/nekretnine/iznajmljivanje/'} className="hover:text-ink">
          {STATUS_LABEL[p.status]}
        </Link>
        <span className="mx-[0.6rem]">/</span>
        <span className="text-ink">{p.title}</span>
      </nav>

      <header className="mt-[2rem] md:mt-[1.4rem] mb-[2.6rem] md:mb-[1.8rem] flex flex-col gap-[2rem] md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-[3.6rem] md:text-54 font-medium leading-[1.02] tight max-w-[52rem]">{p.title}</h1>
          <p className="mt-[1.2rem] md:mt-[0.8rem] flex items-center gap-[0.5rem] text-[1.6rem] md:text-15 font-medium text-ink/70">
            <Pin className="size-[1.8rem] md:size-[1.1rem]" /> {placeLabel(p)}
          </p>
        </div>
        <div className="md:text-right">
          <span className="inline-block rounded-pill bg-paper px-[1.2rem] md:px-[0.8rem] py-[0.4rem] md:py-[0.2rem] text-[1.3rem] md:text-12 font-semibold">
            {STATUS_LABEL[p.status]}
          </span>
          <p className="mt-[0.8rem] md:mt-[0.5rem] text-[3.2rem] md:text-42 font-semibold tight leading-none">{formatPrice(p)}</p>
        </div>
      </header>

      {p.images.length > 0 && <Gallery images={p.images} videos={p.videos} title={p.title} />}

      <div className="mt-[5rem] md:mt-[4rem] grid gap-[5rem] md:grid-cols-[1fr_27rem] md:gap-[5rem]">
        <div>
          <Reveal>
            <h2 className="text-[2.6rem] md:text-24 font-semibold tight-2">Detalji</h2>
            <dl className="mt-[2rem] md:mt-[1.2rem] grid grid-cols-2 md:grid-cols-3 border-t border-black/10">
              {facts.map(([k, v]) => (
                <div key={k} className="border-b border-black/10 py-[1.6rem] md:py-[0.9rem] pr-[1rem]">
                  <dt className="text-[1.3rem] md:text-12 font-medium text-ink/50">{k}</dt>
                  <dd className="mt-[0.3rem] md:mt-[0.15rem] text-[1.7rem] md:text-18 font-medium tight-2">{v}</dd>
                </div>
              ))}
            </dl>
          </Reveal>

          {p.description.length > 0 && (
            <Reveal className="mt-[5rem] md:mt-[3.6rem]">
              <h2 className="text-[2.6rem] md:text-24 font-semibold tight-2">Opis nekretnine</h2>
              <div className="mt-[2rem] md:mt-[1.2rem] grid gap-[1rem] md:gap-[0.6rem] text-[1.6rem] md:text-15 leading-[1.6] font-normal text-ink/85 max-w-[46rem]">
                {p.description.map((d, i) => (
                  <p key={i}>{d}</p>
                ))}
              </div>
            </Reveal>
          )}

          {p.amenities.length > 0 && (
            <Reveal className="mt-[4rem] md:mt-[3rem]">
              <h2 className="text-[2.6rem] md:text-24 font-semibold tight-2">Osobine</h2>
              <ul className="mt-[1.6rem] md:mt-[1rem] flex flex-wrap gap-[0.8rem] md:gap-[0.5rem]">
                {p.amenities.map((a) => (
                  <li key={a} className="rounded-pill bg-paper px-[1.4rem] md:px-[0.8rem] py-[0.6rem] md:py-[0.3rem] text-[1.4rem] md:text-12 font-medium">
                    {a}
                  </li>
                ))}
              </ul>
            </Reveal>
          )}

          <Reveal className="mt-[5rem] md:mt-[3.6rem]">
            <h2 id="lokacija" className="scroll-mt-[7rem] text-[2.6rem] md:text-24 font-semibold tight-2">Lokacija</h2>
            <p className="mt-[0.8rem] md:mt-[0.4rem] text-[1.4rem] md:text-13 text-ink/55 font-medium">
              {placeLabel(p)} · prikazan je približan položaj naselja, tačnu adresu dobijate od agenta.
            </p>
            <PropertyMap
              points={[
                { slug: p.slug, title: p.neighborhood || p.municipality, lat: p.lat, lng: p.lng, label: formatPrice(p), href: '#', approx: p.coordsApprox },
              ]}
              single
              zoom={14}
              className="mt-[1.6rem] md:mt-[1rem] h-[34rem] md:h-[24rem]"
            />
          </Reveal>

          <p className="mt-[3rem] md:mt-[2rem] text-[1.3rem] md:text-12 text-ink/45 font-medium">
            Objavljeno {formatDate(p.date)} · Šifra nekretnine {p.id}
          </p>
        </div>

        <aside>
          <div className="md:sticky md:top-[5.4rem] border border-black/10 p-[2.6rem] md:p-[1.8rem]">
            <div className="flex items-center gap-[1.4rem] md:gap-[0.9rem]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={ceo.photo} alt={ceo.name} className="size-[6.4rem] md:size-[3.8rem] rounded-full object-cover object-[50%_20%]" />
              <div>
                <p className="text-[1.8rem] md:text-18 font-semibold tight-2">{ceo.name}</p>
                <p className="text-[1.3rem] md:text-12 font-medium text-ink/55">{site.name}</p>
              </div>
            </div>
            <p className="mt-[2rem] md:mt-[1.2rem] text-[1.5rem] md:text-13 font-medium text-ink/70">
              Zainteresovani ste? Zakažite obilazak ili postavite pitanje – odgovaramo brzo.
            </p>
            <div className="mt-[2rem] md:mt-[1.2rem]">
              <ContactButtons message={msg} />
            </div>
            <div className="mt-[2.6rem] md:mt-[1.6rem] border-t border-black/10 pt-[2.6rem] md:pt-[1.4rem]">
              <p className="mb-[1.4rem] md:mb-[0.6rem] text-[1.6rem] md:text-15 font-semibold">Pošaljite upit</p>
              <InquiryForm subject="Upit za nekretninu" property={p.title} />
            </div>
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="mt-[7rem] md:mt-[6rem] border-t border-black/10 pt-[5rem] md:pt-[3.6rem]">
          <div className="flex items-end justify-between">
            <h2 className="text-[3.4rem] md:text-42 font-medium tight leading-none">
              Slične <span className="text-mute">nekretnine</span>
            </h2>
            <Link href="/nekretnine/" className="hidden md:inline text-13 font-medium underline underline-offset-2">
              Sve nekretnine →
            </Link>
          </div>
          <div className="mt-[3rem] md:mt-[2rem] grid gap-y-[4rem] md:grid-cols-4 md:gap-x-[1.2rem]">
            {related.map((r) => (
              <PropertyCard key={r.slug} p={r} />
            ))}
          </div>
        </section>
      )}

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </article>
  );
}
