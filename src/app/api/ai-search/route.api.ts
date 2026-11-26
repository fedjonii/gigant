/*
  POST /api/ai-search/ — Gigant AI property finder (server only).

  Active only in server builds (GIGANT_SERVER=1 → `npm run build:server`, used on Vercel).
  The static export (`npm run build`) ignores this file because of its `.api.ts` extension.

  Required environment variables (server-side, never exposed to the browser):
    ANTHROPIC_API_KEY   – Anthropic API key
  Optional:
    AI_MODEL            – default "claude-haiku-5-5" (low cost)
    AI_DAILY_LIMIT      – max model calls per server instance per day (default 300)
    AI_RATE_PER_IP      – max calls per visitor per 10 minutes (default 15)

  The model only turns the conversation into structured criteria + a short reply.
  It never sees or returns listings; the browser runs the deterministic search on real data.
*/
import { NextResponse } from 'next/server';
import { FEATURE_KEYS } from '@/lib/search/criteria';
import { MUNICIPALITIES, CATALOGUE_PLACES, GAZETTEER } from '@/lib/search/locations';
import { sanitizeCriteria } from '@/lib/search/sanitize';

export const runtime = 'nodejs';

const MODEL = process.env.AI_MODEL || 'claude-haiku-5-5';
const DAILY_LIMIT = Number(process.env.AI_DAILY_LIMIT || 300);
const PER_IP = Number(process.env.AI_RATE_PER_IP || 15);

// Best-effort limits (per server instance)
const hits = new Map<string, number[]>();
let day = new Date().toDateString();
let dayCount = 0;

function limited(ip: string) {
  const now = Date.now();
  if (new Date().toDateString() !== day) {
    day = new Date().toDateString();
    dayCount = 0;
  }
  if (dayCount >= DAILY_LIMIT) return true;
  const list = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60 * 1000);
  if (list.length >= PER_IP) return true;
  list.push(now);
  hits.set(ip, list);
  dayCount++;
  return false;
}

const SYSTEM = `Ti si Gigant AI asistent agencije Gigant Nekretnine iz Sarajeva.
Tvoj jedini zadatak: iz razgovora izvući kriterije pretrage nekretnina i kratko, prirodno odgovoriti.
Pravila:
- Odgovaraj na jeziku korisnika (bosanski je zadani; engleski i njemački su podržani).
- NIKADA ne izmišljaj nekretnine, cijene, adrese, brojeve ni osobine. Ne spominji broj rezultata — sistem će ga dodati.
- Budžet je strogi maksimum; nikad ga ne povećavaj bez izričitog pristanka korisnika.
- Uvijek vrati KOMPLETNE ažurirane kriterije (trenutni + izmjene). Ako korisnik mijenja ili sužava zahtjev, ažuriraj postojeće kriterije (ne kreći ispočetka); ako nešto ukida, izostavi to polje. "Jeftinije" znači spusti maxPrice oko 15–20%.
- Ako nije jasno da li kupuje ili iznajmljuje, a to je bitno, postavi kratko pitanje (needsAnswer=true) i ne mijenjaj ostalo.
- Lokacije koristi samo s ove liste (tačan naziv): ${[...MUNICIPALITIES, ...CATALOGUE_PLACES, ...GAZETTEER].map((p) => p.name).join(', ')}. "Sarajevo" općenito znači bez filtera lokacije.
- Vrste: stan, kuca, apartman, poslovni. Sobe: "studio" (garsonjera) ili broj 1–5 (5 = 5 i više).
- Osobine (true = obavezno; furnished=false = nenamješten): ${FEATURE_KEYS.join(', ')}.
- status: "prodaja" za kupovinu, "iznajmljivanje" za najam (cijene najma su mjesečne, u KM).
- reply: 1–2 rečenice, prijateljski i profesionalno, bez obećanja koje sistem ne može ispuniti.`;

const TOOL = {
  name: 'set_search',
  description: 'Postavi strukturirane kriterije pretrage i kratak odgovor korisniku.',
  input_schema: {
    type: 'object',
    properties: {
      reply: { type: 'string', description: 'Kratak odgovor korisniku na njegovom jeziku.' },
      needsAnswer: { type: 'boolean', description: 'true ako je reply pitanje i pretragu još ne treba pokretati.' },
      criteria: {
        type: 'object',
        properties: {
          status: { type: 'string', enum: ['prodaja', 'iznajmljivanje'] },
          minPrice: { type: 'number' },
          maxPrice: { type: 'number' },
          locations: { type: 'array', items: { type: 'string' } },
          types: { type: 'array', items: { type: 'string', enum: ['stan', 'kuca', 'apartman', 'poslovni'] } },
          rooms: { type: 'array', items: { anyOf: [{ type: 'string', enum: ['studio'] }, { type: 'integer', minimum: 1, maximum: 5 }] } },
          minArea: { type: 'number' },
          maxArea: { type: 'number' },
          minBedrooms: { type: 'integer' },
          minBaths: { type: 'integer' },
          features: {
            type: 'object',
            properties: Object.fromEntries(FEATURE_KEYS.map((k) => [k, { type: 'boolean' }])),
          },
        },
      },
    },
    required: ['reply', 'criteria'],
  },
};

export async function POST(req: Request) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return NextResponse.json({ error: 'AI nije podešen' }, { status: 503 });

  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'local';
  if (limited(ip)) return NextResponse.json({ error: 'Previše zahtjeva, pokušajte malo kasnije.' }, { status: 429 });

  let body: { messages?: unknown; criteria?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Neispravan zahtjev' }, { status: 400 });
  }
  const messages = Array.isArray(body.messages)
    ? body.messages
        .filter(
          (m): m is { role: 'user' | 'assistant'; content: string } =>
            !!m &&
            typeof m === 'object' &&
            ((m as { role?: unknown }).role === 'user' || (m as { role?: unknown }).role === 'assistant') &&
            typeof (m as { content?: unknown }).content === 'string',
        )
        .slice(-12)
        .map((m) => ({ role: m.role, content: m.content.slice(0, 800) }))
    : [];
  // The API expects the conversation to start with the user
  while (messages.length && messages[0].role !== 'user') messages.shift();
  if (!messages.length) return NextResponse.json({ error: 'Nema poruke' }, { status: 400 });
  const current = sanitizeCriteria(body.criteria);

  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': key,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 600,
        system: `${SYSTEM}\nTrenutni kriteriji (JSON): ${JSON.stringify(current)}`,
        tools: [TOOL],
        tool_choice: { type: 'tool', name: 'set_search' },
        messages,
      }),
      signal: AbortSignal.timeout(20000),
    });
    if (!res.ok) {
      console.error('[ai-search] model error', res.status);
      return NextResponse.json({ error: 'AI trenutno nije dostupan' }, { status: 502 });
    }
    const data = (await res.json()) as { content?: { type: string; input?: Record<string, unknown> }[] };
    const tool = data.content?.find((b) => b.type === 'tool_use')?.input ?? {};
    return NextResponse.json({
      reply: typeof tool.reply === 'string' ? tool.reply.slice(0, 1200) : '',
      needsAnswer: tool.needsAnswer === true,
      criteria: sanitizeCriteria(tool.criteria),
    });
  } catch (e) {
    console.error('[ai-search]', (e as Error).message);
    return NextResponse.json({ error: 'AI trenutno nije dostupan' }, { status: 502 });
  }
}
