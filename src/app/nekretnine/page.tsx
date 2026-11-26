import type { Metadata } from 'next';
import SearchView from '@/components/search/SearchView';
import { getProperties } from '@/lib/properties';

export const metadata: Metadata = {
  title: 'Sve nekretnine',
  description: 'Kompletna ponuda Gigant Nekretnina: stanovi, kuće, apartmani i poslovni prostori na prodaju i za iznajmljivanje u Sarajevu.',
  alternates: { canonical: '/nekretnine/' },
};

export default async function AllPropertiesPage() {
  const all = await getProperties();
  return (
    <SearchView
      all={all}
      defaultView="list"
      heading="Sve nekretnine"
      intro="Kompletna ponuda Gigant Nekretnina – stanovi, kuće, apartmani i poslovni prostori na prodaju i za iznajmljivanje."
    />
  );
}
