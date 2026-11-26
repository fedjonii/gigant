export function EmptyListings({ compact = false }: { compact?: boolean }) {
  return <div className={`empty-listings ${compact ? "empty-listings-compact" : ""}`}><div className="empty-mark" aria-hidden="true">⌂</div><div><span className="eyebrow">PONUDA SE USKORO PRIKAZUJE</span><h3>Oglasi čekaju povezivanje baze.</h3><p>Gigantova pretraga i izvor oglasa su pripremljeni. Kada Supabase bude povezan i oglasi sinhronizovani, rezultati će se prikazati ovdje.</p></div><a href="mailto:info@gigant.ba">Kontaktirajte Gigant <span>↗</span></a></div>;
}
