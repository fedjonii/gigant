import type { Metadata, Viewport } from 'next';
import { Instrument_Sans, Lora } from 'next/font/google';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CookieBanner from '@/components/CookieBanner';
import MotionArm from '@/components/MotionArm';
import Finder from '@/components/finder/Finder';
import { site } from '@/lib/site';
import './globals.css';

const instrument = Instrument_Sans({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-instrument',
  display: 'swap',
});

const lora = Lora({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500'],
  variable: '--font-lora',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} | Prodaja i iznajmljivanje nekretnina u Sarajevu`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  keywords: [
    'nekretnine Sarajevo',
    'stanovi na prodaju',
    'iznajmljivanje stanova',
    'kuće na prodaju',
    'poslovni prostor',
    'agencija za nekretnine',
    'Ilidža',
    'Novi Grad',
    'Stari Grad',
  ],
  openGraph: {
    type: 'website',
    locale: 'bs_BA',
    siteName: site.name,
    title: `${site.name} – ${site.tagline}`,
    description: site.description,
    images: [{ url: '/img/nekretnine/stan-otok/00.jpg', width: 1600, height: 1200, alt: 'Pogled na Sarajevo' }],
  },
  icons: { icon: '/icon.png', apple: '/icon.png' },
  alternates: { canonical: '/' },
};

export const viewport: Viewport = {
  themeColor: '#151717',
  width: 'device-width',
  initialScale: 1,
};

const orgLd = {
  '@context': 'https://schema.org',
  '@type': 'RealEstateAgent',
  name: site.name,
  url: site.url,
  logo: `${site.url}/img/logo-gigant.png`,
  image: `${site.url}/img/nekretnine/stan-otok/00.jpg`,
  telephone: site.phone,
  email: site.email,
  address: {
    '@type': 'PostalAddress',
    streetAddress: site.address,
    postalCode: '71000',
    addressLocality: 'Sarajevo',
    addressCountry: 'BA',
  },
  areaServed: 'Sarajevo',
  sameAs: [site.instagram, site.facebook].filter(Boolean),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bs" className={`${instrument.variable} ${lora.variable}`}>
      <body>
        <a
          href="#sadrzaj"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-white focus:px-4 focus:py-2"
        >
          Preskoči na sadržaj
        </a>
        <Header />
        <main id="sadrzaj">{children}</main>
        <Footer />
        <CookieBanner />
        <MotionArm />
        <Finder />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgLd) }} />
      </body>
    </html>
  );
}
