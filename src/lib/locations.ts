import type { Property } from './types';

// Areas Gigant has listings in, grouped the way FIND groups its markets.
// Descriptions only state what the listings themselves say about each area.
export interface Area {
  key: string; // municipality value used in property data and in ?lokacija=
  name: string;
  region: 'Sarajevo' | 'Planine';
  blurb: string;
  cover: string; // image base path
}

export const areas: Area[] = [
  {
    key: 'Ilidža',
    name: 'Ilidža',
    region: 'Sarajevo',
    blurb: 'Stup, Osjek, Sarajevo Waves i Bulevar – novogradnja i porodični stanovi uz tramvaj.',
    cover: '/img/nekretnine/stan-sarajevo-waves-ilidza/00',
  },
  {
    key: 'Novi Grad',
    name: 'Novi Grad',
    region: 'Sarajevo',
    blurb: 'Otoka, Alipašino polje i Novo Mojmilo – visoke spratnosti, pogledi i dobra povezanost.',
    cover: '/img/nekretnine/stan-otok/00',
  },
  {
    key: 'Centar',
    name: 'Centar',
    region: 'Sarajevo',
    blurb: 'Breka, Ašikovac i Pehlivanuša – nekoliko minuta hoda do strogog centra.',
    cover: '/img/nekretnine/kuca-pehlivanusa/00',
  },
  {
    key: 'Stari Grad',
    name: 'Stari Grad',
    region: 'Sarajevo',
    blurb: 'Baščaršija, Vratnik i okolina Vijećnice – historijsko srce grada.',
    cover: '/img/nekretnine/kuca-sarajevo-stari-grad/01',
  },
  {
    key: 'Novo Sarajevo',
    name: 'Novo Sarajevo',
    region: 'Sarajevo',
    blurb: 'Grbavica – mirno i urbano naselje uz škole, vrtiće i trolejbus.',
    cover: '/img/nekretnine/dvoiposoban-stan-grbavica/01',
  },
  {
    key: 'Bjelašnica',
    name: 'Bjelašnica',
    region: 'Planine',
    blurb: 'Apartmani u blizini skijališta – za vlastiti odmor ili turistički najam.',
    cover: '/img/nekretnine/trosoban-apartman-bjelasnica/00',
  },
  {
    key: 'Trebević',
    name: 'Trebević',
    region: 'Planine',
    blurb: 'Brus – apartmani 15 minuta vožnje od Grbavice.',
    cover: '/img/nekretnine/apartman-trebevic/00',
  },
];

export function neighborhoodsOf(key: string, all: Property[]) {
  const set = new Map<string, number>();
  all
    .filter((p) => p.municipality === key)
    .forEach((p) => set.set(p.neighborhood, (set.get(p.neighborhood) ?? 0) + 1));
  return [...set.entries()].sort((a, b) => b[1] - a[1]).map(([name, count]) => ({ name, count }));
}

export const countIn = (key: string, all: Property[]) => all.filter((p) => p.municipality === key).length;
