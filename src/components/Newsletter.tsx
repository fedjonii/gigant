'use client';

import { useState } from 'react';
import { submitForm } from '@/lib/forms';
import { ArrowRight } from './icons';

export default function Newsletter() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');

  return (
    <form
      className="mt-[2rem] md:mt-[1.4rem]"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!email) return;
        setState('sending');
        const r = await submitForm('Prijava na obavijesti o novim nekretninama', { Email: email });
        setState(r === 'error' ? 'error' : 'done');
      }}
    >
      <label htmlFor="nl-email" className="sr-only">
        Email adresa
      </label>
      <div className="flex items-center border-b border-white/40 focus-within:border-white transition-colors">
        <input
          id="nl-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Unesite email adresu"
          className="h-[4.4rem] md:h-[2.3rem] flex-1 bg-transparent text-[1.6rem] md:text-13 text-white placeholder:text-white/50 outline-none"
        />
        <button type="submit" aria-label="Prijavi se" className="p-[0.4rem] text-white">
          <ArrowRight className="size-[2.4rem] md:size-[1.6rem]" />
        </button>
      </div>
      <p aria-live="polite" className="mt-[0.6rem] text-[1.3rem] md:text-12 text-white/60 min-h-[1.2em]">
        {state === 'done' && 'Hvala! Javit ćemo vam se s novim nekretninama.'}
        {state === 'error' && 'Slanje nije uspjelo. Pišite nam na info@gigant.ba.'}
      </p>
    </form>
  );
}
