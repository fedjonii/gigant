'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { nav, site } from '@/lib/site';
import { Chevron, Close, Phone, WhatsApp, Viber, Mail } from './icons';
import { Logo } from './ui';

export default function Header() {
  const pathname = usePathname() || '/';
  const dark = pathname.startsWith('/join');
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [openSub, setOpenSub] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);

  const [hidden, setHidden] = useState(false);

  // FIND-style header: slides away while scrolling down, comes back on the first scroll up
  useEffect(() => {
    let lastY = window.scrollY;
    const on = () => {
      const y = window.scrollY;
      setScrolled(y > 8);
      if (Math.abs(y - lastY) > 6) {
        setHidden(y > lastY && y > 400);
        lastY = y;
      }
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  useEffect(() => {
    setOpen(false);
    setHover(null);
  }, [pathname]);

  useEffect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : '';
  }, [open]);

  const bar = dark
    ? 'bg-ink text-white'
    : scrolled
      ? 'bg-white/85 backdrop-blur-md text-ink shadow-[0_1px_0_rgba(21,23,23,0.08)]'
      : 'bg-white/10 backdrop-blur-[2px] text-ink';

  return (
    <>
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,transform] duration-500 ease-[var(--ease-find)] ${bar} ${
        hidden && !open && !hover ? '-translate-y-full' : 'translate-y-0'
      }`}
    >
      <div className="wrap gutter flex h-[8.4rem] md:h-[3.93rem] items-center justify-between">
        <Link href="/" aria-label="Gigant Nekretnine – početna" className="shrink-0">
          <Logo white={dark} className="h-[3.7rem] md:h-[2.4rem] w-auto" />
        </Link>

        {/* Desktop navigation */}
        <div role="navigation" aria-label="Glavna navigacija" className="hidden md:flex items-center gap-[2rem] text-15 font-medium">
          {nav.map((item) =>
            item.children ? (
              <div
                key={item.label}
                className="relative"
                onMouseEnter={() => setHover(item.label)}
                onMouseLeave={() => setHover(null)}
              >
                <button
                  type="button"
                  aria-expanded={hover === item.label}
                  aria-haspopup="true"
                  onClick={() => setHover(item.label)}
                  onKeyDown={(e) => e.key === 'Escape' && setHover(null)}
                  className="flex items-center gap-[0.5rem] py-[1rem] cursor-pointer"
                >
                  {item.label}
                  <Chevron
                    className={`size-[1rem] transition-transform duration-300 ${hover === item.label ? 'rotate-180' : ''}`}
                  />
                </button>
                <AnimatePresence>
                  {hover === item.label && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute left-1/2 top-full -translate-x-1/2 pt-[0.4rem]"
                    >
                      <ul className="min-w-[15rem] rounded-[0.5rem] bg-white p-[0.5rem] text-ink shadow-[0_12px_40px_rgba(21,23,23,0.14)] ring-1 ring-ink/5">
                        {item.children.map((c) => (
                          <li key={c.href + c.label}>
                            <Link
                              href={c.href}
                              className="block rounded-[0.35rem] px-[1rem] py-[0.65rem] hover:bg-paper transition-colors"
                            >
                              <span className="block text-15">{c.label}</span>
                              {c.note && <span className="block text-12 text-ink/50 font-normal mt-[0.1rem]">{c.note}</span>}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link
                key={item.label}
                href={item.href}
                className={`py-[1rem] ulink ${pathname.startsWith(item.href) ? 'bg-[length:100%_1px]' : ''}`}
              >
                {item.label}
              </Link>
            ),
          )}
        </div>

        <Link
          href="/kontakt/"
          className={`hidden md:inline-flex h-[2.93rem] items-center rounded-pill px-[1.55rem] text-15 font-semibold transition-colors ${
            dark ? 'text-white hover:bg-white/10' : 'bg-ink text-white hover:bg-black'
          }`}
        >
          Kontakt
        </Link>

        {/* Phone menu button */}
        <button
          type="button"
          aria-label="Otvori meni"
          aria-expanded={open}
          onClick={() => setOpen(true)}
          className="md:hidden flex h-[4.4rem] w-[4.4rem] -mr-[0.8rem] flex-col items-center justify-center gap-[0.8rem]"
        >
          <span className={`block h-[2px] w-[2.8rem] ${dark ? 'bg-white' : 'bg-ink'}`} />
          <span className={`block h-[2px] w-[2.8rem] ${dark ? 'bg-white' : 'bg-ink'}`} />
        </button>
      </div>

    </header>
      {/* Menu panel — always in the page, shown when the menu button is pressed (phones) */}
      <motion.div
        initial={false}
        animate={open ? { opacity: 1 } : { opacity: 0 }}
        transition={{ duration: 0.3 }}
        className={`fixed inset-0 z-[60] flex flex-col bg-white text-ink ${open ? 'visible' : 'invisible pointer-events-none'}`}
        role="dialog"
        aria-modal={open}
        aria-hidden={!open}
        aria-label="Meni"
      >
        <div className="gutter flex h-[8.4rem] md:h-[3.93rem] items-center justify-between">
          <Link href="/" onClick={() => setOpen(false)} aria-label="Početna" tabIndex={open ? 0 : -1}>
            <Logo className="h-[3.7rem] md:h-[2.4rem] w-auto" />
          </Link>
          <button
            type="button"
            aria-label="Zatvori meni"
            tabIndex={open ? 0 : -1}
            onClick={() => setOpen(false)}
            className="-mr-[0.8rem] flex h-[4.4rem] w-[4.4rem] items-center justify-center"
          >
            <Close className="size-[2.8rem] md:size-[1.6rem]" />
          </button>
        </div>
        <nav
          aria-label="Mobilna navigacija"
          className="flex flex-1 flex-col gap-[2.5rem] md:gap-[1.27rem] overflow-y-auto px-[4rem] py-[3rem] md:px-[2rem] md:py-[1.5rem]"
        >
          {nav.map((item, i) => (
            <motion.div
              key={item.label}
              initial={false}
              animate={open ? { opacity: 1, y: 0 } : { opacity: 0, y: 22 }}
              transition={{ delay: open ? 0.05 + i * 0.05 : 0, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              {item.children ? (
                <>
                  <button
                    type="button"
                    tabIndex={open ? 0 : -1}
                    aria-expanded={openSub === item.label}
                    onClick={() => setOpenSub(openSub === item.label ? null : item.label)}
                    className="flex w-full items-center justify-between text-[2.7rem] md:text-19 font-medium tight-2"
                  >
                    {item.label}
                    <Chevron
                      className={`size-[2rem] md:size-[1.2rem] text-ink/40 transition-transform ${openSub === item.label ? 'rotate-180' : ''}`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {openSub === item.label && (
                      <motion.ul
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden pl-[0.2rem]"
                      >
                        {item.children.map((c) => (
                          <li key={c.href + c.label}>
                            <Link
                              href={c.href}
                              onClick={() => setOpen(false)}
                              className="block pt-[1.2rem] text-[1.9rem] md:text-15 text-ink/70"
                            >
                              {c.label}
                            </Link>
                          </li>
                        ))}
                      </motion.ul>
                    )}
                  </AnimatePresence>
                </>
              ) : (
                <Link
                  href={item.href}
                  tabIndex={open ? 0 : -1}
                  onClick={() => setOpen(false)}
                  className="block text-[2.7rem] md:text-19 font-medium tight-2"
                >
                  {item.label}
                </Link>
              )}
            </motion.div>
          ))}
          <motion.div
            initial={false}
            animate={open ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ delay: open ? 0.45 : 0, duration: 0.5 }}
            className="mt-[1rem] grid grid-cols-2 gap-[1rem] text-[1.6rem] md:text-13"
          >
            <a href={site.phoneHref} tabIndex={open ? 0 : -1} className="flex h-[5rem] md:h-[2.93rem] items-center justify-center gap-[0.8rem] rounded-pill bg-ink text-white">
              <Phone className="size-[1.8rem] md:size-[1rem]" /> Pozovite
            </a>
            <a href={site.whatsapp} tabIndex={open ? 0 : -1} target="_blank" rel="noopener" className="flex h-[5rem] md:h-[2.93rem] items-center justify-center gap-[0.8rem] rounded-pill border border-ink/20">
              <WhatsApp className="size-[1.8rem] md:size-[1rem]" /> WhatsApp
            </a>
            <a href={site.viber} tabIndex={open ? 0 : -1} className="flex h-[5rem] md:h-[2.93rem] items-center justify-center gap-[0.8rem] rounded-pill border border-ink/20">
              <Viber className="size-[1.8rem] md:size-[1rem]" /> Viber
            </a>
            <a href={site.emailHref} tabIndex={open ? 0 : -1} className="flex h-[5rem] md:h-[2.93rem] items-center justify-center gap-[0.8rem] rounded-pill border border-ink/20">
              <Mail className="size-[1.8rem] md:size-[1rem]" /> Email
            </a>
          </motion.div>
        </nav>
      </motion.div>
    </>
  );
}
