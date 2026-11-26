-- Normalizirana općina i verifikovane koordinate (samo vrijednosti unutar okvira Sarajeva).
alter table public.properties add column if not exists location_area text;
alter table public.properties add column if not exists latitude double precision;
alter table public.properties add column if not exists longitude double precision;
create index if not exists properties_location_area_idx on public.properties(location_area);
create index if not exists properties_type_idx on public.properties(property_type);
create index if not exists properties_status_idx on public.properties(listing_status);
