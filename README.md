# Gigant nekretnine

Next.js App Router project for Gigant property listings. The initial setup includes the Supabase table/search API and an importer for Gigant's public WordPress listings.

## Data source

The source is `https://gigant.ba/wp-json/wp/v2/property`. It is a public WordPress REST endpoint. At setup time it reported 26 published properties and exposed listing title, description, permalink, image gallery, price and area through the `meta_box` field. The importer keeps source IDs and URLs so records can be refreshed without duplicates.

## Local setup

1. Copy `.env.example` to `.env.local`. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` from Supabase Project Settings → API. Keep the service role key private; it is used only by the importer.
2. Apply `supabase/migrations/20261122000000_create_properties.sql` in the Supabase SQL editor or with the Supabase CLI.
3. Run `npm run sync:listings` to import/update the public listings.
4. Run `npm run dev` and search through `/api/properties?q=Otoka&minPrice=100000&maxArea=80`. Supported filters are `q`, `location`, `type`, `status`, `minPrice`, `maxPrice`, `minArea`, `maxArea`, `page`, and `perPage` (maximum 48).

The service role key is only used by the server-side importer and must never use a `NEXT_PUBLIC_` variable. Public reads use the anon key and the table's read policy. The frontend follows the extracted reference screenshots and GIFs; a separate `DESIGN_SPEC.md` was not included.

## Pages and preview

The reference screenshots and interaction GIFs from both shared FIND archives are extracted to `/Users/fedaslomovic/OpenBot/Shared/Gigant-reference-inputs`. Their structure informed the Gigant-branded home page, shared navigation, search/catalog with filters and map/list switch, listing details, and related editorial pages. The catalog and detail pages display an explicit empty state until Supabase is configured and listings are synchronized.

Run `npm run dev` and open [http://localhost:3000](http://localhost:3000). Main routes: `/`, `/nekretnine`, `/nekretnine/[slug]`, `/naselja`, `/agenti`, `/usluge`, `/o-nama`, `/pridruzi-se`, `/blog`, and `/kontakt`.
