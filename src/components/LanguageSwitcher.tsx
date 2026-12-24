import { Globe } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

interface LanguageSwitcherProps {
  /** Compact inline pill for desktop navbar, or comfortable full-row layout for mobile drawer. */
  variant?: 'desktop' | 'mobile';
  onSelect?: () => void;
}

export function LanguageSwitcher({ variant = 'desktop', onSelect }: LanguageSwitcherProps) {
  const { language, setLanguage, t } = useLanguage();

  const handleChange = (next: 'en' | 'te') => {
    setLanguage(next);
    if (onSelect) {
      onSelect();
    }
  };

  if (variant === 'mobile') {
    return (
      <div
        role="group"
        aria-label={t.accessibility.languageSelectorLabel}
        className="flex items-center justify-between gap-3 rounded-2xl border border-gold/30 bg-cream/75 px-4 py-3"
      >
        <div className="flex items-center gap-2 text-xs font-medium text-cocoa-muted">
          <Globe className="h-4 w-4 shrink-0 text-gold-dark" aria-hidden="true" />
          <span>{t.accessibility.languageSelectorLabel}</span>
        </div>

        <div className="inline-flex items-center rounded-full border border-gold/35 bg-surface p-0.5 text-xs font-medium">
          <button
            type="button"
            onClick={() => handleChange('en')}
            aria-pressed={language === 'en'}
            className={`cursor-pointer rounded-full px-3 py-1.5 font-sans transition-all duration-200 ${
              language === 'en'
                ? 'bg-burgundy text-surface shadow-xs'
                : 'text-cocoa hover:text-burgundy'
            }`}
          >
            English
          </button>
          <span className="h-3.5 w-px bg-gold/35" aria-hidden="true" />
          <button
            type="button"
            onClick={() => handleChange('te')}
            aria-pressed={language === 'te'}
            className={`cursor-pointer rounded-full px-3 py-1.5 transition-all duration-200 ${
              language === 'te'
                ? 'bg-burgundy text-surface shadow-xs'
                : 'text-cocoa hover:text-burgundy'
            }`}
            style={{ fontFamily: 'var(--font-telugu)' }}
          >
            తెలుగు
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      role="group"
      aria-label={t.accessibility.languageSelectorLabel}
      className="inline-flex items-center gap-1 rounded-full border border-gold/40 bg-surface/85 px-1 py-1 shadow-[0_6px_18px_-14px_rgba(52,40,32,0.3)] backdrop-blur-sm"
    >
      <Globe className="ml-2 mr-0.5 h-3.5 w-3.5 shrink-0 text-gold-dark" aria-hidden="true" />
      <button
        type="button"
        onClick={() => handleChange('en')}
        aria-pressed={language === 'en'}
        className={`cursor-pointer rounded-full px-2.5 py-1 text-xs font-medium font-sans transition-all duration-200 ${
          language === 'en'
            ? 'bg-burgundy text-surface shadow-xs'
            : 'text-cocoa hover:text-burgundy'
        }`}
      >
        English
      </button>
      <span className="h-3 w-px bg-gold/40" aria-hidden="true" />
      <button
        type="button"
        onClick={() => handleChange('te')}
        aria-pressed={language === 'te'}
        className={`cursor-pointer rounded-full px-2.5 py-1 text-xs font-medium leading-snug transition-all duration-200 ${
          language === 'te'
            ? 'bg-burgundy text-surface shadow-xs'
            : 'text-cocoa hover:text-burgundy'
        }`}
        style={{ fontFamily: 'var(--font-telugu)' }}
      >
        తెలుగు
      </button>
    </div>
  );
}
