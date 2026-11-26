export type PropertyStatus = 'prodaja' | 'iznajmljivanje';
export type PropertyType = 'stan' | 'kuca' | 'apartman' | 'poslovni';

/** One listing. Mirrors the `properties` table in supabase/schema.sql. */
export interface Property {
  id: number;
  slug: string;
  title: string;
  date: string; // YYYY-MM-DD, publication date on gigant.ba
  status: PropertyStatus;
  type: PropertyType;
  category: string | null; // Novogradnja / Stara gradnja
  municipality: string; // općina / area used for filtering
  neighborhood: string; // naselje / address shown on the listing
  price: number | null; // KM; null = cijena na upit
  priceText: string | null;
  area: number | null; // m²
  rooms: number | null; // ukupno soba
  bedrooms: number | null; // sobe (spavaće)
  baths: number | null;
  garages: number | null;
  floor: string | null;
  yearBuilt: number | null;
  ceiling: string | null;
  amenities: string[];
  description: string[];
  lat: number;
  lng: number;
  coordsApprox: boolean; // true = neighbourhood centre, not the exact address
  images: string[]; // base paths without extension: `${base}.jpg` (1600w) and `${base}-m.jpg` (760w)
  videos: string[];
  source: string; // original listing URL on gigant.ba
}

export interface Agent {
  slug: string;
  name: string;
  role: string;
  experience: string;
  email: string;
  phone?: string;
  photo: string;
  bio: string;
}
