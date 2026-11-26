# Gigant Nekretnine — web stranica

Redizajn stranice gigant.ba u stilu FIND Real Estate. Next.js 16 (App Router) + TypeScript + Tailwind CSS v4 + Framer Motion, izvezeno kao statična stranica (`out/`).

## Pokretanje

```bash
npm install
npm run build     # gradi statičnu stranicu u out/
npm run dev       # lokalni razvoj na http://localhost:3000
```

## Objava na Vercel

1. Postavite folder `app/` u Git repozitorij (GitHub/GitLab) i uvezite ga na vercel.com → *Add New Project*.
2. Framework: **Next.js** (automatski). Build command `npm run build`, output se izvozi u `out/` (već podešeno u `next.config.mjs`).
3. U *Settings → Environment Variables* dodajte vrijednosti iz `.env.example` koje želite uključiti.
4. Povežite domenu gigant.ba u *Settings → Domains*.

Postojeća gigant.ba stranica nije mijenjana.

## Kinematski uvod (video)

Uvod na početnoj stranici prikazuje snimak `sarajevo hd.mov` (original na Desktopu ostaje netaknut).
Skrolanjem nadolje video ide naprijed, nagore unazad, a kada skrolanje stane, kadar stoji.
Web verzije su u `public/video/` (napravljene s FFmpeg-om, ključni kadar na svakih 10 kadrova radi glatkog premotavanja):
`sarajevo-1600.mp4` (desktop, 9,8 MB), `sarajevo-960.mp4` (telefon, 3,4 MB), `sarajevo-1600.webm` (rezerva) i početni kadar kao `.jpg`.
Za korisnike koji su u sistemu uključili smanjeno kretanje prikazuje se samo prvi kadar.

## Gigant asistent (Pronađite nekretninu)

Dugme „Pronađite nekretninu“ otvara prozor: kontakt (opcionalno, uz pristanak) → tri pitanja (budžet, lokacija, broj soba) → razgovor s rezultatima.
Nekretnine se UVIJEK biraju iz stvarne ponude (`src/lib/search/match.ts`); budžet se nikad ne prekoračuje, a osobine koje oglas ne navodi
označene su kao „nije navedeno u oglasu“. „Prikaži sve pronađene“ otvara `/search/?ids=…` s istim nekretninama.

**Bez AI ključa** asistent radi kao standardna pretraga (pravila u `src/lib/search/parse.ts`) i to jasno piše u prozoru.
**S AI-jem:** u Vercel postavkama dodajte `NEXT_PUBLIC_AI_ENABLED=1` i `ANTHROPIC_API_KEY` (plaćeni servis — uključite tek kada odobrite trošak).
AI samo tumači razgovor u strukturirane kriterije (`src/app/api/ai-search/route.api.ts`); nikad ne vraća nekretnine ni cijene.
Ograničenja troška: `AI_DAILY_LIMIT` (dnevno), `AI_RATE_PER_IP` (po posjetiocu u 10 min), model po zadanom `claude-haiku-5-5`.

Builds:
- `npm run build` → statična stranica u `out/` (bez AI endpointa)
- `npm run build:server` → Next.js server build za Vercel (uključuje `/api/ai-search/`); `vercel.json` ga već koristi.

**Obavijesti o novim nekretninama:** nude se tek nakon rezultata i traže izričit pristanak (kvačica). Šalju se preko `NEXT_PUBLIC_FORM_ENDPOINT`;
bez njega se otvara pripremljen e-mail prema info@gigant.ba. SMS nije uključen (treba odabrati i odobriti plaćenog pružatelja).
Odjava: dugme „Odjava od obavijesti“ u razgovoru.

**Mapa:** Mapa / Satelit / Hibrid, Street View (s Google ključem unutar mape, inače u Google Maps), prikaz preko cijelog ekrana,
„Google Maps ↗“, kartica odabrane nekretnine i grupisanje bliskih oznaka (Google). Lokacije su približne (centar naselja) i tako su označene.

## Varijable okruženja

