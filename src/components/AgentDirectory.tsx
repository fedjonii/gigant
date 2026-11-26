'use client';

import { useEffect, useMemo, useState } from 'react';
import type { Agent } from '@/lib/types';
import { site } from '@/lib/site';
import { Chevron, Mail, Phone, SearchIcon, WhatsApp } from './icons';

export function AgentSearch({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <label className="flex h-[5.4rem] md:h-[2.6rem] items-center border-b border-black/15 focus-within:border-ink">
      <span className="sr-only">Pretraži agenta</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Pretraži agenta"
        className="flex-1 bg-transparent text-[1.6rem] md:text-13 font-medium placeholder:text-ink outline-none"
      />
      <SearchIcon className="size-[2rem] md:size-[1.1rem]" />
    </label>
  );
}

/** Search bar under the page title (FIND's "Search by agent"); filters the agent list below. */
export function AgentSearchBar() {
  const [q, setQ] = useState('');
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        document.getElementById('agenti')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }}
    >
      <AgentSearch
        value={q}
        onChange={(v) => {
          setQ(v);
          window.dispatchEvent(new CustomEvent('gigant:agent-q', { detail: v }));
        }}
      />
    </form>
  );
}

export default function AgentDirectory({ agents, showSearch = false }: { agents: Agent[]; showSearch?: boolean }) {
  const [q, setQ] = useState('');
  const [role, setRole] = useState('');

  // The search bar at the top of the page feeds this list
  useEffect(() => {
    const on = (e: Event) => setQ((e as CustomEvent<string>).detail ?? '');
    window.addEventListener('gigant:agent-q', on);
    return () => window.removeEventListener('gigant:agent-q', on);
  }, []);
  const roles = [...new Set(agents.map((a) => a.role))];
  const list = useMemo(
    () =>
      agents.filter(
        (a) =>
          (!role || a.role === role) &&
          a.name
            .toLowerCase()
            .normalize('NFD')
            .replace(/[̀-ͯ]/g, '')
            .includes(
              q
                .toLowerCase()
                .normalize('NFD')
                .replace(/[̀-ͯ]/g, ''),
            ),
      ),
    [agents, q, role],
  );

  return (
    <div>
      {showSearch && <AgentSearch value={q} onChange={setQ} />}
      <div className="grid gap-[1.6rem] md:grid-cols-2 md:gap-[1.2rem]">
        <label className="relative flex h-[5rem] md:h-[2.6rem] items-center border-b border-black">
          <span className="sr-only">Funkcija</span>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="h-full w-full appearance-none bg-transparent px-[1rem] text-[1.5rem] md:text-[0.8rem] font-medium outline-none cursor-pointer"
          >
            <option value="">Sve funkcije</option>
            {roles.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
          <Chevron className="pointer-events-none absolute right-[1rem] size-[1.8rem] md:size-[1rem]" />
        </label>
        <label className="relative flex h-[5rem] md:h-[2.6rem] items-center border-b border-black">
          <span className="sr-only">Ime</span>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Ime i prezime"
            className="h-full w-full bg-transparent px-[1rem] text-[1.5rem] md:text-[0.8rem] font-medium placeholder:text-ink outline-none"
          />
          <SearchIcon className="pointer-events-none absolute right-[1rem] size-[1.8rem] md:size-[1rem]" />
        </label>
      </div>

      <ul className="-mx-[2.5rem] md:mx-0 mt-[4rem] flex gap-[1.6rem] overflow-x-auto snap-x snap-mandatory px-[2.5rem] md:px-0 no-scrollbar md:grid md:grid-cols-4 md:overflow-visible md:gap-x-[1.6rem] md:gap-y-[1.6rem]">
        {list.map((a) => (
          <li key={a.slug} id={a.slug} className="group w-[27rem] shrink-0 snap-start md:w-auto">
            <div className="relative aspect-square overflow-hidden bg-paper">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={a.photo}
                alt={a.name}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-[1.1s] ease-[var(--ease-find)] group-hover:scale-[1.04]"
              />
              <div className="absolute inset-x-0 bottom-[1.6rem] md:bottom-[1.6rem] flex justify-center gap-[0.8rem] md:gap-[0.5rem]">
                <a
                  href={`mailto:${a.email}?subject=${encodeURIComponent(`Upit za agenta: ${a.name}`)}`}
                  aria-label={`Pošalji email: ${a.name}`}
                  className="flex size-[5rem] md:size-[3.3rem] items-center justify-center rounded-full bg-white text-ink shadow-sm transition-transform hover:scale-105"
                >
                  <Mail className="size-[2rem] md:size-[1.2rem]" />
                </a>
                <a
                  href={a.phone ? `tel:${a.phone.replace(/\s/g, '')}` : site.phoneHref}
                  aria-label={`Pozovi: ${a.name}`}
                  className="flex size-[5rem] md:size-[3.3rem] items-center justify-center rounded-full bg-white text-ink shadow-sm transition-transform hover:scale-105"
                >
                  <Phone className="size-[2rem] md:size-[1.2rem]" />
                </a>
                <a
                  href={`${site.whatsapp}?text=${encodeURIComponent(`Pozdrav, želim kontaktirati agenta ${a.name}.`)}`}
                  target="_blank"
                  rel="noopener"
                  aria-label={`WhatsApp: ${a.name}`}
                  className="flex size-[5rem] md:size-[3.3rem] items-center justify-center rounded-full bg-white text-ink shadow-sm transition-transform hover:scale-105"
                >
                  <WhatsApp className="size-[2rem] md:size-[1.2rem]" />
                </a>
              </div>
            </div>
            <p className="mt-[1.6rem] md:mt-[1.3rem] text-[2.6rem] md:text-[1.75rem] font-medium tight-2 leading-tight">{a.name}</p>
            <p className="mt-[0.6rem] md:mt-[0.5rem] text-[1.4rem] md:text-[0.87rem] font-normal text-ink/70 leading-[1.6]">
              {a.role}
              <br />
              GIGANT NEKRETNINE
              <br />
              Iskustvo: {a.experience}
            </p>
            <p className="mt-[1rem] md:mt-[0.6rem] text-[1.4rem] md:text-[0.87rem] font-normal text-ink/60 leading-[1.55] line-clamp-3">{a.bio}</p>
          </li>
        ))}
      </ul>
      {list.length === 0 && <p className="mt-[3rem] text-[1.6rem] md:text-15 text-ink/60">Nema agenata za zadanu pretragu.</p>}
    </div>
  );
}
