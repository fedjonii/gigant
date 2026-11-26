import type { Property, PropertyStatus, PropertyType } from './types';

export const STATUS_LABEL: Record<PropertyStatus, string> = {
  prodaja: 'Prodaja',
  iznajmljivanje: 'Iznajmljivanje',
};

export const TYPE_LABEL: Record<PropertyType, string> = {
  stan: 'Stan',
  kuca: 'Kuća',
  apartman: 'Apartman',
  poslovni: 'Poslovni prostor',
};

export const TYPE_PLURAL: Record<PropertyType, string> = {
  stan: 'Stanovi',
  kuca: 'Kuće',
  apartman: 'Apartmani',
  poslovni: 'Poslovni prostori',
};

export const thousands = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

export function formatPrice(p: Pick<Property, 'price' | 'status'>) {
  if (p.price == null) return 'Cijena na upit';
  return `${thousands(p.price)} KM${p.status === 'iznajmljivanje' ? ' / mj.' : ''}`;
}

export const formatArea = (a: number | null) => (a == null ? '' : `${String(a).replace('.', ',').replace(/,0$/, '')} m²`);

export function plural(n: number, one: string, few: string, many: string) {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
}

export const rooms = (n: number) => `${n} ${plural(n, 'soba', 'sobe', 'soba')}`;

export function formatDate(iso: string) {
  const [y, m, d] = iso.split('-');
  return `${d}.${m}.${y}.`;
}

export const placeLabel = (p: Pick<Property, 'neighborhood' | 'municipality'>) =>
  p.neighborhood && p.neighborhood !== p.municipality ? `${p.neighborhood}, ${p.municipality}` : p.municipality;

export const img = (base: string, size: 'm' | 'l' = 'l') => (size === 'm' ? `${base}-m.jpg` : `${base}.jpg`);