| Varijabla | Gdje se koristi | Bez nje |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | kanonski linkovi, sitemap, dijeljenje | `https://gigant.ba` |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | Google Maps na pretrazi, detaljima, kontaktu | OpenStreetMap mapa |
| `NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID` | stil mape (opcionalno) | standardni stil |
| `NEXT_PUBLIC_FORM_ENDPOINT` | slanje obrazaca (npr. Formspree) | otvara email program prema info@gigant.ba |
| `NEXT_PUBLIC_INSTAGRAM_URL`, `NEXT_PUBLIC_FACEBOOK_URL` | linkovi na profile | linkovi se ne prikazuju |
| `INSTAGRAM_ACCESS_TOKEN` | Instagram objave (čita se samo pri buildu) | prikazuju se fotografije iz ponude |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY` | nekretnine iz Supabase baze (samo pri buildu) | `src/data/properties.json` |
| `SUPABASE_SERVICE_ROLE_KEY` | samo za `npm run seed:supabase` na vašem računaru | — |

`NEXT_PUBLIC_*` vrijednosti završavaju u pregledniku — zato Google Maps ključ ograničite na vašu domenu. Instagram token i Supabase ključevi čitaju se samo za vrijeme builda i nikad ne dolaze do posjetioca.

## Podaci

- `src/data/properties.json` — 26 nekretnina preuzetih s gigant.ba (naslovi, cijene, kvadrature, opisi, fotografije, datum objave).
- `src/lib/agents.ts` — tim s gigant.ba; fotografija Jasmina Šarića je lokalna fotografija visoke rezolucije.
- `src/lib/site.ts` — kontakt, adresa, registarski brojevi, usluge.
- `public/img/nekretnine/<slug>/NN.jpg` (1600 px) i `NN-m.jpg` (760 px) — optimizovane fotografije.

**Mapa:** svaka mapa ima prekidač *Mapa / Satelit* i dugme *Street View*. S Google Maps ključem koriste se Googleov satelitski prikaz (hybrid) i Street View unutar mape (u ključu omogućite *Maps JavaScript API*; Street View je dio istog API-ja). Bez ključa satelit dolazi s Esri World Imagery, a Street View otvara Google Maps u novoj kartici.

**Lokacije na mapi su približne** (centar naselja), jer na gigant.ba nisu unesene stvarne koordinate. Tačne koordinate upišite u `lat`/`lng` (ili u Supabase) i postavite `coordsApprox: false`.

### Supabase

1. U Supabase → SQL Editor pokrenite `supabase/schema.sql`.
2. `SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... npm run seed:supabase` uvozi trenutne nekretnine.
3. Na Vercelu dodajte `SUPABASE_URL` i `SUPABASE_ANON_KEY`; svaki novi build čita nekretnine iz baze. Za automatsko osvježavanje dodajte Vercel *Deploy Hook* i pozovite ga iz Supabase webhooka.

## Stranice

| Putanja | Sadržaj |
|---|---|
| `/` | Početna |
| `/search/` | Napredna pretraga s mapom (lokacija, prodaja/najam, cijena, vrsta, sobe, površina; filteri u URL-u) |
| `/nekretnine/` | Sve nekretnine |
| `/nekretnine/prodaja/` | Na prodaju |
| `/nekretnine/iznajmljivanje/` | Za iznajmljivanje |
| `/nekretnine/<slug>/` | Detalji: galerija, video, mapa, upit, WhatsApp/Viber, slične nekretnine |
| `/neighborhoods/` | Lokacije |
| `/agents/` | Naš tim |
| `/join/` | Saradnja za vlasnike (prodaja/najam, obrazac) |
| `/o-nama/` | O nama, usluge, Instagram, privatnost |
| `/kontakt/` | Kontakt, obrazac, mapa ureda |

## Za provjeru s vlasnikom

- *Trosoban apartman Bjelašnica* na gigant.ba ima cijenu 4.500 KM, a u opisu „Akcijska cijena: 226.200 KM“.
- *Trosoban stan sa garažom Bulevar* ima cijenu 1.501 KM i nema opis.
- Tri nekretnine nemaju upisanu cijenu — prikazuju „Cijena na upit“.
- U opisima se pojavljuju i registarski brojevi „Registar 136/2022“ i „FMT 178/2026“, a u podnožju gigant.ba „146/2022“ i „178/2025“ (korištene su vrijednosti iz podnožja).
