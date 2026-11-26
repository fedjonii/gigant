// Gigant Nekretnine — business details, taken from https://gigant.ba (footer and listings).
// Values that do not exist on the current site (Instagram/Facebook profile URLs) come from
// environment variables so they can be filled in without touching the code.

const phoneMain = '+387 61 391 301';
const phoneDuty = '+387 61 468 094';

const digits = (p: string) => p.replace(/[^\d]/g, '');

export const site = {
  name: 'Gigant Nekretnine',
  shortName: 'Gigant',
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'https://gigant.ba').replace(/\/$/, ''),
  tagline: 'Vaš prozor u svijet nekretnina',
  slogan: 'Mi ne nudimo samo prodaju – mi nudimo rezultat!',
  description:
    'Gigant Nekretnine – agencija za promet nekretnina u Sarajevu. Stanovi, kuće, apartmani i poslovni prostori za prodaju i iznajmljivanje.',
  phone: phoneMain,
  phoneHref: `tel:+${digits(phoneMain)}`,
  phoneDuty,
  phoneDutyHref: `tel:+${digits(phoneDuty)}`,
  email: 'info@gigant.ba',
  emailHref: 'mailto:info@gigant.ba',
  address: 'Džemala Bijedića 135',
  city: '71 000 Sarajevo',
  country: 'Bosna i Hercegovina',
  // Approximate position of the office (street-level estimate, not a surveyed point).
  office: { lat: 43.8526, lng: 18.3598 },
  mapsLink: 'https://www.google.com/maps/search/?api=1&query=D%C5%BEemala+Bijedi%C4%87a+135%2C+71000+Sarajevo',
  whatsapp: `https://wa.me/${digits(phoneMain)}`,
  viber: `viber://chat?number=%2B${digits(phoneMain)}`,
  instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL || '',
  facebook: process.env.NEXT_PUBLIC_FACEBOOK_URL || '',
  registry: [
    'Upisan u registar pod rednim brojem 146/2022.',
    'Upisan u Federalno ministarstvo pod rednim brojem 178/2025.',
  ],
  mission: 'Donosimo sigurnost i podršku klijentima u svakom koraku prodaje i kupovine.',
  vision: 'Postati vodeći simbol povjerenja i inovacije u sektoru nekretnina Bosne i Hercegovine.',
  about: 'Gigant nekretnine – stručnjaci u vođenju kroz proces prodaje i kupovine nekretnina.',
  specialization:
    'Naša agencija specijalizirana je za različite vrste nekretnina, kao što su stambene, poslovne ili industrijske nekretnine.',
  // "Pored prometa nekretnina, naš tim vam pruža:" (from Gigant's own listing texts)
  services: [
    'Savjetovanje',
    'Procjene nekretnina',
    'Povezivanje i prevođenje računa',
    'Uknjižbu i pripremu za kredit',
  ],
} as const;

export const whatsappMessage = (text: string) =>
  `${site.whatsapp}?text=${encodeURIComponent(text)}`;

export type NavItem = { label: string; href: string; children?: { label: string; href: string; note?: string }[] };

export const nav: NavItem[] = [
  { label: 'Pretraga', href: '/search/' },
  { label: 'Lokacije', href: '/neighborhoods/' },
  { label: 'Agenti', href: '/agents/' },
  {
    label: 'Saradnja',
    href: '/join/',
    children: [
      { label: 'Prodajte s Gigantom', href: '/join/', note: 'Vaša nekretnina u pravim rukama' },
      { label: 'Pošaljite nekretninu', href: '/join/#prijava', note: 'Obrazac za vlasnike' },
      { label: 'Zakažite termin', href: '/kontakt/#upit', note: 'Razgovor s agentom' },
    ],
  },
  {
    label: 'Nekretnine',
    href: '/nekretnine/',
    children: [
      { label: 'Sve nekretnine', href: '/nekretnine/' },
      { label: 'Prodaja', href: '/nekretnine/prodaja/' },
      { label: 'Iznajmljivanje', href: '/nekretnine/iznajmljivanje/' },
    ],
  },
  {
    label: 'Kategorije',
    href: '/search/',
    children: [
      { label: 'Stanovi', href: '/search/?tip=stan' },
      { label: 'Kuće', href: '/search/?tip=kuca' },
      { label: 'Apartmani', href: '/search/?tip=apartman' },
      { label: 'Poslovni prostori', href: '/search/?tip=poslovni' },
    ],
  },
  {
    label: 'O nama',
    href: '/o-nama/',
    children: [
      { label: 'O agenciji', href: '/o-nama/' },
      { label: 'Naš tim', href: '/agents/' },
      { label: 'Kontakt', href: '/kontakt/' },
    ],
  },
];
