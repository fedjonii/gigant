export interface MapPoint {
  slug: string;
  title: string;
  lat: number;
  lng: number;
  label: string; // short price label shown on the pin
  href: string;
  image?: string;
  place?: string;
  /** true when the pin marks the neighbourhood, not the exact address */
  approx?: boolean;
}

export type MapType = 'roadmap' | 'satellite' | 'hybrid';

/** A request to open Street View at a position; `n` changes on every request. */
export interface StreetViewRequest {
  lat: number;
  lng: number;
  n: number;
}

export interface MapProps {
  points: MapPoint[];
  active?: string | null;
  onSelect?: (slug: string | null) => void;
  zoom?: number;
  className?: string;
  /** Office / single-location mode: one pin, no price label. */
  single?: boolean;
}

/** Extra props the shared toolbar passes down to the Google / Leaflet implementations. */
export interface MapImplProps extends MapProps {
  mapType?: MapType;
  streetView?: StreetViewRequest | null;
  onStreetViewChange?: (open: boolean, message?: string) => void;
}
