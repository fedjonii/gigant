-- Gigant Nekretnine — Supabase schema (Postgres)
-- Run in Supabase → SQL Editor, then `npm run seed:supabase` to import the current listings.

create table if not exists public.properties (
  id            bigint primary key,
  slug          text unique not null,
  title         text not null,
  date          date not null default current_date,
  status        text not null check (status in ('prodaja', 'iznajmljivanje')),
  type          text not null check (type in ('stan', 'kuca', 'apartman', 'poslovni')),
  category      text,                        -- Novogradnja / Stara gradnja / U izgradnji
  municipality  text not null,               -- općina / area used by the location filter
  neighborhood  text not null,               -- naselje / address shown on the listing
  price         integer,                     -- KM; null = cijena na upit
  price_text    text,
  area          numeric,                     -- m²
  rooms         integer,
  bedrooms      integer,
  baths         integer,
  garages       integer,
  floor         text,
  year_built    integer,
  ceiling       text,
  amenities     text[] not null default '{}',
  description   text[] not null default '{}',-- one paragraph per element
  lat           double precision not null,
  lng           double precision not null,
  coords_approx boolean not null default true,
  images        text[] not null default '{}',-- base paths or full URLs without .jpg (see README)
  videos        text[] not null default '{}',
  source        text,
  published     boolean not null default true,
  updated_at    timestamptz not null default now()
);

create index if not exists properties_status_idx on public.properties (status);
create index if not exists properties_municipality_idx on public.properties (municipality);
create index if not exists properties_type_idx on public.properties (type);

create table if not exists public.agents (
  slug       text primary key,
  name       text not null,
  role       text not null,
  experience text,
  email      text,
  phone      text,
  photo      text,
  bio        text,
  sort       integer not null default 0
);

create table if not exists public.inquiries (
  id         bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name       text not null,
  phone      text,
  email      text,
  topic      text,
  property   text,
  message    text
);

alter table public.properties enable row level security;
alter table public.agents     enable row level security;
alter table public.inquiries  enable row level security;

-- Anyone may read published listings and the team.
create policy "public read properties" on public.properties for select using (published);
create policy "public read agents"     on public.agents     for select using (true);
-- Visitors may only insert inquiries, never read them.
create policy "public insert inquiries" on public.inquiries for insert with check (true);
