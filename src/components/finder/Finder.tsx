'use client';

import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Property } from '@/lib/types';
import { formatPrice, thousands } from '@/lib/format';
import { isEmptyCriteria, type Criteria, type RoomsChoice } from '@/lib/search/criteria';
import { describeCriteria, searchProperties } from '@/lib/search/match';
import { parseRequest } from '@/lib/search/parse';
import { mergeCriteria, sanitizeCriteria } from '@/lib/search/sanitize';
import { norm } from '@/lib/search/locations';
import { AI_ENABLED, askAssistant, type ChatTurn } from '@/lib/search/ai';
import { submitForm } from '@/lib/forms';
import { site } from '@/lib/site';
import { Close, ArrowRight } from '../icons';
import ResultCards from './ResultCards';
import { FINDER_EVENT } from './events';

/* ------------------------------------------------------------------ types & storage */

type Step = 'intro' | 'prefs' | 'chat';
interface Contact {
  name: string;
  phone: string;
  email: string;
  consent: boolean;
}
interface ResultsBlock {
  criteria: Criteria;
  exact: string[];
  alts: { slug: string; notes: string[] }[];
}
interface Msg {
  id: string;
  role: 'assistant' | 'user';
  text?: string;
  results?: ResultsBlock;
  notify?: 'ask' | 'form' | 'closed';
}
interface State {
  step: Step;
  contact: Contact;
  criteria: Criteria;
  messages: Msg[];
  notifyAsked: boolean;
}

const KEY = 'gigant-finder';
const SAVED_KEY = 'gigant-saved-search';
const uid = () => Math.random().toString(36).slice(2, 10);
const EMPTY: State = {
  step: 'intro',
  contact: { name: '', phone: '', email: '', consent: false },
  criteria: {},
  messages: [],
  notifyAsked: false,
};

const GREETING_AI =
  'Zdravo! Ja sam vaš GIGANT AI asistent. Recite mi kakvu nekretninu tražite, a ja ću vam pomoći da pronađete najbolju ponudu.';
const GREETING_STD =
  'Zdravo! Ja sam Gigant asistent za pretragu. AI razgovor još nije uključen, pa vaše poruke čitam standardnim filterima: cijena, kupovina ili najam, lokacija, vrsta, broj soba, površina i osobine navedene u oglasima.';
const STATUS_LINES = [
  'Pretražujem dostupne nekretnine...',
  'Provjeravam nekretnine koje odgovaraju vašem budžetu...',
  'Tražim najbolje opcije na željenim lokacijama...',
];

const firstName = (n: string) => n.trim().split(/\s+/)[0] ?? '';
const validEmail = (e: string) => !e || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.trim());
const validPhone = (p: string) => !p || /^\+?[\d\s/-]{6,18}$/.test(p.trim());

/* ------------------------------------------------------------------ small UI pieces */

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`h-[32px] rounded-full border px-[12px] text-[13px] font-medium transition-all duration-200 active:scale-95 ${
        on ? 'border-ink bg-ink text-white' : 'border-black/15 bg-white text-ink hover:border-black/40'
      }`}
    >
      {children}
    </button>
  );
}

