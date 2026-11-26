create extension if not exists pg_trgm with schema extensions;

create table if not exists public.properties (
  id bigint primary key,
  slug text not null unique,
  title text not null,
  excerpt text not null default '',
  description text not null default '',
  source_url text not null,
  image_url text,
  gallery_urls text[] not null default '{}',
  listing_status text,
  property_type text,
  category text,
  location text,
  price numeric,
  area_m2 numeric,
  rooms numeric,
  bedrooms numeric,
  bathrooms numeric,
  floor text,
  source_created_at timestamptz,
  source_updated_at timestamptz,
  synced_at timestamptz not null default now(),
  search_document tsvector generated always as (
    to_tsvector('simple', coalesce(title, '') || ' ' || coalesce(excerpt, '') || ' ' || coalesce(description, '') || ' ' || coalesce(location, ''))
  ) stored
);

create index if not exists properties_search_idx on public.properties using gin(search_document);
create index if not exists properties_location_idx on public.properties(location);
create index if not exists properties_price_idx on public.properties(price);
create index if not exists properties_area_idx on public.properties(area_m2);
create index if not exists properties_updated_idx on public.properties(source_updated_at desc);

alter table public.properties enable row level security;
drop policy if exists "Published property listings are readable" on public.properties;
create policy "Published property listings are readable"
  on public.properties for select to anon, authenticated using (true);
