import { Pill } from '@/components/ui';

export default function NotFound() {
  return (
    <section className="wrap gutter flex min-h-[80vh] flex-col items-center justify-center pt-[8rem] text-center">
      <p className="text-[1.4rem] md:text-13 font-semibold text-mute">404</p>
      <h1 className="mt-[1rem] text-[5rem] md:text-[5rem] font-bold leading-none tracking-[-0.06em]">Stranica nije pronađena</h1>
      <p className="mt-[1.6rem] text-[1.7rem] md:text-18 font-medium text-ink/60">Moguće je da je nekretnina prodana ili premještena.</p>
      <div className="mt-[3rem] md:mt-[2rem] flex gap-[1rem]">
        <Pill href="/search/">Pretraga nekretnina</Pill>
        <Pill href="/" variant="outline">Početna</Pill>
      </div>
    </section>
  );
}
