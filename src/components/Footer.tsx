import Link from 'next/link';
import { site } from '@/lib/site';
import { Logo } from './ui';
import Newsletter from './Newsletter';

export default function Footer() {
  const social = [
    site.instagram && { label: 'Instagram', href: site.instagram },
    site.facebook && { label: 'Facebook', href: site.facebook },
    { label: 'WhatsApp', href: site.whatsapp },
    { label: 'Viber', href: site.viber },
  ].filter(Boolean) as { label: string; href: string }[];

  return (
    <footer className="bg-ink text-white">
      <div className="wrap gutter pt-[6rem] pb-[3rem] md:pt-[5.5rem] md:pb-[2.2rem]">
        <div className="grid gap-y-[5rem] md:grid-cols-[42.3rem_1fr_auto] md:gap-x-[4rem]">
          <div>
            <h2 className="text-[2.6rem] md:text-24 font-medium tight-2">Obavijesti o novim nekretninama</h2>
            <Newsletter />
            <dl className="mt-[3rem] md:mt-[5rem] grid gap-[2rem] md:grid-cols-3 md:gap-[1.5rem] text-[1.6rem] md:text-15">
              <div>
                <dt className="text-white/40 text-[1.3rem] md:text-12 mb-[0.4rem]">Sjedište</dt>
                <dd>
                  <a href={site.mapsLink} target="_blank" rel="noopener" className="ulink">
                    {site.address}, {site.city}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-white/40 text-[1.3rem] md:text-12 mb-[0.4rem]">Pišite nam</dt>
                <dd>
                  <a href={site.emailHref} className="ulink">
                    {site.email}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-white/40 text-[1.3rem] md:text-12 mb-[0.4rem]">Pozovite nas</dt>
                <dd>
                  <a href={site.phoneHref} className="ulink">
                    {site.phone}
                  </a>
                </dd>
              </div>
            </dl>
          </div>

          <ul className="grid gap-[0.9rem] md:gap-[0.55rem] text-[2.6rem] md:text-24 font-medium tight-2 md:justify-self-end">
            {[
              ['Pretraga', '/search/'],
              ['Nekretnine', '/nekretnine/'],
              ['Agenti', '/agents/'],
              ['Saradnja', '/join/'],
              ['O nama', '/o-nama/'],
              ['Kontakt', '/kontakt/'],
            ].map(([l, h]) => (
              <li key={h}>
                <Link href={h} className="ulink">
                  {l}
                </Link>
              </li>
            ))}
          </ul>

          <ul className="grid content-start gap-[1rem] md:gap-[0.9rem] text-[1.6rem] md:text-15 md:min-w-[9rem]">
            {social.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noopener" className="ulink">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <Logo white className="mt-[6rem] md:mt-[6.5rem] w-full md:w-[47.8rem] h-auto" />

        <div className="mt-[3rem] md:mt-[2.4rem] flex flex-col gap-[1.2rem] md:flex-row md:flex-wrap md:items-center md:gap-x-[1.5rem] md:gap-y-[0.5rem] text-[1.3rem] md:text-12 text-white-40">
          {site.registry.map((r) => (
            <span key={r}>{r}</span>
          ))}
          <Link href="/o-nama/#privatnost" className="hover:text-white transition-colors">
            Privatnost
          </Link>
          <span className="md:ml-auto">© {new Date().getFullYear()} {site.name}. Sva prava zadržana.</span>
        </div>
      </div>
    </footer>
  );
}
