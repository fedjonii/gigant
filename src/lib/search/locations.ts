/*
  Location vocabulary for the property finder.
  - Places that appear in the catalogue come from the listing data itself.
  - A few well-known Sarajevo neighbourhoods are mapped to their municipality so that a
    request like "na Kovačima" can be answered honestly ("nema ponude na Kovačima,
    ali ima u Starom Gradu") — this is general geography, no listings are derived from it.
  Patterns work on lower-case text without diacritics and cover common Bosnian case endings.
*/

export const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/đ/g, 'dj')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

export interface Place {
  name: string; // display name, as in the data
  municipality: string; // municipality / area it belongs to
  re: RegExp; // matcher on normalized text
}

const P = (name: string, municipality: string, re: RegExp): Place => ({ name, municipality, re });

/** Municipalities / areas used in the catalogue (plus Vogošća and Hadžići, which currently have no listings). */
export const MUNICIPALITIES: Place[] = [
  P('Centar', 'Centar', /\b(centar|centru|centra|centrom)\b/),
  P('Stari Grad', 'Stari Grad', /\bstar(i|og|om)\s+grad(a|u|om)?\b/),
  P('Novi Grad', 'Novi Grad', /\bnov(i|og|om)\s+grad(a|u|om)?\b/),
  P('Novo Sarajevo', 'Novo Sarajevo', /\bnov(o|og|om)\s+sarajev(o|a|u|om)\b/),
  P('Ilidža', 'Ilidža', /\bilidz\w*/),
  P('Bjelašnica', 'Bjelašnica', /\bbjelasnic\w*/),
  P('Trebević', 'Trebević', /\btrebevic\w*/),
  P('Vogošća', 'Vogošća', /\bvogosc\w*/),
  P('Hadžići', 'Hadžići', /\bhadzic\w*/),
];

/** Neighbourhoods with Gigant listings (names exactly as in the data) */
export const CATALOGUE_PLACES: Place[] = [
  P('Otoka', 'Novi Grad', /\boto(ka|ci|ku|kom|ke)\b/),
  P('Alipašino polje', 'Novi Grad', /\balipasin\w*\s+polj\w*/),
  P('Novo Mojmilo', 'Novi Grad', /\bmojmil\w*/),
  P('Zabrđe', 'Novi Grad', /\bzabrdj\w*|\bzabrd\w*/),
  P('Stup', 'Ilidža', /\bstup(u|a|om)?\b/),
  P('Osjek Ilidža', 'Ilidža', /\bosjek\w*|\bosijek\w*/),
  P('Barska 59', 'Ilidža', /\bwaves\b|\bbarsk\w*/),
  P('Bulevar', 'Ilidža', /\bbulevar\w*/),
  P('Mostarsko raskršće', 'Ilidža', /\bmostarsk\w*\s+raskrs\w*/),
  P('Pehlivanuša', 'Centar', /\bpehlivanus\w*/),
  P('Breka', 'Centar', /\bbre(ka|ci|ke|kom)\b/),
  P('Ašikovac', 'Centar', /\basikov\w*/),
  P('Vratnik', 'Stari Grad', /\bvratnik\w*/),
  P('Baščaršija', 'Stari Grad', /\bbascarsij\w*/),
  P('Grbavica', 'Novo Sarajevo', /\bgrbavic\w*/),
];

/** Well-known neighbourhoods without current listings, mapped to their municipality */
export const GAZETTEER: Place[] = [
  P('Kovači', 'Stari Grad', /\bkovac(i|ima|a)\b/),
  P('Bistrik', 'Stari Grad', /\bbistrik\w*/),
  P('Marijin Dvor', 'Centar', /\bmarijin\w*\s+dvor\w*/),
  P('Koševo', 'Centar', /\bkosev\w*/),
  P('Ciglane', 'Centar', /\bciglan\w*/),
  P('Bjelave', 'Centar', /\bbjelav\w*/),
  P('Hrasno', 'Novo Sarajevo', /\bhrasn(o|a|u|om)\b/),
  P('Čengić Vila', 'Novo Sarajevo', /\bcengic\w*\s+vil\w*/),
  P('Dobrinja', 'Novi Grad', /\bdobrinj\w*/),
  P('Švrakino', 'Novi Grad', /\bsvrakin\w*/),
  P('Nedžarići', 'Novi Grad', /\bnedzaric\w*/),
  P('Hrasnica', 'Ilidža', /\bhrasnic\w*/),
  P('Butmir', 'Ilidža', /\bbutmir\w*/),
];

export const ALL_PLACES = [...CATALOGUE_PLACES, ...GAZETTEER, ...MUNICIPALITIES];

/** Places mentioned in free text (most specific first, no duplicates). */
export function findPlaces(text: string): Place[] {
  const t = norm(text);
  const hits: Place[] = [];
  for (const p of ALL_PLACES) {
    if (p.re.test(t) && !hits.some((h) => h.name === p.name)) hits.push(p);
  }
  // "Novo Sarajevo" also matches nothing else; "Novi Grad" vs "Novo Mojmilo" are distinct patterns.
  return hits;
}

/** Resolve a single location name (e.g. from the AI) to a known place. */
export function resolvePlace(name: string): Place | null {
  const n = norm(name).trim();
  return (
    ALL_PLACES.find((p) => norm(p.name) === n) ??
    ALL_PLACES.find((p) => p.re.test(n)) ??
    null
  );
}
