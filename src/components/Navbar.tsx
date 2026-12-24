import { useEffect, useState } from 'react';
import { Menu, Phone, X } from 'lucide-react';
import { BUSINESS } from '../config/business';
import { useLanguage } from '../i18n/LanguageContext';
import { BrandEmblem } from './BrandEmblem';
import { LanguageSwitcher } from './LanguageSwitcher';

export function Navbar() {
  const { t, language } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const navLinks = [
    { label: t.nav.home, href: '#home' },
    { label: t.nav.about, href: '#about' },
    { label: t.nav.sweets, href: '#our-sweets' },
    { label: t.nav.visit, href: '#visit-us' },
    { label: t.nav.contact, href: '#contact' },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'border-b border-gold/25 bg-cream/95 shadow-[0_6px_24px_-16px_rgba(52,40,32,0.28)] backdrop-blur-md'
          : 'border-b border-gold/15 bg-cream/90 backdrop-blur-sm'
      }`}
    >
      <nav
        aria-label={t.accessibility.primaryNav}
        className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:gap-4 lg:px-6 xl:gap-6 xl:px-10"
      >
        {/* Wordmark + Minimal Gold Emblem — brand name always stays "Mohan Rao Sweets" */}
        <a
          href="#home"
          className="group flex min-w-0 shrink-0 items-center gap-2 text-burgundy transition-opacity hover:opacity-90 sm:gap-2.5"
          onClick={() => setMenuOpen(false)}
        >
          <BrandEmblem className="h-8 w-8 shrink-0 text-gold transition-transform duration-300 group-hover:scale-105 sm:h-9 sm:w-9" />
          <div className="min-w-0 leading-none">
            <span
              className="block truncate font-serif text-[1.05rem] font-semibold tracking-tight text-burgundy sm:text-xl lg:text-[1.1rem] xl:text-xl"
              style={{ fontFamily: 'var(--font-serif)' }}
              lang="en"
            >
              {BUSINESS.name}
            </span>
            <span
              className={`mt-0.5 block font-medium text-gold-dark ${
                language === 'te' ? 'text-[11px] tracking-wide' : 'text-[10px] tracking-[0.22em] uppercase'
              }`}
            >
              {t.brand.cityLabel}
            </span>
          </div>
        </a>

        {/* Desktop Links */}
        <ul className="hidden items-center lg:flex lg:gap-4 xl:gap-7">
          {navLinks.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="relative whitespace-nowrap py-1 text-[13px] font-medium text-cocoa transition-colors hover:text-burgundy xl:text-sm after:absolute after:right-0 after:bottom-0 after:left-0 after:h-px after:origin-left after:scale-x-0 after:bg-gold after:transition-transform after:duration-300 hover:after:scale-x-100"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        {/* Right Actions: Desktop Language Switcher + Call Now + Mobile Hamburger */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5 xl:gap-3">
          <div className="hidden lg:block">
            <LanguageSwitcher variant="desktop" />
          </div>

          <a
            href={BUSINESS.primaryPhone.telHref}
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-burgundy px-4 py-2.5 text-[13px] font-medium text-surface shadow-[0_10px_24px_-12px_rgba(100,30,40,0.65)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-burgundy-dark sm:px-4 xl:px-5 xl:text-sm"
          >
            <Phone className="h-4 w-4 text-gold-soft" aria-hidden="true" />
            <span className="hidden sm:inline">{t.nav.callNow}</span>
            <span className="sm:hidden">{t.nav.callShort}</span>
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-gold/35 bg-surface/80 text-burgundy transition-colors hover:border-burgundy/40 hover:bg-surface lg:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? t.accessibility.closeMenu : t.accessibility.openMenu}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Navigation Drawer (includes Language Switcher) */}
      <div
        id="mobile-nav-drawer"
        className={`overflow-hidden border-t border-gold/20 bg-cream-light transition-all duration-300 lg:hidden ${
          menuOpen ? 'max-h-[540px] opacity-100' : 'max-h-0 opacity-0'
        }`}
        aria-hidden={!menuOpen}
      >
        <div className="mx-auto max-w-7xl space-y-1 px-4 py-5 sm:px-6">
          {/* Language Switcher inside hamburger menu */}
          <div className="pb-3">
            <LanguageSwitcher variant="mobile" />
          </div>

          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              tabIndex={menuOpen ? 0 : -1}
              onClick={() => setMenuOpen(false)}
              className="flex items-center justify-between rounded-xl px-4 py-3 text-base font-medium text-cocoa transition-colors hover:bg-cream hover:text-burgundy"
            >
              <span>{link.label}</span>
              <span className="h-1.5 w-1.5 rotate-45 bg-gold/70" aria-hidden="true" />
            </a>
          ))}

          <div className="pt-3">
            <a
              href={BUSINESS.primaryPhone.telHref}
              tabIndex={menuOpen ? 0 : -1}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-burgundy px-5 py-3.5 text-sm font-medium text-surface transition-colors hover:bg-burgundy-dark"
            >
              <Phone className="h-4 w-4 text-gold-soft" aria-hidden="true" />
              <span>{t.nav.callWithNumber}</span>
            </a>
            <p className="mt-2.5 text-center text-xs text-cocoa-muted">
              {t.brand.locationShort} &middot; {t.brand.hoursTime}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
