# FIND reference → Gigant page and interaction map

The reference packages live under `../Gigant-reference-inputs/`. Their `PROCITAJ-ME.md` files identify each screenshot and GIF. FIND informs hierarchy and interaction patterns; the page styling, language, logo, photography and content remain Gigant's.

| FIND reference | Gigant screen | How to open it | Interaction carried into Gigant |
|---|---|---|---|
| `01-naslovnica.jpg` + `stranice/01-naslovnica.gif` | `/` | Logo or browser root | Full-height property-photo opening, concise headline, single offer CTA, search form, scroll reveal for featured listings, services and contact. |
| `02-pretraga-mapa.jpg` + `stranice/02-pretraga-mapa.gif` | `/nekretnine` | Header → Ponuda; homepage → Pogledaj ponudu | Search by keyword/location; filter by location, sale/rent, property type/category, price, area, rooms and bathrooms; sort; switch map/list; clear filters. The map reports when source coordinates are unavailable. |
| `03-naselja.jpg` + `stranice/03-naselja.gif` | `/naselja` | Header → Naselja | Reveal location cards while scrolling; each card opens the corresponding location detail. Current choices mirror Gigant's WordPress location terms. |
| `04-detalj-naselja.jpg` + `stranice/04-detalj-naselja.gif` | `/naselja/[slug]` | Naselja → select a location | Location hero and breadcrumb; open catalog with that location filter prefilled. |
| `05-agenti.jpg` + `stranice/05-agenti.gif` | `/agenti` | Header → Agenti | Editorial team page with scroll reveal and a direct route to contact. Source has no verified individual agent contact records, so contact uses Gigant's general address. |
| `06-usluge.jpg` + `stranice/06-usluge.gif` | `/usluge` | Header → O Gigantu → Usluge; homepage → Otkrijte usluge | Service overview and direct inquiry CTA; content reveals as it enters the viewport. |
| `07-o-nama.jpg` + `stranice/07-o-nama.gif` | `/o-nama` | Header → O Gigantu → O nama | Brand story and contact/offer links, with scroll reveal. |
| `08-pridruzi-se.jpg` + `stranice/08-pridruzi-se.gif` | `/pridruzi-se` | Header → O Gigantu → Pridružite se timu | Team introduction and email CTA; no unverified job vacancies are shown. |
| `09-blog.jpg` + `stranice/09-blog.gif` | `/blog` | Header → O Gigantu → Savjeti i vodiči | Editorial article cards; selecting a card opens its article. |
| `10-detalj-oglasa.jpg` + `stranice/10-detalj-oglasa.gif` | `/nekretnine/[slug]` | Catalog → listing card | Photo gallery with thumbnails, lightbox, previous/next and keyboard controls; facts, description, source listing and inquiry email. |
| `11-blog-clanak.jpg` + `stranice/11-blog-clanak.gif` | `/blog/[slug]` | Blog → article card | Article contents links scroll to sections; related offer/contact actions remain available. |
| `12-press.jpg` + `stranice/12-press.gif` | `/press` | Header → O Gigantu → Za medije | Media contact CTA and scroll reveal; no press assets are claimed until Gigant supplies them. |

## Menus and catalog states

- `header-join-otvoren.jpg` / `meni-Join.gif` → desktop **O Gigantu** menu → Pridružite se timu; mobile menu lists the same route.
- `header-paperwork-otvoren.jpg` / `meni-Paperwork.gif` → **O Gigantu → Usluge**, with the existing contact path available for a specific inquiry.
- `header-resources-otvoren.jpg` / `meni-Resources.gif` → **O Gigantu → Savjeti i vodiči** and **Za medije**.
- `header-about-otvoren.jpg` / `meni-About.gif` → **O Gigantu → O nama**, Agenti, and Pridružite se timu.
- `search-filter-prodaja-najam.jpg` / `filter-prodaja-najam.gif` → catalog status selector; the values follow Gigant's source labels `Prodaja` and `Iznajmljivanje`.
- `search-filter-kategorija.jpg` / `filter-kategorija.gif` → catalog category selector (`Novogradnja`, `Stara gradnja`, `U izgradnji`); property type has a separate control.
- `search-filter-naselja.jpg` / `filter-naselja.gif` → location selector, using Gigant's current WordPress terms.
- `search-filter-cijena.jpg` / `filter-cijena.gif` → minimum/maximum price inputs.
- `search-filter-sobe-kupatila.jpg` / `filter-sobe-kupatila.gif` → minimum bedroom and bathroom choices.
- `search-filter-sortiranje.jpg` / `filter-sortiranje.gif` → newest, oldest, price low-to-high, price high-to-low, and largest area.
- `search-lista.jpg` / `mapa-lista.gif` → persistent map/list toggle. A map marker is not fabricated when the listing source has no coordinates.

`dodatni-primjeri/01-naslovnica.gif`, `02-header.gif` and `03-katalog.gif` guide the hero load, compact scroll header and results-view transition. Page GIFs guide section order and reveal behavior, not exact timing.

## Data and local setup

The catalog reads from Supabase. When it is not configured, Gigant shows an explicit empty/error state instead of fabricated listings. `scripts/sync-wordpress.mjs` imports published property records from the public Gigant WordPress REST API after server-side Supabase credentials are configured. The public API currently exposes 26 property records and these taxonomies: sale/rent (`Prodaja`, `Iznajmljivanje`), type (`Apartman`, `Kuća`, `Poslovni prostor`, `Zemlja`), categories (`Novogradnja`, `Stara gradnja`, `U izgradnji`) and Sarajevo-area locations.

Copy `.env.example` to `.env.local`, then set the Supabase project URL and anon key. Set `SUPABASE_SERVICE_ROLE_KEY` only for the server-side import script; never expose it in a browser variable. Apply the migration under `supabase/migrations/`, then run `npm run sync:listings` to import listings.
