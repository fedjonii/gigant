import type { Metadata } from 'next';
import SearchView from '@/components/search/SearchView';
import { getProperties } from '@/lib/properties';

export const metadata: Metadata = {
  title: 'Pretraga nekretnina',
  description:
    'Pretražite stanove, kuće, apartmane i poslovne prostore Gigant Nekretnina u Sarajevu – po lokaciji, cijeni, vrsti i broju soba, na mapi ili u listi.',
  alternates: { canonical: '/search/' },
};

export default async function SearchPage() {
  const all = await getProperties();
  return (
    <>
      <h1 className="sr-only">Pretraga nekretnina</h1>
      <SearchView all={all} defaultView="map" />
    </>
  );
}
