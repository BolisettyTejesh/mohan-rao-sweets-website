import { MapPin, Phone } from 'lucide-react';
import { BUSINESS } from '../config/business';
import { useLanguage } from '../i18n/LanguageContext';

/**
 * Sticky mobile conversion bar for effortless one-tap calling and directions
 * on phones. Hidden automatically on tablet/desktop viewports.
 */
export function MobileCallBar() {
  const { t } = useLanguage();

  return (
    <div
      className="fixed right-0 bottom-0 left-0 z-50 border-t border-gold/30 bg-cream/95 px-3 py-2.5 shadow-[0_-10px_30px_-16px_rgba(52,40,32,0.35)] backdrop-blur-md print:hidden md:hidden"
      role="region"
      aria-label={t.accessibility.quickActions}
    >
      <div className="mx-auto flex max-w-md items-center gap-2.5">
        <a
          href={BUSINESS.primaryPhone.telHref}
          className="flex flex-1 items-center justify-center gap-2 rounded-full bg-burgundy px-4 py-3 text-sm font-medium text-surface shadow-sm transition-colors active:bg-burgundy-dark"
        >
          <Phone className="h-4 w-4 shrink-0 text-gold-soft" aria-hidden="true" />
          <span>{t.mobileBar.callNow}</span>
        </a>
        <a
          href={BUSINESS.directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-1.5 rounded-full border border-burgundy/25 bg-surface px-4 py-3 text-sm font-medium text-burgundy transition-colors active:bg-cream"
        >
          <MapPin className="h-4 w-4 shrink-0 text-gold-dark" aria-hidden="true" />
          <span>{t.mobileBar.directions}</span>
        </a>
      </div>
    </div>
  );
}
