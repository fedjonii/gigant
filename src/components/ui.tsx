import Link from 'next/link';
import type { ComponentProps, ReactNode } from 'react';
import { ArrowRight } from './icons';

type Variant = 'dark' | 'light' | 'outline' | 'outline-light';

const variants: Record<Variant, string> = {
  dark: 'bg-ink text-white hover:bg-black',
  light: 'bg-white text-ink hover:bg-paper',
  outline: 'border border-ink/25 text-ink bg-white hover:border-ink',
  'outline-light': 'border border-white/50 text-white hover:border-white hover:bg-white/10',
};

/** FIND pill button: 44px high, 13.5px medium text, arrow that slides on hover. */
export function pillClass(variant: Variant = 'dark', extra = '') {
  return [
    'group inline-flex items-center justify-center gap-[1.2rem] md:gap-[0.8rem] rounded-pill whitespace-nowrap',
    'h-[5.4rem] px-[2.5rem] text-24 md:h-[2.93rem] md:px-[1.5rem] md:text-13',
    'font-medium transition-colors duration-300',
    variants[variant],
    extra,
  ].join(' ');
}

export function Pill({
  href,
  children,
  variant = 'dark',
  className = '',
  arrow = true,
  ...rest
}: { href: string; children: ReactNode; variant?: Variant; className?: string; arrow?: boolean } & Omit<
  ComponentProps<'a'>,
  'href'
>) {
  const external = /^(https?:|mailto:|tel:|viber:)/.test(href);
  const inner = (
    <>
      <span>{children}</span>
      {arrow && (
        <ArrowRight className="size-[2.2rem] md:size-[1.2rem] transition-transform duration-300 ease-[var(--ease-find)] group-hover:translate-x-[0.3rem]" />
      )}
    </>
  );
  if (external)
    return (
      <a href={href} className={pillClass(variant, className)} {...rest}>
        {inner}
      </a>
    );
  return (
    <Link href={href} className={pillClass(variant, className)} {...(rest as object)}>
      {inner}
    </Link>
  );
}

/** Two-tone heading: first part in ink, second part in the FIND grey. */
export function TwoTone({ a, b, light = false }: { a: ReactNode; b: ReactNode; light?: boolean }) {
  return (
    <>
      <span>{a}</span> <span className={light ? 'text-white/55' : 'text-mute'}>{b}</span>
    </>
  );
}

/** Responsive image from the pre-sized pair `${base}-m.jpg` (760w) / `${base}.jpg` (1600w). */
export function Photo({
  base,
  alt,
  sizes = '100vw',
  className = '',
  priority = false,
  eager = false,
}: {
  base: string;
  alt: string;
  sizes?: string;
  className?: string;
  priority?: boolean;
  /** load right away without raising its network priority (small images high on the page) */
  eager?: boolean;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`${base}.jpg`}
      srcSet={`${base}-m.jpg 760w, ${base}.jpg 1600w`}
      sizes={sizes}
      alt={alt}
      loading={priority || eager ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
      className={className}
    />
  );
}

export function Logo({ white = false, className = '' }: { white?: boolean; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={white ? '/img/logo-gigant-white.png' : '/img/logo-gigant.png'}
      alt="Gigant Nekretnine"
      width={1200}
      height={430}
      className={className}
    />
  );
}

export function Eyebrow({ children, className = '', as: Tag = 'p' }: { children: ReactNode; className?: string; as?: 'p' | 'h2' }) {
  return <Tag className={`text-[2rem] md:text-15 font-semibold tight-2 ${className}`}>{children}</Tag>;
}
