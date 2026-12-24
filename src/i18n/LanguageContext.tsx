import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { type Language, TRANSLATIONS, type TranslationSchema } from './translations';

const STORAGE_KEY = 'mohan-rao-sweets-lang';

function readStoredLanguage(): Language {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'te' || saved === 'en') {
      return saved;
    }
  } catch {
    // Ignore storage access errors (e.g. restricted browsing contexts).
  }
  return 'en';
}

interface LanguageContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: TranslationSchema;
  isTransitioning: boolean;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(readStoredLanguage);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const swapTimerRef = useRef<number | null>(null);
  const settleTimerRef = useRef<number | null>(null);

  // Sync <html lang>, <title>, and <meta name="description"> with active language.
  useEffect(() => {
    const copy = TRANSLATIONS[language];
    document.documentElement.lang = language;
    document.title = copy.meta.title;

    const descriptionTag = document.querySelector('meta[name="description"]');
    if (descriptionTag) {
      descriptionTag.setAttribute('content', copy.meta.description);
    }
  }, [language]);

  // Clear pending timers on unmount.
  useEffect(() => {
    return () => {
      if (swapTimerRef.current !== null) window.clearTimeout(swapTimerRef.current);
      if (settleTimerRef.current !== null) window.clearTimeout(settleTimerRef.current);
    };
  }, []);

  const setLanguage = useCallback(
    (next: Language) => {
      if (next === language) return;

      if (swapTimerRef.current !== null) window.clearTimeout(swapTimerRef.current);
      if (settleTimerRef.current !== null) window.clearTimeout(settleTimerRef.current);

      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage errors safely.
      }

      // Subtle fade transition without page reload; keeps current scroll position intact.
      setIsTransitioning(true);
      swapTimerRef.current = window.setTimeout(() => {
        setLanguageState(next);
        settleTimerRef.current = window.setTimeout(() => {
          setIsTransitioning(false);
        }, 40);
      }, 130);
    },
    [language]
  );

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      setLanguage,
      t: TRANSLATIONS[language],
      isTransitioning,
    }),
    [language, setLanguage, isTransitioning]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