function Typing() {
  return (
    <span className="inline-flex items-center gap-[4px]" aria-label="Asistent piše">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="size-[6px] rounded-full bg-ink/40"
          animate={{ y: [0, -4, 0], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </span>
  );
}

function Bubble({ role, children }: { role: 'assistant' | 'user'; children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className={`flex ${role === 'user' ? 'justify-end' : 'justify-start'}`}
    >
      <div
        className={`max-w-[85%] whitespace-pre-line px-[13px] py-[9px] text-[14px] leading-[1.45] ${
          role === 'user' ? 'rounded-[18px] bg-ink text-white' : 'rounded-[16px] bg-[#f0f0f0] text-ink'
        }`}
      >
        {children}
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ main component */

export default function Finder() {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [s, setS] = useState<State>(EMPTY);
  const [all, setAll] = useState<Property[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [statusIdx, setStatusIdx] = useState(0);
  const [input, setInput] = useState('');
  const [errors, setErrors] = useState<{ email?: string; phone?: string }>({});
  const [prefs, setPrefs] = useState<{
    status: 'prodaja' | 'iznajmljivanje';
    budget: string;
    locations: string[];
    rooms: RoomsChoice[];
    q: string;
  }>({ status: 'prodaja', budget: '', locations: [], rooms: [], q: '' });
  const [notifyForm, setNotifyForm] = useState({ email: '', consent: false, state: 'idle' as 'idle' | 'sending' });
  const [saved, setSaved] = useState<{ email: string; summary: string } | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const abort = useRef<AbortController | null>(null);

  /* restore / persist the session so closing and reopening keeps the conversation */
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(KEY);
      if (raw) setS({ ...EMPTY, ...JSON.parse(raw) });
      const sv = localStorage.getItem(SAVED_KEY);
      if (sv) setSaved(JSON.parse(sv));
    } catch {}
  }, []);
  useEffect(() => {
    try {
      sessionStorage.setItem(KEY, JSON.stringify(s));
    } catch {}
  }, [s]);

  /* open from the hero CTA (or ?pretraga=ai in the URL) */
  useEffect(() => {
    const on = () => setOpen(true);
    window.addEventListener(FINDER_EVENT, on);
    if (new URLSearchParams(window.location.search).get('pretraga') === 'ai') setOpen(true);
    return () => window.removeEventListener(FINDER_EVENT, on);
  }, []);

  /* load the real catalogue when the finder is first opened (code-split) */
  useEffect(() => {
    if (!open || all) return;
    import('@/data/properties.json').then((m) => setAll(m.default as Property[]));
  }, [open, all]);

  /* page behind: no scroll; Esc closes; focus the dialog */
  useEffect(() => {
    if (!open) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', esc);
    setTimeout(() => dialog.current?.focus(), 50);
    return () => {
      document.documentElement.style.overflow = prev;
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  /* status lines rotate only while a real AI request is in flight */
  useEffect(() => {
    if (!busy) return;
    setStatusIdx(0);
    const t = setInterval(() => setStatusIdx((i) => Math.min(i + 1, STATUS_LINES.length - 1)), 1600);
    return () => clearInterval(t);
  }, [busy]);

  /* keep the newest message in view */
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: reduce ? 'auto' : 'smooth' });
  }, [s.messages.length, busy, reduce]);

  const bySlug = useMemo(() => new Map((all ?? []).map((p) => [p.slug, p])), [all]);
  const places = useMemo(() => {
    if (!all) return { areas: [] as string[], hoods: [] as string[] };
    const count = new Map<string, number>();
    all.forEach((p) => count.set(p.municipality, (count.get(p.municipality) ?? 0) + 1));
    const areas = [...count.entries()].sort((a, b) => b[1] - a[1]).map(([n]) => n);
    const hoods = [...new Set(all.map((p) => p.neighborhood))].filter((n) => !areas.includes(n)).sort();
    return { areas, hoods };
  }, [all]);

  const push = useCallback((...msgs: Msg[]) => setS((o) => ({ ...o, messages: [...o.messages, ...msgs] })), []);

  /* deterministic search on the real catalogue + an honest summary */
  const runSearch = useCallback(
    (criteria: Criteria, lead?: string) => {
      if (!all) return;
      const r = searchProperties(all, criteria);
      const n = r.exact.length;
      const lines: string[] = [];
      if (lead) lines.push(lead);
      if (r.emptyPlaces.length) lines.push(`Trenutno nemamo nekretnina na lokaciji: ${r.emptyPlaces.join(', ')}.`);
      if (n) {
        lines.push(
          `Pronašao sam ${n} ${n === 1 ? 'nekretninu koja odgovara' : n < 5 ? 'nekretnine koje odgovaraju' : 'nekretnina koje odgovaraju'} vašim kriterijima (${describeCriteria(criteria)}).`,
        );
      } else {
        lines.push(`Nemam nekretninu koja ispunjava sve kriterije (${describeCriteria(criteria)}).`);
      }
      if (r.alternatives.length)
        lines.push(
          n
            ? `Dodao sam i ${r.alternatives.length} ${r.alternatives.length === 1 ? 'sličnu opciju' : r.alternatives.length < 5 ? 'slične opcije' : 'sličnih opcija'} — uz svaku piše koji uslov ne ispunjava ili nije naveden u oglasu.`
            : `Evo ${r.alternatives.length === 1 ? 'najbliže opcije' : 'najbližih opcija'} (${r.alternatives.length}) — uz svaku piše koji uslov ne ispunjava ili nije naveden u oglasu. Budžet nisam prekoračio.`,
        );
      if (!n && !r.alternatives.length) lines.push('Pokušajte proširiti lokaciju ili budžet, ili nam pišite — nove nekretnine stižu redovno.');
      const msgs: Msg[] = [
        {
          id: uid(),
          role: 'assistant',
          text: lines.join('\n\n'),
          results: { criteria, exact: r.exact.map((p) => p.slug), alts: r.alternatives.map((a) => ({ slug: a.p.slug, notes: a.notes })) },
        },
      ];
      setS((o) => {
        const ask = !o.notifyAsked && (n > 0 || r.alternatives.length > 0);
        return {
          ...o,
          criteria,
          notifyAsked: o.notifyAsked || ask,
          messages: [...o.messages, ...msgs, ...(ask ? [{ id: uid(), role: 'assistant' as const, notify: 'ask' as const }] : [])],
        };
      });
    },
    [all],
  );

  /* ---------------- steps ---------------- */

  const submitIntro = (e: React.FormEvent) => {
    e.preventDefault();
    const er: typeof errors = {};
    if (!validEmail(s.contact.email)) er.email = 'Unesite ispravnu e-mail adresu ili ostavite polje prazno.';
    if (!validPhone(s.contact.phone)) er.phone = 'Unesite ispravan broj telefona ili ostavite polje prazno.';
    setErrors(er);
    if (Object.keys(er).length) return;
    setS((o) => ({ ...o, step: 'prefs' }));
  };

  const startChat = (withSearch: boolean) => {
    const greeting: Msg = { id: uid(), role: 'assistant', text: AI_ENABLED ? GREETING_AI : GREETING_STD };
    if (!withSearch) {
      setS((o) => ({ ...o, step: 'chat', messages: o.messages.length ? o.messages : [greeting] }));
      return;
    }
    const budget = Number(prefs.budget.replace(/[^\d]/g, '')) || undefined;
    const criteria = sanitizeCriteria({
      status: prefs.status,
      maxPrice: budget,
      locations: prefs.locations,
      rooms: prefs.rooms,
    });
    const summary = describeCriteria(criteria);
    setS((o) => ({
      ...o,
      step: 'chat',
      messages: [...(o.messages.length ? o.messages : [greeting]), { id: uid(), role: 'user', text: summary }],
    }));
    setTimeout(() => runSearch(criteria), 0);
  };

  /* ---------------- conversation ---------------- */

  const send = async (raw: string) => {
    const text = raw.trim().slice(0, 600);
    if (!text || busy || !all) return;
    setInput('');
    push({ id: uid(), role: 'user', text });

    if (AI_ENABLED) {
      const history: ChatTurn[] = [...s.messages, { id: '', role: 'user' as const, text }]
        .filter((m) => m.text)
        .map((m) => ({ role: m.role, content: m.text as string }));
      abort.current?.abort();
      abort.current = new AbortController();
      setBusy(true);
      try {
        const a = await askAssistant(history, s.criteria, abort.current.signal);
        setBusy(false);
        if (a.needsAnswer || isEmptyCriteria(a.criteria)) {
          push({ id: uid(), role: 'assistant', text: a.reply || 'Možete li mi reći nešto više o tome šta tražite?' });
          setS((o) => ({ ...o, criteria: a.criteria }));
        } else runSearch(a.criteria, a.reply);
        return;
      } catch (e) {
        setBusy(false);
        if ((e as Error).name === 'AbortError') return;
        push({
          id: uid(),
          role: 'assistant',
          text:
            (e as Error).message === 'limit'
              ? 'Trenutno je previše upita prema AI asistentu. Koristim standardnu pretragu.'
              : 'AI asistent trenutno nije dostupan. Koristim standardnu pretragu.',
        });
      }
    }

    // Standard (non-AI) reading of the message
    const r = parseRequest(text);
    if (!r.understood) {
      push({
        id: uid(),
        role: 'assistant',
        text: 'Nisam siguran šta tražite. Napišite npr. lokaciju, budžet, broj soba ili vrstu nekretnine — "trosoban stan na Ilidži do 300.000 KM".',
      });
      return;
    }
    // A message that states a whole new request (e.g. buy/rent + place + type/budget) starts a fresh search;
    // shorter messages refine the current one. Switching buy ↔ rent drops the old budget (different scale).
    const rc = r.criteria;
    const fresh = [rc.status, rc.maxPrice, rc.locations?.length, rc.types?.length].filter(Boolean).length >= 3;
    let base: Criteria = fresh ? {} : s.criteria;
    if (!fresh && rc.status && base.status && rc.status !== base.status) {
      base = { ...base };
      delete base.maxPrice;
      delete base.minPrice;
    }
    let next = mergeCriteria(base, rc);
    if (r.cheaper) {
      const lastPrices = [...s.messages]
        .reverse()
        .find((m) => m.results)
        ?.results?.exact.map((slug) => bySlug.get(slug)?.price)
        .filter((x): x is number => x != null);
      const base = r.criteria.maxPrice ?? s.criteria.maxPrice ?? (lastPrices?.length ? Math.max(...lastPrices) : undefined);
      if (base) next = { ...next, maxPrice: Math.round((base * 0.85) / 1000) * 1000 || Math.round(base * 0.85) };
    }
    runSearch(next);
  };

  /* ---------------- notifications (explicit consent only) ---------------- */

  const answerNotify = (id: string, yes: boolean) => {
    setS((o) => ({
      ...o,
      messages: o.messages
        .map((m) => (m.id === id ? { ...m, notify: yes ? ('form' as const) : ('closed' as const) } : m))
        .concat(yes ? [] : [{ id: uid(), role: 'user', text: 'Ne, hvala' }]),
    }));
    if (yes) setNotifyForm((f) => ({ ...f, email: f.email || s.contact.email }));
  };

  const submitNotify = async (id: string) => {
    if (!validEmail(notifyForm.email) || !notifyForm.email || !notifyForm.consent) return;
    setNotifyForm((f) => ({ ...f, state: 'sending' }));
    const summary = describeCriteria(s.criteria);
    const r = await submitForm('Prijava na obavijesti o novim nekretninama', {
      Email: notifyForm.email,
      Ime: s.contact.name,
      Kriteriji: summary,
      Saglasnost: 'Da – korisnik je izričito pristao na obavijesti o novim nekretninama',
    });
    setNotifyForm((f) => ({ ...f, state: 'idle' }));
    if (r !== 'error') {
      const sv = { email: notifyForm.email, summary };
      setSaved(sv);
      try {
        localStorage.setItem(SAVED_KEY, JSON.stringify({ ...sv, criteria: s.criteria, date: new Date().toISOString() }));
      } catch {}
    }
    setS((o) => ({
      ...o,
      messages: o.messages
        .map((m) => (m.id === id ? { ...m, notify: 'closed' as const } : m))
        .concat({
          id: uid(),
          role: 'assistant',
          text:
            r === 'sent'
              ? `Hvala! Vaš zahtjev za obavijesti (${summary}) poslan je agenciji Gigant. Javit ćemo vam se na ${notifyForm.email} kada stigne odgovarajuća nekretnina. Odjaviti se možete bilo kada.`
              : r === 'mailto'
                ? `Otvorio sam vaš e-mail program s pripremljenom prijavom za ${site.email}. Prijava vrijedi tek kada pošaljete tu poruku. Vašu pretragu sam sačuvao u ovom pregledniku.`
                : 'Slanje prijave nije uspjelo. Pokušajte ponovo ili pišite na info@gigant.ba.',
        }),
    }));
  };

  const unsubscribe = async () => {
    if (!saved) return;
    await submitForm('Odjava od obavijesti o novim nekretninama', { Email: saved.email, Kriteriji: saved.summary });
    try {
      localStorage.removeItem(SAVED_KEY);
    } catch {}
    setSaved(null);
    push({ id: uid(), role: 'assistant', text: 'Zahtjev za odjavu je pripremljen i sačuvana pretraga je obrisana iz ovog preglednika.' });
  };

  const restart = () => {
    abort.current?.abort();
    setBusy(false);
    setS((o) => ({ ...EMPTY, contact: o.contact, step: 'prefs' }));
  };

  /* ------------------------------------------------------------------ render */

  const name = firstName(s.contact.name);
  const close = () => setOpen(false);
  const lastResults = [...s.messages].reverse().find((m) => m.results)?.results;
  const fade = reduce
    ? {}
    : { initial: { opacity: 0, x: 24 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -24 }, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const } };

  const header = (
    <div className="flex items-center justify-between pb-[14px]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/img/logo-gigant.png" alt="Gigant Nekretnine" className="h-[24px] w-auto" />
      <div className="flex items-center gap-[8px] pr-[34px] text-[12.5px] text-ink/55">
        <span className={`rounded-full px-[8px] py-[2px] text-[11px] font-semibold ${AI_ENABLED ? 'bg-[#eef0ff] text-[#4b53d6]' : 'bg-[#f0f0f0] text-ink/60'}`}>
          {AI_ENABLED ? '✦ AI' : 'Standardna pretraga'}
        </span>
        <span className="hidden sm:inline">{name ? `Pretraga za ${name}` : 'Vaša pretraga'}</span>
      </div>
    </div>
  );

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="finder"
          className="fixed inset-0 z-[95] flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <button type="button" aria-label="Zatvori" onClick={close} className="absolute inset-0 cursor-default bg-[#151717]/55 backdrop-blur-[2px]" />
          <motion.div
            ref={dialog}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label="Pronađite nekretninu uz AI"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex h-[100dvh] w-full flex-col overflow-hidden bg-white text-ink outline-none sm:h-[min(660px,92dvh)] sm:w-[min(520px,94vw)] sm:shadow-[0_30px_80px_rgba(0,0,0,0.35)]"
            style={{ fontFamily: 'var(--font-sans)' }}
          >
            <button
              type="button"
              onClick={close}
              aria-label="Zatvori"
              className="absolute right-[18px] top-[18px] z-10 flex size-[36px] items-center justify-center rounded-full text-ink transition-colors hover:bg-black/5 sm:right-[22px] sm:top-[24px]"
            >
              <Close className="size-[22px]" />
            </button>

            <AnimatePresence mode="wait" initial={false}>
              {/* ---------------- 1. Onboarding ---------------- */}
              {s.step === 'intro' && (
                <motion.form key="intro" {...fade} onSubmit={submitIntro} className="flex flex-1 flex-col overflow-y-auto px-[24px] pb-[28px] pt-[64px] sm:px-[50px] sm:pt-[56px]" noValidate>
                  <h2 className="text-[30px] sm:text-[34px] font-medium leading-[1.12] tracking-[-0.03em]">
                    Pronađite nekretninu uz{' '}
                    <span className="whitespace-nowrap bg-[linear-gradient(90deg,#c29120,#e0b54a)] bg-clip-text text-transparent">✦ AI</span>
                  </h2>
                  <p className="mt-[16px] text-[15px] leading-[1.55] text-ink/65">
                    Recite nam šta tražite, a naš AI asistent će pronaći nekretnine koje odgovaraju vašim željama i budžetu.
                  </p>
                  <div className="mt-[22px] grid gap-[6px]">
                    {(
                      [
                        ['name', 'Ime i prezime', 'text', 'name'],
                        ['phone', 'Broj telefona', 'tel', 'tel'],
                        ['email', 'E-mail adresa', 'email', 'email'],
                      ] as const
                    ).map(([k, label, type, ac]) => (
                      <label key={k} className="block">
                        <span className="sr-only">{label}</span>
                        <input
                          type={type}
                          autoComplete={ac}
                          value={s.contact[k]}
                          onChange={(e) => setS((o) => ({ ...o, contact: { ...o.contact, [k]: e.target.value } }))}
                          placeholder={label}
                          className="h-[56px] w-full border-b border-black/15 bg-transparent text-[16px] font-medium outline-none transition-colors placeholder:text-ink/80 focus:border-ink"
                        />
                        {errors[k as 'email' | 'phone'] && <span className="mt-[4px] block text-[12px] text-[#b42318]">{errors[k as 'email' | 'phone']}</span>}
                      </label>
                    ))}
                  </div>
                  <label className="mt-[16px] flex items-start gap-[10px] text-[12.5px] leading-[1.5] text-ink/60">
                    <input
                      type="checkbox"
                      checked={s.contact.consent}
                      onChange={(e) => setS((o) => ({ ...o, contact: { ...o.contact, consent: e.target.checked } }))}
                      className="mt-[3px] size-[15px] accent-[#151717]"
                    />
                    <span>
                      Pristajem da me Gigant Nekretnine kontaktira u vezi s ovom pretragom. Podaci ostaju u vašem pregledniku dok sami ne zatražite
                      obavijesti ili kontakt agenta — ne šaljemo reklame. Polja nisu obavezna.
                    </span>
                  </label>
                  <button
                    type="submit"
                    className="group mt-[22px] flex h-[56px] w-full shrink-0 items-center justify-center gap-[10px] rounded-full bg-ink text-[17px] font-medium text-white transition-all hover:bg-black active:scale-[0.99]"
                  >
                    Nastavi <ArrowRight className="size-[20px] transition-transform group-hover:translate-x-[3px]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setS((o) => ({ ...o, contact: { name: '', phone: '', email: '', consent: false }, step: 'prefs' }));
                      setErrors({});
                    }}
                    className="mx-auto mt-[12px] text-[13px] text-ink/55 underline underline-offset-2 hover:text-ink"
                  >
                    Nastavi kao gost
                  </button>
                </motion.form>
              )}

              {/* ---------------- 2. Preferences ---------------- */}
              {s.step === 'prefs' && (
                <motion.div key="prefs" {...fade} className="flex flex-1 flex-col overflow-y-auto px-[20px] pb-[24px] pt-[24px] sm:px-[42px] sm:pt-[40px]">
                  {header}
                  <p className="border-b border-black/[0.08] pb-[12px] text-[14.5px] leading-[1.5]">
                    Zdravo{name ? `, ${name}` : ''}! Odgovorite na nekoliko kratkih pitanja i pronaći ćemo nekretnine za vas.
                  </p>

                  {/* Step 1 – budget */}
                  <section className="border-b border-black/[0.08] py-[14px]">
                    <p className="flex items-center gap-[8px] text-[13.5px] font-medium">
                      <span className="flex size-[18px] items-center justify-center rounded-full border border-black/25 text-[10px]">1</span> Vaš budžet
                    </p>
                    <div className="mt-[10px] flex flex-wrap items-center gap-[6px]">
                      <Chip on={prefs.status === 'prodaja'} onClick={() => setPrefs((p) => ({ ...p, status: 'prodaja' }))}>
                        Kupovina
                      </Chip>
                      <Chip on={prefs.status === 'iznajmljivanje'} onClick={() => setPrefs((p) => ({ ...p, status: 'iznajmljivanje' }))}>
                        Iznajmljivanje
                      </Chip>
                      <label className="flex h-[40px] min-w-[180px] flex-1 items-center rounded-[6px] border border-black/15 px-[10px] focus-within:border-ink">
                        <span className="sr-only">Maksimalni budžet</span>
                        <input
                          inputMode="numeric"
                          value={prefs.budget}
                          onChange={(e) => {
                            const d = e.target.value.replace(/[^\d]/g, '').slice(0, 9);
                            setPrefs((p) => ({ ...p, budget: d ? thousands(Number(d)) : '' }));
                          }}
                          placeholder="Maks. budžet (opcionalno)"
                          className="min-w-0 flex-1 bg-transparent text-[14px] outline-none placeholder:text-ink/40"
                        />
                        <span className="ml-[6px] shrink-0 text-[12.5px] text-ink/50">{prefs.status === 'iznajmljivanje' ? 'KM/mjesečno' : 'KM'}</span>
                      </label>
                    </div>
                  </section>

                  {/* Step 2 – location */}
                  <section className="border-b border-black/[0.08] py-[14px]">
                    <p className="flex items-center gap-[8px] text-[13.5px] font-medium">
                      <span className="flex size-[18px] items-center justify-center rounded-full border border-black/25 text-[10px]">2</span> Željena lokacija
                      <span className="font-normal text-ink/45">· jedna ili više</span>
                    </p>
                    <div className="mt-[10px] flex flex-wrap gap-[6px]">
                      {places.areas.map((a) => (
                        <Chip
                          key={a}
                          on={prefs.locations.includes(a)}
                          onClick={() =>
                            setPrefs((p) => ({ ...p, locations: p.locations.includes(a) ? p.locations.filter((x) => x !== a) : [...p.locations, a] }))
                          }
                        >
                          {a}
                        </Chip>
                      ))}
                      <Chip on={!prefs.locations.length} onClick={() => setPrefs((p) => ({ ...p, locations: [] }))}>
                        Sve lokacije
                      </Chip>
                    </div>
                    <div className="relative mt-[10px]">
                      <input
                        value={prefs.q}
                        onChange={(e) => setPrefs((p) => ({ ...p, q: e.target.value }))}
                        placeholder="Potražite naselje: Grbavica, Stup, Otoka…"
                        className="h-[40px] w-full rounded-[6px] border border-black/15 px-[10px] text-[14px] outline-none placeholder:text-ink/40 focus:border-ink"
                      />
                      {prefs.q.trim().length > 1 && (
                        <div className="mt-[6px] flex flex-wrap gap-[6px]">
                          {[...places.areas, ...places.hoods]
                            .filter((n) => norm(n).includes(norm(prefs.q.trim())))
                            .slice(0, 8)
                            .map((n) => (
                              <Chip
                                key={n}
                                on={prefs.locations.includes(n)}
                                onClick={() =>
                                  setPrefs((p) => ({ ...p, q: '', locations: p.locations.includes(n) ? p.locations : [...p.locations, n] }))
                                }
                              >
                                + {n}
                              </Chip>
                            ))}
                          {![...places.areas, ...places.hoods].some((n) => norm(n).includes(norm(prefs.q.trim()))) && (
                            <span className="text-[12.5px] text-ink/50">Trenutno nemamo ponudu na toj lokaciji.</span>
                          )}
                        </div>
                      )}
                      {prefs.locations.some((l) => !places.areas.includes(l)) && (
                        <div className="mt-[6px] flex flex-wrap gap-[6px]">
                          {prefs.locations
                            .filter((l) => !places.areas.includes(l))
                            .map((l) => (
                              <Chip key={l} on onClick={() => setPrefs((p) => ({ ...p, locations: p.locations.filter((x) => x !== l) }))}>
                                {l} ×
                              </Chip>
                            ))}
                        </div>
                      )}
                    </div>
                  </section>

                  {/* Step 3 – rooms */}
                  <section className="border-b border-black/[0.08] py-[14px]">
                    <p className="flex items-center gap-[8px] text-[13.5px] font-medium">
                      <span className="flex size-[18px] items-center justify-center rounded-full border border-black/25 text-[10px]">3</span> Broj soba
                      <span className="font-normal text-ink/45">· opcionalno</span>
                    </p>
                    <div className="mt-[10px] flex flex-wrap gap-[6px]">
                      <Chip on={!prefs.rooms.length} onClick={() => setPrefs((p) => ({ ...p, rooms: [] }))}>
                        Sve
                      </Chip>
                      {(
                        [
                          ['studio', 'Garsonjera'],
                          [1, 'Jednosoban'],
                          [2, 'Dvosoban'],
                          [3, 'Trosoban'],
                          [4, 'Četverosoban'],
                          [5, '5+'],
                        ] as [RoomsChoice, string][]
                      ).map(([v, l]) => (
                        <Chip
                          key={l}
                          on={prefs.rooms.includes(v)}
                          onClick={() => setPrefs((p) => ({ ...p, rooms: p.rooms.includes(v) ? p.rooms.filter((x) => x !== v) : [...p.rooms, v] }))}
                        >
                          {l}
                        </Chip>
                      ))}
                    </div>
                  </section>

                  <button
                    type="button"
                    disabled={!all}
                    onClick={() => startChat(true)}
                    className="group mt-[16px] flex h-[52px] w-full shrink-0 items-center justify-center gap-[10px] rounded-full bg-ink text-[16px] font-medium text-white transition-all hover:bg-black active:scale-[0.99] disabled:opacity-50"
                  >
                    {all ? 'Pronađi nekretnine' : 'Učitavam ponudu…'} <ArrowRight className="size-[18px] transition-transform group-hover:translate-x-[3px]" />
                  </button>
                  <button type="button" onClick={() => startChat(false)} className="mx-auto mt-[12px] text-[13px] text-ink/60 underline underline-offset-2 hover:text-ink">
                    {AI_ENABLED ? 'Radije bih razgovarao s AI asistentom' : 'Radije bih napisao šta tražim'}
                  </button>
                </motion.div>
              )}

              {/* ---------------- 3. Conversation ---------------- */}
              {s.step === 'chat' && (
                <motion.div key="chat" {...fade} className="flex min-h-0 flex-1 flex-col pt-[24px] sm:pt-[40px]">
                  <div className="px-[20px] sm:px-[42px]">{header}</div>
                  <div ref={scroller} className="min-h-0 flex-1 space-y-[10px] overflow-y-auto px-[20px] pb-[16px] sm:px-[42px]" aria-live="polite">
                    {s.messages.map((m) => (
                      <div key={m.id} className="space-y-[8px]">
                        {m.text && <Bubble role={m.role}>{m.text}</Bubble>}
                        {m.results && all && (m.results.exact.length > 0 || m.results.alts.length > 0) && (
                          <>
                            <ResultCards
                              items={[...m.results.exact, ...m.results.alts.map((a) => a.slug)]
                                .map((x) => bySlug.get(x))
                                .filter((p): p is Property => Boolean(p))
                                .slice(0, 8)}
                              notes={Object.fromEntries(m.results.alts.map((a) => [a.slug, a.notes]))}
                              onNavigate={close}
                            />
                            {(() => {
                              const ids = [...m.results.exact, ...m.results.alts.map((a) => a.slug)];
                              return (
                                <div className="grid gap-[6px] sm:grid-cols-2">
                                  <Link
                                    href={`/search/?ids=${ids.join(',')}&prikaz=lista`}
                                    onClick={close}
                                    className="flex h-[40px] items-center justify-center rounded-full bg-[#f0f0f0] text-[13.5px] font-medium transition-colors hover:bg-[#e6e6e6]"
                                  >
                                    Prikaži sve pronađene ({ids.length})
                                  </Link>
                                  <Link
                                    href={`/search/?ids=${ids.join(',')}&prikaz=mapa`}
                                    onClick={close}
                                    className="flex h-[40px] items-center justify-center rounded-full bg-[#f0f0f0] text-[13.5px] font-medium transition-colors hover:bg-[#e6e6e6]"
                                  >
                                    Prikaži na mapi
                                  </Link>
                                </div>
                              );
                            })()}
                          </>
                        )}
                        {m.notify === 'ask' && (
                          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="rounded-[16px] border border-black/[0.08] p-[16px] shadow-[0_8px_24px_rgba(0,0,0,0.06)]">
                            <p className="text-[16px] font-medium">Želite li primati obavijesti o novim nekretninama koje odgovaraju vašim kriterijima?</p>
                            <p className="mt-[4px] text-[12.5px] text-ink/55">Samo uz vaš pristanak. Odjaviti se možete bilo kada.</p>
                            <div className="mt-[12px] grid grid-cols-2 gap-[6px]">
                              <button type="button" onClick={() => answerNotify(m.id, true)} className="h-[44px] rounded-full bg-ink text-[14px] font-medium text-white active:scale-[0.98]">
                                Da, obavijesti me
                              </button>
                              <button type="button" onClick={() => answerNotify(m.id, false)} className="h-[44px] rounded-full bg-[#f0f0f0] text-[14px] font-medium active:scale-[0.98]">
                                Ne, hvala
                              </button>
                            </div>
                          </motion.div>
                        )}
                        {m.notify === 'form' && (
                          <motion.form
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            onSubmit={(e) => {
                              e.preventDefault();
                              submitNotify(m.id);
                            }}
                            className="rounded-[16px] border border-black/[0.08] p-[16px]"
                          >
                            <p className="text-[15px] font-medium">Obavijesti e-mailom</p>
                            <p className="mt-[2px] text-[12.5px] text-ink/55">Kriteriji: {describeCriteria(s.criteria)}</p>
                            <input
                              type="email"
                              required
                              value={notifyForm.email}
                              onChange={(e) => setNotifyForm((f) => ({ ...f, email: e.target.value }))}
                              placeholder="E-mail adresa"
                              className="mt-[10px] h-[44px] w-full border-b border-black/15 bg-transparent text-[15px] outline-none focus:border-ink"
                            />
                            <label className="mt-[10px] flex items-start gap-[8px] text-[12.5px] leading-[1.5] text-ink/65">
                              <input
                                type="checkbox"
                                required
                                checked={notifyForm.consent}
                                onChange={(e) => setNotifyForm((f) => ({ ...f, consent: e.target.checked }))}
                                className="mt-[3px] size-[15px] accent-[#151717]"
                              />
                              Pristajem da mi Gigant Nekretnine šalje obavijesti o novim nekretninama koje odgovaraju ovim kriterijima. Mogu se odjaviti u bilo kojem trenutku.
                            </label>
                            <button
                              type="submit"
                              disabled={!notifyForm.consent || !validEmail(notifyForm.email) || !notifyForm.email || notifyForm.state === 'sending'}
                              className="mt-[12px] h-[44px] w-full rounded-full bg-ink text-[14px] font-medium text-white disabled:opacity-40"
                            >
                              {notifyForm.state === 'sending' ? 'Šaljem…' : 'Prijavi me na obavijesti'}
                            </button>
                          </motion.form>
                        )}
                      </div>
                    ))}
                    {busy && (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
                        <div className="flex items-center gap-[10px] rounded-[16px] bg-[#f0f0f0] px-[13px] py-[10px] text-[14px] text-ink/70">
                          <Typing />
                          <AnimatePresence mode="wait">
                            <motion.span key={statusIdx} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}>
                              {STATUS_LINES[statusIdx]}
                            </motion.span>
                          </AnimatePresence>
                        </div>
                      </motion.div>
                    )}
                    {!all && (
                      <div className="flex justify-start">
                        <div className="rounded-[16px] bg-[#f0f0f0] px-[13px] py-[10px]">
                          <Typing />
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-[10px] border-t border-black/[0.08] px-[20px] pt-[8px] text-[12px] text-ink/50 sm:px-[42px]">
                    <button type="button" onClick={restart} className="underline underline-offset-2 hover:text-ink">
                      Nova pretraga
                    </button>
                    {lastResults && (
                      <span className="truncate">
                        {lastResults.criteria.maxPrice != null ? `Budžet: do ${formatPrice({ price: lastResults.criteria.maxPrice, status: lastResults.criteria.status ?? 'prodaja' })}` : ''}
                      </span>
                    )}
                    {saved && (
                      <button type="button" onClick={unsubscribe} className="underline underline-offset-2 hover:text-ink">
                        Odjava od obavijesti
                      </button>
                    )}
                  </div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      send(input);
                    }}
                    className="flex items-center gap-[10px] px-[20px] pb-[max(14px,env(safe-area-inset-bottom))] pt-[8px] sm:px-[42px] sm:pb-[20px]"
                  >
                    <label className="flex-1">
                      <span className="sr-only">Poruka</span>
                      <input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        maxLength={600}
                        enterKeyHint="send"
                        placeholder="Napišite šta tražite…"
                        className="h-[44px] w-full bg-transparent text-[16px] outline-none placeholder:text-ink/40"
                      />
                    </label>
                    <button
                      type="submit"
                      disabled={!input.trim() || busy || !all}
                      className="h-[40px] shrink-0 rounded-full bg-ink px-[18px] text-[14px] font-medium text-white transition-all active:scale-95 disabled:bg-[#b3b3b3]"
                    >
                      Pošalji
                    </button>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
