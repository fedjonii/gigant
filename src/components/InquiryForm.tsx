'use client';

import { useEffect, useState } from 'react';
import { submitForm } from '@/lib/forms';
import { site } from '@/lib/site';

type Variant = 'light' | 'paper';

/**
 * Contact / viewing request form. Pre-fills the property from ?nekretnina=slug when used on /kontakt.
 * Sends through NEXT_PUBLIC_FORM_ENDPOINT, or opens the visitor's e-mail app (see lib/forms.ts).
 */
export default function InquiryForm({
  subject = 'Upit s web stranice',
  property,
  properties,
  owner = false,
  variant = 'light',
}: {
  subject?: string;
  property?: string;
  properties?: { slug: string; title: string }[];
  owner?: boolean;
  variant?: Variant;
}) {
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'mailto' | 'error'>('idle');
  const [prop, setProp] = useState(property ?? '');
  const [topic, setTopic] = useState(owner ? 'Prodaja' : 'Zakazivanje obilaska');

  useEffect(() => {
    if (property || !properties) return;
    const s = new URLSearchParams(window.location.search).get('nekretnina');
    const hit = properties.find((p) => p.slug === s);
    if (hit) setProp(hit.title);
  }, [property, properties]);

  const field =
    'w-full border-b border-black/20 bg-transparent py-[1.2rem] md:py-[0.7rem] text-[1.6rem] md:text-15 font-medium outline-none placeholder:text-ink/40 focus:border-ink transition-colors';
  const label = 'block text-[1.3rem] md:text-12 font-semibold text-ink/60';

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        if (fd.get('website')) return; // honeypot
        setState('sending');
        const fields: Record<string, string> = {
          Ime: String(fd.get('ime') || ''),
          Telefon: String(fd.get('telefon') || ''),
          Email: String(fd.get('email') || ''),
          Tema: topic,
          Nekretnina: prop,
          ...(owner
            ? {
                'Vrsta nekretnine': String(fd.get('vrsta') || ''),
                Lokacija: String(fd.get('lokacija') || ''),
                'Površina (m²)': String(fd.get('povrsina') || ''),
              }
            : {}),
          Poruka: String(fd.get('poruka') || ''),
        };
        const r = await submitForm(`${subject}${prop ? ` – ${prop}` : ''}`, fields);
        setState(r);
      }}
      className={variant === 'paper' ? 'bg-paper p-[2.6rem] md:p-[2.2rem]' : ''}
    >
      <div className="grid gap-[2.2rem] md:gap-[1.4rem] md:grid-cols-2">
        <label className="md:col-span-2">
          <span className={label}>Ime i prezime *</span>
          <input name="ime" required autoComplete="name" className={field} />
        </label>
        <label>
          <span className={label}>Telefon *</span>
          <input name="telefon" required type="tel" autoComplete="tel" placeholder="+387 6x xxx xxx" className={field} />
        </label>
        <label>
          <span className={label}>Email</span>
          <input name="email" type="email" autoComplete="email" className={field} />
        </label>
        {!owner && (
          <label className="md:col-span-2">
            <span className={label}>Tema</span>
            <select value={topic} onChange={(e) => setTopic(e.target.value)} className={`${field} cursor-pointer`}>
              {['Zakazivanje obilaska', 'Kupovina', 'Prodaja', 'Iznajmljivanje', 'Procjena nekretnine', 'Uknjižba i kredit', 'Ostalo'].map(
                (t) => (
                  <option key={t}>{t}</option>
                ),
              )}
            </select>
          </label>
        )}
        {properties && !property && (
          <label className="md:col-span-2">
            <span className={label}>Nekretnina (opcionalno)</span>
            <select value={prop} onChange={(e) => setProp(e.target.value)} className={`${field} cursor-pointer`}>
              <option value="">— Nije vezano za određenu nekretninu —</option>
              {properties.map((p) => (
                <option key={p.slug} value={p.title}>
                  {p.title}
                </option>
              ))}
            </select>
          </label>
        )}
        {owner && (
          <>
            <label>
              <span className={label}>Prodaja ili iznajmljivanje</span>
              <select value={topic} onChange={(e) => setTopic(e.target.value)} className={`${field} cursor-pointer`}>
                <option>Prodaja</option>
                <option>Iznajmljivanje</option>
                <option>Procjena nekretnine</option>
              </select>
            </label>
            <label>
              <span className={label}>Vrsta nekretnine</span>
              <select name="vrsta" className={`${field} cursor-pointer`}>
                {['Stan', 'Kuća', 'Apartman', 'Poslovni prostor', 'Zemljište'].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <label>
              <span className={label}>Lokacija</span>
              <input name="lokacija" placeholder="npr. Grbavica, Novo Sarajevo" className={field} />
            </label>
            <label>
              <span className={label}>Površina (m²)</span>
              <input name="povrsina" inputMode="numeric" className={field} />
            </label>
          </>
        )}
        <label className="md:col-span-2">
          <span className={label}>Poruka</span>
          <textarea
            name="poruka"
            rows={4}
            placeholder={owner ? 'Opišite nekretninu, stanje i željeni termin za obilazak.' : 'Kada vam odgovara termin? Imate li dodatnih pitanja?'}
            className={`${field} resize-none`}
          />
        </label>
        <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      </div>
      <div className="mt-[2.6rem] md:mt-[1.8rem] flex flex-col gap-[1.4rem] md:flex-row md:items-center md:gap-[1.4rem]">
        <button
          type="submit"
          disabled={state === 'sending'}
          className="group inline-flex h-[5.4rem] md:h-[2.93rem] items-center justify-center gap-[0.8rem] rounded-pill bg-ink px-[2.6rem] md:px-[1.6rem] text-[1.6rem] md:text-13 font-medium text-white transition-colors hover:bg-black disabled:opacity-60"
        >
          {state === 'sending' ? 'Šaljem…' : owner ? 'Pošaljite podatke' : 'Pošaljite upit'} <span aria-hidden>→</span>
        </button>
        <p className="text-[1.3rem] md:text-12 text-ink/55 font-medium" aria-live="polite">
          {state === 'sent' && 'Hvala! Upit je poslan, javit ćemo vam se uskoro.'}
          {state === 'mailto' && `Otvorili smo vaš email program – pošaljite poruku na ${site.email}.`}
          {state === 'error' && `Slanje nije uspjelo. Pozovite ${site.phone} ili pišite na ${site.email}.`}
          {state === 'idle' && 'Odgovaramo u radno vrijeme, najčešće isti dan.'}
        </p>
      </div>
    </form>
  );
}
