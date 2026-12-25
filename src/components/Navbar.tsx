import { useEffect, useState } from 'react';
import { Menu, Phone, ShoppingBag, X } from 'lucide-react';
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

  const handleAnchorClick = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (routePath !== '/') {
      event.preventDefault();
      navigate(`/${href}`);
    }
    setMenuOpen(false);
  };

  return (
    <header
      className={`sticky top-0 z-40 print:hidden transition-all duration-300 ${
        scrolled
          ? 'border-b border-gold/25 bg-cream/95 shadow-[0_6px_24px_-16px_rgba(52,40,32,0.28)] backdrop-blur-md'
          : 'border-b border-gold/15 bg-cream/90 backdrop-blur-sm'
      }`}
    >
      <nav
        aria-label={t.accessibility.primaryNav}
        className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:gap-4 lg:px-6 xl:gap-5 xl:px-10"
      >
        {/* Wordmark + Minimal Gold Emblem */}
        <a
          href="/#home"
          onClick={(e) => handleAnchorClick(e, '#home')}
          className="group flex min-w-0 shrink-0 items-center gap-2 text-burgundy transition-opacity hover:opacity-90 sm:gap-2.5"
        >
          <BrandEmblem className="h-8 w-8 shrink-0 text-gold transition-transform duration-300 group-hover:scale-105 sm:h-9 sm:w-9" />
          <div className="min-w-0 leading-none">
            <span
              className="block truncate font-serif text-[1.02rem] font-semibold tracking-tight text-burgundy sm:text-xl lg:text-[1.08rem] xl:text-xl"
              style={{ fontFamily: 'var(--font-serif)' }}
              lang="en"
            >
              {BUSINESS.name}
            </span>
            <span
              className="mt-0.5 block text-[11px] font-medium tracking-wide text-gold-dark"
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
                className="relative whitespace-nowrap py-1 text-[13px] font-medium text-cocoa transition-colors hover:text-burgundy xl:text-sm after:absolute after:right-0 after:bottom-0 after:left-0 after:h-px after:origin-left after:scale-x-0 after:bg-gold after:transition-transform after:duration-300 hover:after:scale-x-100"
              >
                {link.label}
              </a>
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={() => navigate('/order')}
              className={`relative cursor-pointer whitespace-nowrap py-1 text-[13px] font-medium transition-colors xl:text-sm ${
                routePath === '/order'
                  ? 'text-burgundy underline decoration-gold underline-offset-4'
                  : 'text-cocoa hover:text-burgundy'
              }`}
            >
              {t.phase2.myOrderNav}
            </button>
          </li>
        </ul>

        {/* Right Actions: Language Switcher + Cart Button + Call Now + Mobile Hamburger */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          <div className="hidden lg:block">
            <LanguageSwitcher variant="desktop" />
          </div>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label={`${t.phase2.cartLabel} (${cartCount})`}
            className="relative inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-gold/45 bg-surface px-3 text-xs font-medium text-burgundy shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-burgundy/40 sm:px-3.5"
          >
            <ShoppingBag className="h-4 w-4 text-burgundy" aria-hidden="true" />
            <span className="hidden sm:inline">{t.phase2.cartLabel}</span>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-burgundy px-1.5 text-[11px] font-semibold text-surface">
              {cartCount}
            </span>
          </button>

          <a
            href={BUSINESS.primaryPhone.telHref}
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-burgundy px-3.5 py-2.5 text-[13px] font-medium text-surface shadow-[0_10px_24px_-12px_rgba(100,30,40,0.65)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-burgundy-dark sm:px-4 xl:px-5 xl:text-sm"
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

      {/* Mobile Navigation Drawer */}
      <div
        id="mobile-nav-drawer"
        className={`overflow-hidden border-t border-gold/20 bg-cream-light transition-all duration-300 lg:hidden ${
          menuOpen ? 'max-h-[600px] opacity-100' : 'max-h-0 opacity-0'
        }`}
        aria-hidden={!menuOpen}
      >
        <div className="mx-auto max-w-7xl space-y-1 px-4 py-5 sm:px-6">
          <div className="pb-3">
            <LanguageSwitcher variant="mobile" />
          </div>

          {navLinks.map((link) => (
            <a
              key={link.href}
              href={`/${link.href}`}
              tabIndex={menuOpen ? 0 : -1}
              onClick={(e) => handleAnchorClick(e, link.href)}
              className="flex items-center justify-between rounded-xl px-4 py-3 text-base font-medium text-cocoa transition-colors hover:bg-cream hover:text-burgundy"
            >
              <span>{link.label}</span>
              <span className="h-1.5 w-1.5 rotate-45 bg-gold/70" aria-hidden="true" />
            </a>
          ))}

          <button
            type="button"
            tabIndex={menuOpen ? 0 : -1}
            onClick={() => {
              navigate('/order');
              setMenuOpen(false);
            }}
            className="flex w-full cursor-pointer items-center justify-between rounded-xl px-4 py-3 text-base font-medium text-cocoa transition-colors hover:bg-cream hover:text-burgundy"
          >
            <span>{t.phase2.myOrderNav}</span>
            <span className="h-1.5 w-1.5 rotate-45 bg-gold/70" aria-hidden="true" />
          </button>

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
