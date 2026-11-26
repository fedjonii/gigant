import Link from "next/link";

export type Property = {
  id: number;
  slug: string;
  title: string;
  location: string | null;
  price: number | null;
  area_m2: number | null;
  property_type: string | null;
  listing_status?: string | null;
  rooms?: number | null;
  bedrooms?: number | null;
  bathrooms?: number | null;
  image_url: string | null;
  source_url: string;
  latitude?: number | null;
  longitude?: number | null;
};

export const formatPrice = (price: number | null) => price == null ? "Cijena na upit" : `${new Intl.NumberFormat("bs-BA").format(price)} KM`;

export function ListingCard({ item, index = 0 }: { item: Property; index?: number }) {
  return <Link className="property-card" href={`/nekretnine/${encodeURIComponent(item.slug)}`} style={{ animationDelay: `${index * 65}ms` }}>
    <div className="property-photo" style={item.image_url ? { backgroundImage: `url("${item.image_url}")` } : undefined}>
      {!item.image_url && <span className="photo-placeholder">G</span>}
      <span className="property-badge">{item.listing_status || item.property_type || "Nekretnina"}</span><span className="photo-open" aria-hidden="true">↗</span>
    </div>
    <div className="property-card-copy"><span className="property-location">{item.location || "Bosna i Hercegovina"}</span><h3>{item.title}</h3><div className="property-meta"><span>{item.property_type || "Nekretnina"}</span>{item.rooms ? <span>{item.rooms} soba</span> : null}{item.area_m2 ? <span>{item.area_m2} m²</span> : null}</div><div className="property-price"><b>{formatPrice(item.price)}</b><span>Detalji oglasa ↗</span></div></div>
  </Link>;
}
