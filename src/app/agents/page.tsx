import type { Metadata } from 'next';
import Accordion from '@/components/Accordion';
import AgentDirectory, { AgentSearchBar } from '@/components/AgentDirectory';
import Reveal from '@/components/Reveal';
import { TwoTone } from '@/components/ui';
import { agents } from '@/lib/agents';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Naš tim',
  description: 'Upoznajte agente Gigant Nekretnina – Jasmin Šarić (CEO) i tim saradnika s godinama iskustva na sarajevskom tržištu.',
  alternates: { canonical: '/agents/' },
};

export default function AgentsPage() {
  return (
    <div className="pt-[8.4rem] md:pt-[3.93rem]">
      <section>
      <div className="wrap gutter pt-[5rem] md:pt-[6.6rem] text-left md:text-center">
        <Reveal>
          <h1 className="text-[4.4rem] md:text-[6rem] font-bold leading-none tracking-[-0.06em]">Upoznajte naš tim</h1>
          <p className="mt-[2rem] md:mt-[2.2rem] max-w-[24rem] md:max-w-none text-[1.5rem] md:text-[1.2rem] font-medium tight-2">
            Agenti posvećeni vašem sljedećem koraku
          </p>
        </Reveal>
        <div className="mt-[3rem] md:mt-[4.3rem] text-left">
          <AgentSearchBar />
        </div>
      </div>

      {/* Team strip in place of FIND's group photo */}
      <div className="wrap gutter mt-[3rem] md:mt-[3.9rem]">
        <Reveal className="-mx-[2.1rem] md:mx-0 grid grid-cols-2 gap-[0.4rem] md:gap-[0.6rem] aspect-[372/333] md:aspect-[1290/516] overflow-hidden">
          {[agents.slice(0, 1), agents.slice(1)].map((group, gi) => (
            <div key={gi} className={`grid h-full min-h-0 gap-[0.4rem] md:gap-[0.6rem] ${gi ? 'grid-cols-2 grid-rows-2' : ''}`}>
              {group.map((a) => (
                <a key={a.slug} href={`#${a.slug}`} className="group relative min-h-0 overflow-hidden" aria-label={a.name}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={a.photo}
                    alt=""
                    className="h-full w-full object-cover object-[50%_25%] transition-transform duration-[1.2s] ease-[var(--ease-find)] group-hover:scale-105"
                  />
                  <span className="absolute inset-x-0 bottom-0 hidden md:block bg-gradient-to-t from-black/60 to-transparent p-[1rem] pt-[3rem] text-left text-[0.9rem] font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">
                    {a.name}
                  </span>
                </a>
              ))}
            </div>
          ))}
        </Reveal>
      </div>

      <div className="wrap gutter mt-[5rem] md:mt-[5rem]">
        <Reveal>
          <p className="text-[2.6rem] md:text-[2.5rem] font-medium leading-[1.2] md:leading-[1.15] tight">
            <TwoTone
              a="Gigant nekretnine – stručnjaci u vođenju kroz proces prodaje i kupovine nekretnina."
              b="Svaki Gigant agent posvećen je tome da sljedeći korak napravite sigurno, uz lokalno znanje i jasno razumijevanje vaših ciljeva."
            />
          </p>
        </Reveal>
      </div>
      </section>

      <section>
      <div className="wrap gutter pt-[7rem] md:pt-[10rem] split">
        <Reveal>
          <h2 className="text-[4.4rem] md:text-54 font-medium leading-[1] tight">
            Zašto raditi
            <br />s <span className="text-mute">Gigant</span>
            <br />
            <span className="text-mute">agentom?</span>
          </h2>
        </Reveal>
        <Reveal delay={0.06} className="mt-[3rem] md:mt-0">
          <Accordion
            items={[
              { title: 'Savjetovanje', body: 'Iskreni savjeti o cijeni, lokaciji i pravom trenutku – prije nego što donesete odluku.' },
              { title: 'Procjene nekretnina', body: 'Realna procjena vrijednosti vaše nekretnine na osnovu stanja tržišta u Sarajevu.' },
              { title: 'Povezivanje i prevođenje računa', body: 'Brinemo da komunalni i ostali računi pređu na novog vlasnika bez komplikacija.' },
              { title: 'Uknjižba i priprema za kredit', body: 'Pomažemo oko uknjižbe i pripreme dokumentacije za kredit, korak po korak.' },
              { title: 'Lokalno poznavanje tržišta', body: `${site.slogan} Poznajemo naselja, zgrade i cijene u kojima radimo.` },
            ]}
          />
        </Reveal>
      </div>
      </section>

      <section id="agenti" className="scroll-mt-[6rem]">
      <div className="wrap gutter pt-[7rem] md:pt-[4.4rem] pb-[7rem] md:pb-[9rem]">
        <Reveal>
          <h2 className="text-[4.4rem] md:text-54 font-medium leading-[1] tight mb-[3rem] md:mb-[3.5rem]">
            Naši <span className="text-mute">agenti</span>
          </h2>
        </Reveal>
        <AgentDirectory agents={agents} />
      </div>
      </section>
    </div>
  );
}
