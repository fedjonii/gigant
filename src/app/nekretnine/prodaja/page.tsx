import type { Metadata } from 'next';
import SearchView from '@/components/search/SearchView';
import { getProperties } from '@/lib/properties';

export const metadata: Metadata = {
  title: 'Nekretnine na prodaju',
  description: 'Stanovi, kuće, apartmani i poslovni prostori na prodaju u Sarajevu – ponuda Gigant Nekretnina s cijenama u KM.',
  alternates: { canonical: '/nekretnine/prodaja/' },
};

export default async function SalePage() {
  const all = await getProperties();
  return (
    <SearchView
      all={all}
      preset={{ status: 'prodaja' }}
      defaultView="list"
      heading="Nekretnine na prodaju"
      intro="Stanovi, kuće, apartmani i poslovni prostori na prodaju – od garsonjera na Stupu do porodičnih kuća u Starom Gradu."
    />
  );
}
