import { Clock, ExternalLink, MapPin, Phone } from 'lucide-react';
import { BUSINESS } from '../config/business';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../i18n/LanguageContext';
import { BrandEmblem } from './BrandEmblem';

export function Footer() {
  const { t } = useLanguage();
  const { navigate } = useStore();

  const navLinks = [
    { label: t.nav.home, href: '#home' },
    { label: t.nav.about, href: '#about' },
    { label: t.nav.sweets, href: '#our-sweets' },
    { label: t.nav.visit, href: '#visit-us' },
    { label: t.nav.contact, href: '#contact' },
  ];

  return (
    <footer className="bg-burgundy pb-24 text-cream print:hidden md:pb-0">
      <div className="h-px w-full bg-gradient-to-r from-transparent via-gold/60 to-transparent" />

      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-10 lg:py-20">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-12">
          {/* Brand Summary */}
          <div className="lg:col-span-4">
            <a href="#home" className="inline-flex items-center gap-3 text-surface">
              <BrandEmblem className="h-9 w-9 shrink-0 text-gold-soft" />
              <div className="leading-none">
                <span
                  className="block font-serif text-xl font-semibold tracking-tight text-surface"
                  style={{ fontFamily: 'var(--font-serif)' }}
                  lang="en"
                >
                  {BUSINESS.name}
                </span>
                <span
                  className="mt-1 block text-xs font-medium tracking-wide text-gold-soft"
                  style={{ fontFamily: 'var(--font-telugu)' }}
                  lang="te"
                >
                  మిఠాయి కొట్టు
                </span>
              </div>
            </a>
            <p
              className="mt-3 text-sm font-medium text-gold-soft/95"
              style={{ fontFamily: 'var(--font-telugu)' }}
              lang="te"
            >
              ప్రతి మిఠాయిలో ఆనందం
            </p>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-cream/80">
              {t.footer.description}
            </p>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold tracking-[0.2em] text-gold-soft uppercase font-sans">
              {t.footer.navigateHeading}
            </h3>
            <ul className="mt-5 space-y-3">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-sm text-cream/80 transition-colors hover:text-gold-soft"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Location & Hours */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold tracking-[0.2em] text-gold-soft uppercase font-sans">
              {t.footer.visitHeading}
            </h3>
            <div className="mt-5 space-y-4 text-sm text-cream/85">
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-soft" aria-hidden="true" />
                <p className="leading-relaxed">
                  {t.brand.addressLine1},
                  <br />
                  {t.brand.addressLine2}
                </p>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold-soft" aria-hidden="true" />
                <p>{t.brand.hoursFull}</p>
              </div>
              <a
                href={BUSINESS.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-gold-soft transition-colors hover:text-surface"
              >
                <span>{t.footer.directionsLink}</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold tracking-[0.2em] text-gold-soft uppercase font-sans">
              {t.footer.callHeading}
            </h3>
            <div className="mt-5 space-y-3">
              <a
                href={BUSINESS.primaryPhone.telHref}
                className="flex items-center gap-2.5 text-sm font-medium text-surface transition-colors hover:text-gold-soft"
              >
                <Phone className="h-4 w-4 shrink-0 text-gold-soft" aria-hidden="true" />
                <span>{BUSINESS.primaryPhone.display}</span>
              </a>
              <a
                href={BUSINESS.secondaryPhone.telHref}
                className="flex items-center gap-2.5 text-sm font-medium text-surface transition-colors hover:text-gold-soft"
              >
                <Phone className="h-4 w-4 shrink-0 text-gold-soft" aria-hidden="true" />
                <span>{BUSINESS.secondaryPhone.display}</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Legal Row */}
        <div className="mt-14 flex flex-col items-center justify-between gap-3 border-t border-gold-soft/20 pt-7 text-center text-xs text-cream/70 sm:flex-row sm:text-left">
          <p>{t.footer.copyright}</p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => navigate('/order')}
              className="cursor-pointer underline decoration-gold-soft/50 underline-offset-4 hover:text-gold-soft"
            >
              {t.phase2.myOrderNav}
            </button>
            <a
              href="/admin"
              target="_blank"
              rel="noopener noreferrer"
              className="cursor-pointer underline decoration-gold-soft/50 underline-offset-4 hover:text-gold-soft"
            >
              Admin
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
