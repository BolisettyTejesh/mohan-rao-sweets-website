import { useEffect, useState } from 'react';
import { Phone, ShoppingBag } from 'lucide-react';
import { BUSINESS } from '../config/business';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../i18n/LanguageContext';
import { BrandEmblem } from './BrandEmblem';
import { LanguageSwitcher } from './LanguageSwitcher';

export function Navbar() {
  const { t } = useLanguage();
  const { cartCount, setDrawerOpen, navigate, routePath } = useStore();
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
    let rafId = 0;
    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(() => {
          rafId = 0;
          setScrolled(window.scrollY > 24);
        });
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const handleAnchorClick = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (routePath !== '/') {
      event.preventDefault();
      navigate(`/${href}`);
    }
    setMenuOpen(false);
  };

  return (
    <header className="sticky top-3 z-40 px-3 print:hidden sm:px-6">
      {/* Floating compact translucent pill navbar */}
      <nav
        aria-label={t.accessibility.primaryNav}
        className={`mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 rounded-full border px-3 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-5 lg:gap-4 ${
          scrolled
            ? 'border-gold/35 bg-cream/92 shadow-[0_12px_36px_-18px_rgba(52,40,32,0.28)] backdrop-blur-md'
            : 'border-gold/25 bg-cream/82 shadow-[0_8px_24px_-16px_rgba(52,40,32,0.18)] backdrop-blur-md'
        }`}
      >
        {/* Wordmark + Minimal Gold Emblem */}
        <a
          href="/#home"
          onClick={(e) => handleAnchorClick(e, '#home')}
          className="group flex min-w-0 shrink items-center gap-2 text-burgundy transition-opacity duration-300 hover:opacity-90 focus-visible:rounded-full sm:gap-2.5"
        >
          <BrandEmblem className="h-7 w-7 shrink-0 text-gold transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 sm:h-8 sm:w-8" />
          <div className="min-w-0 leading-none">
            <span
              className="title-3 block truncate font-semibold tracking-tight text-burgundy sm:text-lg"
              lang="en"
            >
              {BUSINESS.name}
            </span>
            <span
              className="caption-5 mt-0.5 block text-gold-dark"
              style={{ fontFamily: 'var(--font-telugu)' }}
              lang="te"
            >
              మిఠాయి కొట్టు
            </span>
          </div>
        </a>

        {/* Desktop Links */}
        <ul className="hidden items-center lg:flex lg:gap-4 xl:gap-6">
          {navLinks.map((link) => (
            <li key={link.href}>
              <a
                href={`/${link.href}`}
                onClick={(e) => handleAnchorClick(e, link.href)}
                className="title-4 relative whitespace-nowrap py-1 text-cocoa transition-colors duration-300 hover:text-burgundy after:absolute after:right-0 after:bottom-0 after:left-0 after:h-px after:origin-left after:scale-x-0 after:bg-gold after:transition-transform after:duration-300 after:ease-[cubic-bezier(0.22,1,0.36,1)] hover:after:scale-x-100"
              >
                {link.label}
              </a>
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={() => navigate('/order')}
              className={`title-4 relative cursor-pointer whitespace-nowrap py-1 transition-colors duration-300 ${
                routePath === '/order'
                  ? 'text-burgundy underline decoration-gold underline-offset-4'
                  : 'text-cocoa hover:text-burgundy'
              }`}
            >
              {t.phase2.myOrderNav}
            </button>
          </li>
        </ul>

        {/* Right Actions */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <div className="hidden lg:block">
            <LanguageSwitcher variant="desktop" />
          </div>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label={`${t.phase2.cartLabel} (${cartCount})`}
            className="button-sm relative inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-gold/40 bg-surface px-3 text-burgundy transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-burgundy/40 active:scale-[0.98]"
          >
            <ShoppingBag className="h-4 w-4 text-burgundy" aria-hidden="true" />
            <span className="hidden sm:inline">{t.phase2.cartLabel}</span>
            <span className="tabular-price inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-burgundy px-1.5 text-xs font-semibold text-surface">
              {cartCount}
            </span>
          </button>

          <a
            href={BUSINESS.primaryPhone.telHref}
            className="button-sm hidden shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-burgundy px-4 py-2.5 text-surface transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-burgundy-dark active:scale-[0.98] sm:inline-flex"
          >
            <Phone className="h-4 w-4 text-gold-soft" aria-hidden="true" />
            <span>{t.nav.callNow}</span>
          </a>

          {/* Animated Open/Close Toggle (B7) */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="relative inline-flex h-10 w-10 shrink-0 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-full border border-gold/40 bg-surface text-burgundy transition-colors duration-300 hover:border-burgundy/40 active:scale-[0.98] lg:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? t.accessibility.closeMenu : t.accessibility.openMenu}
          >
            <span
              className={`block h-0.5 w-4 rounded-full bg-burgundy transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                menuOpen ? 'translate-y-1 rotate-45' : ''
              }`}
            />
            <span
              className={`block h-0.5 w-4 rounded-full bg-burgundy transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                menuOpen ? '-translate-y-1 -rotate-45' : ''
              }`}
            />
          </button>
        </div>
      </nav>

      {/* Full-Height Mobile Navigation Panel (B7: translucent high-opacity blur + 60ms staggered links) */}
      <div
        id="mobile-nav-drawer"
        className={`fixed inset-0 top-0 z-50 flex flex-col justify-between bg-cream/95 px-5 pt-6 pb-8 backdrop-blur-lg transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] lg:hidden ${
          menuOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
        aria-hidden={!menuOpen}
      >
        <div>
          <div className="flex items-center justify-between border-b border-gold/25 pb-4">
            <div className="flex items-center gap-2.5">
              <BrandEmblem className="h-7 w-7 text-gold" />
              <span className="title-2 font-semibold text-burgundy">{BUSINESS.name}</span>
            </div>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-gold/40 bg-surface text-burgundy transition-transform duration-300 active:scale-[0.98]"
              aria-label={t.accessibility.closeMenu}
            >
              <span className="sr-only">{t.accessibility.closeMenu}</span>
              <span className="relative flex h-4 w-4 items-center justify-center">
                <span className="absolute h-0.5 w-4 rotate-45 rounded-full bg-burgundy" />
                <span className="absolute h-0.5 w-4 -rotate-45 rounded-full bg-burgundy" />
              </span>
            </button>
          </div>

          <div className="py-4">
            <LanguageSwitcher variant="mobile" />
          </div>

          <div className="mt-2 space-y-2">
            {navLinks.map((link, idx) => (
              <a
                key={link.href}
                href={`/${link.href}`}
                tabIndex={menuOpen ? 0 : -1}
                onClick={(e) => handleAnchorClick(e, link.href)}
                style={{ transitionDelay: menuOpen ? `${Math.min(idx * 60, 360)}ms` : '0ms' }}
                className={`title-1 flex items-center justify-between rounded-xl border border-gold/20 bg-surface px-4 py-3.5 text-cocoa transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-burgundy/30 hover:text-burgundy ${
                  menuOpen ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
                }`}
              >
                <span>{link.label}</span>
                <span className="h-1.5 w-1.5 rotate-45 bg-gold" aria-hidden="true" />
              </a>
            ))}

            <button
              type="button"
              tabIndex={menuOpen ? 0 : -1}
              onClick={() => {
                navigate('/order');
                setMenuOpen(false);
              }}
              style={{ transitionDelay: menuOpen ? '300ms' : '0ms' }}
              className={`title-1 flex w-full cursor-pointer items-center justify-between rounded-xl border border-gold/20 bg-surface px-4 py-3.5 text-cocoa transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-burgundy/30 hover:text-burgundy ${
                menuOpen ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
              }`}
            >
              <span>{t.phase2.myOrderNav}</span>
              <span className="h-1.5 w-1.5 rotate-45 bg-gold" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="pt-4">
          <a
            href={BUSINESS.primaryPhone.telHref}
            tabIndex={menuOpen ? 0 : -1}
            className="button-md flex w-full items-center justify-center gap-2 rounded-full bg-burgundy px-5 py-3.5 text-surface transition-all duration-300 hover:bg-burgundy-dark active:scale-[0.98]"
          >
            <Phone className="h-4 w-4 text-gold-soft" aria-hidden="true" />
            <span>{t.nav.callWithNumber}</span>
          </a>
          <p className="caption-4 mt-3 text-center text-cocoa-muted">
            {t.brand.locationShort} · {t.brand.hoursTime}
          </p>
        </div>
      </div>
    </header>
  );
}
