"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";

const menus = [
  { label: "Ponuda", href: "/nekretnine" },
  { label: "Naselja", href: "/naselja" },
  { label: "Agenti", href: "/agenti" },
];

const aboutMenu = [
  { label: "Usluge", note: "Podrška pri kupovini, prodaji i najmu", href: "/usluge" },
  { label: "O nama", note: "Ko smo i kako radimo", href: "/o-nama" },
  { label: "Savjeti i vodiči", note: "Informacije za vaš sljedeći korak", href: "/blog" },
  { label: "Za medije", note: "Press informacije i kontakt", href: "/press" },
  { label: "Pridružite se timu", note: "Upoznajmo se", href: "/pridruzi-se" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const aboutRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const lastPointer = useRef("");

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 36);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) { setLastPath(pathname); setMobileOpen(false); setAboutOpen(false); }

  useEffect(() => {
    if (!aboutOpen && !mobileOpen) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") { setAboutOpen(false); setMobileOpen(false); } };
    const onPointer = (event: PointerEvent) => { if (aboutOpen && aboutRef.current && !aboutRef.current.contains(event.target as Node)) setAboutOpen(false); };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("pointerdown", onPointer); };
  }, [aboutOpen, mobileOpen]);

  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [mobileOpen]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const aboutActive = aboutMenu.some((item) => isActive(item.href));
  const hoverOpen = (event: ReactPointerEvent<HTMLElement>) => { if (event.pointerType !== "mouse") return; window.clearTimeout(closeTimer.current); setAboutOpen(true); };
  const hoverClose = (event: ReactPointerEvent<HTMLElement>) => { if (event.pointerType !== "mouse") return; closeTimer.current = window.setTimeout(() => setAboutOpen(false), 140); };

  return (
    <header className={`site-header${scrolled ? " is-scrolled" : ""}${mobileOpen ? " is-menu-open" : ""}`}>
      <Link className="brand-logo" href="/" aria-label="Gigant nekretnine – početna">
        <Image src="/images/gigant-logo.png" alt="Gigant nekretnine" width={150} height={75} loading="eager" />
      </Link>
      <nav className="desktop-nav" aria-label="Glavna navigacija">
        {menus.map((item) => <Link key={item.href} href={item.href} aria-current={isActive(item.href) ? "page" : undefined}>{item.label}</Link>)}
        <div className={`nav-dropdown${aboutOpen ? " is-open" : ""}`} ref={aboutRef} onPointerEnter={hoverOpen} onPointerLeave={hoverClose}>
          <button type="button" className={aboutActive ? "is-current" : undefined} aria-expanded={aboutOpen} aria-haspopup="true" aria-controls="about-menu" onKeyDown={() => { lastPointer.current = "key"; }} onPointerDown={(event) => { lastPointer.current = event.pointerType; }} onClick={() => setAboutOpen((open) => (lastPointer.current === "mouse" ? true : !open))}>O Gigantu <span className="chevron" aria-hidden="true">⌄</span></button>
          <div className="nav-menu nav-menu-wide" id="about-menu" hidden={!aboutOpen}>
            <span className="nav-menu-label">Upoznajte naš pristup</span>
            {aboutMenu.map((item) => <Link key={item.href} href={item.href} aria-current={isActive(item.href) ? "page" : undefined} onClick={() => setAboutOpen(false)}>{item.label} <small>{item.note}</small></Link>)}
          </div>
        </div>
      </nav>
      <Link className="header-contact" href="/kontakt">Razgovarajmo <span>↗</span></Link>
      <button className="mobile-menu-toggle" type="button" aria-expanded={mobileOpen} aria-controls="mobile-nav" aria-label={mobileOpen ? "Zatvori meni" : "Otvori meni"} onClick={() => setMobileOpen((open) => !open)}><span /><span /></button>
      <nav className="mobile-nav" id="mobile-nav" aria-label="Mobilna navigacija" hidden={!mobileOpen}>
        <div className="mobile-nav-group">{menus.map((item) => <Link key={item.href} href={item.href} aria-current={isActive(item.href) ? "page" : undefined}>{item.label}<span aria-hidden="true">→</span></Link>)}</div>
        <div className="mobile-nav-group"><span className="mobile-nav-label">O Gigantu</span>{aboutMenu.map((item) => <Link key={item.href} href={item.href} aria-current={isActive(item.href) ? "page" : undefined}>{item.label}<span aria-hidden="true">→</span></Link>)}</div>
        <Link className="mobile-nav-cta" href="/kontakt">Razgovarajmo <span aria-hidden="true">↗</span></Link>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return <footer className="site-footer" id="kontakt"><div className="footer-top"><div><Link className="footer-brand" href="/"><Image src="/images/gigant-logo.png" alt="Gigant" width={150} height={75} /></Link><p>Prostor za život.<br />Mjesto za nove priče.</p></div><div className="footer-links"><span>Istražite</span><Link href="/nekretnine">Ponuda nekretnina</Link><Link href="/naselja">Naselja</Link><Link href="/usluge">Naše usluge</Link><Link href="/o-nama">O nama</Link></div><div className="footer-links"><span>Razgovarajmo</span><a href="mailto:info@gigant.ba">info@gigant.ba</a><Link href="/kontakt">Kontakt i upiti</Link><Link href="/pridruzi-se">Pridruži se timu</Link></div><Link href="/nekretnine" className="footer-cta">Pronađi svoj prostor <span>↗</span></Link></div><div className="footer-bottom"><span>© 2026 Gigant nekretnine</span><span>Sarajevo, Bosna i Hercegovina</span><a href="#top">Na vrh ↑</a></div></footer>;
}
