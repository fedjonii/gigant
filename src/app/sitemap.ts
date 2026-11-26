import type { MetadataRoute } from 'next';
import { getProperties } from '@/lib/properties';
import { site } from '@/lib/site';

export const dynamic = 'force-static';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const all = await getProperties();
  const pages = ['', 'search/', 'nekretnine/', 'nekretnine/prodaja/', 'nekretnine/iznajmljivanje/', 'neighborhoods/', 'agents/', 'join/', 'o-nama/', 'kontakt/'];
  return [
    ...pages.map((p) => ({ url: `${site.url}/${p}`, changeFrequency: 'weekly' as const, priority: p ? 0.7 : 1 })),
    ...all.map((p) => ({ url: `${site.url}/nekretnine/${p.slug}/`, lastModified: p.date, changeFrequency: 'weekly' as const, priority: 0.8 })),
  ];
}
