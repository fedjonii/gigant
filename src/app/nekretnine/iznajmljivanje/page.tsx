import type { Metadata } from 'next';
import SearchView from '@/components/search/SearchView';
import { getProperties } from '@/lib/properties';

export const metadata: Metadata = {
  title: 'Nekretnine za iznajmljivanje',
  description: 'Stanovi, kuće i poslovni prostori za iznajmljivanje u Sarajevu – mjesečne cijene u KM, ponuda Gigant Nekretnina.',
  alternates: { canonical: '/nekretnine/iznajmljivanje/' },
};

export default async function RentPage() {
  const all = await getProperties();
  return (
    <SearchView
      all={all}
      preset={{ status: 'iznajmljivanje' }}
      defaultView="list"
      heading="Nekretnine za iznajmljivanje"
      intro="Stanovi, kuće i poslovni prostori za iznajmljivanje u Sarajevu. Cijene su mjesečne, u KM."
    />
  );
}
