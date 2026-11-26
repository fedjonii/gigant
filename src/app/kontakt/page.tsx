import type { Metadata } from 'next';
import ContactButtons from '@/components/ContactButtons';
import InquiryForm from '@/components/InquiryForm';
import InstagramFeed from '@/components/InstagramFeed';
import PropertyMap from '@/components/map/PropertyMap';
import Reveal from '@/components/Reveal';
import { getProperties } from '@/lib/properties';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Kontakt',
  description: `Kontaktirajte Gigant Nekretnine: ${site.phone}, ${site.email}, ${site.address}, ${site.city}. WhatsApp i Viber.`,
  alternates: { canonical: '/kontakt/' },
};

export default async function ContactPage() {
  const all = await getProperties();
  return (
    <div className="pt-[8.4rem] md:pt-[3.93rem]">
      <section className="wrap gutter pt-[5rem] md:pt-[6rem] text-center">
        <Reveal>
          <h1 className="text-[6.4rem] md:text-105 font-bold leading-none tracking-[-0.06em]">Kontakt</h1>
          <p className="mt-[2rem] md:mt-[1.6rem] text-[1.8rem] md:text-24 font-medium tight-2">
            Zakažite termin za nekretninu <span className="text-mute">ili nas jednostavno pozovite.</span>
          </p>
        </Reveal>
      </section>

      <section className="wrap gutter section-y split">
        <Reveal>
          <dl className="grid gap-[2.6rem] md:gap-[1.8rem]">
            {[
              ['Telefon', site.phone, site.phoneHref],
              ['Dežurni telefon', site.phoneDuty, site.phoneDutyHref],
              ['Email', site.email, site.emailHref],
              ['Adresa', `${site.address}, ${site.city}`, site.mapsLink],
            ].map(([k, v, h]) => (
              <div key={k} className="border-t border-black/10 pt-[1.4rem] md:pt-[1rem]">
                <dt className="text-[1.3rem] md:text-12 font-semibold text-ink/50">{k}</dt>
                <dd className="mt-[0.4rem] text-[2.2rem] md:text-24 font-medium tight-2">
                  <a href={h} className="ulink" {...(h.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {})}>
                    {v}
                  </a>
                </dd>
              </div>
            ))}
          </dl>
          <div className="mt-[3rem] md:mt-[2.2rem] max-w-[26rem]">
            <ContactButtons message="Pozdrav, imam upit za Gigant Nekretnine." />
          </div>
        </Reveal>
        <Reveal delay={0.05} className="mt-[5rem] md:mt-0">
          <div id="upit" className="scroll-mt-[6rem]">
            <h2 className="mb-[2.4rem] md:mb-[1.6rem] text-[3.2rem] md:text-33 font-medium tight leading-none">Pošaljite upit</h2>
            <InquiryForm subject="Upit s web stranice" properties={all.map((p) => ({ slug: p.slug, title: p.title }))} variant="paper" />
          </div>
        </Reveal>
      </section>

      <section className="wrap gutter">
        <Reveal>
          <PropertyMap
            points={[{ slug: 'ured', title: 'Gigant Nekretnine', lat: site.office.lat, lng: site.office.lng, label: 'Gigant', href: site.mapsLink, approx: true }]}
            single
            zoom={15}
            className="h-[40rem] md:h-[30rem]"
          />
          <p className="mt-[1rem] text-[1.3rem] md:text-12 text-ink/55 font-medium">
            {site.address}, {site.city} ·{' '}
            <a href={site.mapsLink} target="_blank" rel="noopener" className="underline underline-offset-2">
              Upute za dolazak
            </a>
          </p>
        </Reveal>
      </section>

      <InstagramFeed
        fallback={all.filter((p) => p.images[0]).slice(6, 12).map((p) => ({ href: `/nekretnine/${p.slug}/`, image: p.images[0], title: p.title }))}
      />
    </div>
  );
}
