import type { Criteria, FeatureKey, RoomsChoice } from './criteria';
import { findPlaces, norm } from './locations';
import type { PropertyType } from '../types';

/*
  Standard (rule-based) reading of a Bosnian request — used when the AI assistant is not configured,
  and clearly labelled as such in the interface. It recognises budget, buy/rent, location,
  property type, rooms, size and features that listings describe.
*/

function amount(raw: string, unit?: string): number | null {
  const cleaned = raw.replace(/\s/g, '');
  let n: number;
  if (/^\d{1,3}([.,]\d{3})+$/.test(cleaned)) n = Number(cleaned.replace(/[.,]/g, ''));
  else n = Number(cleaned.replace(',', '.'));
  if (!Number.isFinite(n)) return null;
  const u = (unit ?? '').toLowerCase();
  if (/^k$|^hilj/.test(u)) n *= 1000;
  if (/^mil|milion/.test(u)) n *= 1_000_000;
  return Math.round(n);
}

export interface ParseOutcome {
  criteria: Criteria;
  /** "jeftinije" without a number: lower the current maximum */
  cheaper: boolean;
  understood: boolean;
}

export function parseRequest(input: string): ParseOutcome {
  const t = norm(input);
  const c: Criteria = {};
  let cheaper = false;

  // Buy or rent
  if (/iznajm|najam|izdavanj|zakup|mjesecn|\/\s*mj|kirij|rent/.test(t)) c.status = 'iznajmljivanje';
  else if (/kupi|kupovin|kupujem|kupio|na prodaju|prodaj|investic/.test(t)) c.status = 'prodaja';

  // Budget: "do 250.000 KM", "max 1000", "ispod 300 hiljada", "do 250k", "od 100.000"
  const unitRe = '(k\\b|hilj\\w*|mil\\w*)?'; // "k" alone = thousands; the "k" of "KM" is not a unit
  const maxM = t.match(new RegExp(`(?:do|max(?:imalno)?|ispod|najvise|budzet(?:om)?(?: je| od)?)\\s*(\\d[\\d.,\\s]*\\d|\\d)\\s*${unitRe}`));
  if (maxM) {
    const v = amount(maxM[1], maxM[2]);
    if (v != null && !/m2|kvadrat/.test(t.slice(maxM.index! + maxM[0].length, maxM.index! + maxM[0].length + 12))) c.maxPrice = v;
  }
  const minM = t.match(new RegExp(`\\b(?:od|preko|vise od|minimum)\\s*(\\d[\\d.,\\s]*\\d|\\d)\\s*${unitRe}\\s*(km|maraka|eur)`));
  if (minM) {
    const v = amount(minM[1], minM[2]);
    if (v != null) c.minPrice = v;
  }
  if (/jeftinij|povoljnij|manje novca|nize cijene/.test(t)) cheaper = true;
  if (!c.status && c.maxPrice != null) c.status = c.maxPrice >= 20000 ? 'prodaja' : c.maxPrice <= 10000 ? 'iznajmljivanje' : undefined;
  if (!c.status) delete c.status;

  // Property type
  const types: PropertyType[] = [];
  if (/\bstan\w*|garsonjer/.test(t)) types.push('stan');
  if (/\bkuc(a|u|e|om|i)\b|\bkuc\w*/.test(t)) types.push('kuca');
  if (/apartman/.test(t)) types.push('apartman');
  if (/poslovn|kancelarij|lokal\b|ured\b/.test(t)) types.push('poslovni');
  if (types.length) c.types = types;

  // Rooms
  const rooms: RoomsChoice[] = [];
  if (/garsonjer/.test(t)) rooms.push('studio');
  if (/jednosob/.test(t)) rooms.push(1);
  if (/dvoiposob|dvosob/.test(t)) rooms.push(2);
  if (/trosob/.test(t)) rooms.push(3);
  if (/cetverosob/.test(t)) rooms.push(4);
  if (/petosob|vise soba|5\s*\+/.test(t)) rooms.push(5);
  const roomN = t.match(/\b(\d)\s*(sob[ae]?|soba)\b/);
  if (roomN && !/spavac/.test(t.slice(roomN.index!, roomN.index! + 20))) rooms.push(Math.min(5, Number(roomN[1])) as RoomsChoice);
  if (rooms.length) c.rooms = [...new Set(rooms)];

  const bed = t.match(/\b(\d)\s*spavac/);
  if (bed) c.minBedrooms = Number(bed[1]);
  const bath = t.match(/\b(\d)\s*kupatil/);
  if (bath) c.minBaths = Number(bath[1]);

  // Size: "minimalno 70 kvadrata", "preko 60 m2", "do 80 m2", "70 kvadrata"
  const minA = t.match(/(?:minimalno|najmanje|min\.?|preko|vise od|bar)\s*(\d{2,4})\s*(m2|m²|kvadrat\w*|kvm)/);
  const maxA = t.match(/(?:do|maksimalno|max\.?|najvise)\s*(\d{2,4})\s*(m2|m²|kvadrat\w*|kvm)/);
  const plainA = t.match(/\b(\d{2,4})\s*(m2|m²|kvadrat\w*|kvm)/);
  if (minA) c.minArea = Number(minA[1]);
  else if (plainA && !maxA) c.minArea = Number(plainA[1]);
  if (maxA) c.maxArea = Number(maxA[1]);

  // Features that listings describe
  const f: Partial<Record<FeatureKey, boolean>> = {};
  if (/\blift/.test(t)) f.elevator = true;
  if (/garaz/.test(t)) f.garage = true;
  if (/parking/.test(t)) f.parking = true;
  if (/balkon|lodj/.test(t)) f.balcony = true;
  if (/teras/.test(t)) f.terrace = true;
  if (/dvorist|basta|basto|okucnic/.test(t)) f.yard = true;
  if (/nenamjest|ne namjest|prazan stan/.test(t)) f.furnished = false;
  else if (/namjest/.test(t)) f.furnished = true;
  if (/novogradnj|nova gradnja|novija gradnja|nova zgrada/.test(t)) f.newBuild = true;
  if (/(ne|nikako|bez)\s+(\w+\s+){0,3}prizemlj/.test(t)) f.notGroundFloor = true;
  if (/visem spratu|visi sprat|visokom spratu|visoki sprat|visoka spratnost|na visini/.test(t)) f.highFloor = true;
  if (Object.keys(f).length) c.features = f;

  // Locations (municipalities, neighbourhoods with listings, known neighbourhoods)
  const places = findPlaces(input).map((p) => p.name);
  if (places.length) c.locations = places;

  const understood = Object.keys(c).length > 0 || cheaper;
  return { criteria: c, cheaper, understood };
}
