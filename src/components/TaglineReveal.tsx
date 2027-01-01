import { useEffect, useMemo, useRef, useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';

export function TaglineReveal() {
  const { language } = useLanguage();
  const sectionRef = useRef<HTMLElement>(null);
  const [activeCount, setActiveCount] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  const lines = useMemo(
    () =>
      language === 'te'
        ? [
            'రేపల్లెలోని ప్రతి వేడుకకు',
            'ఆప్యాయతతో అందించే మిఠాయిలు,',
            'కుటుంబంతో పంచుకునే మధుర క్షణాలు.',
          ]
        : [
            'Every celebration in Repalle',
            'deserves sweets made with care,',
            'shared together with family.',
          ],
    [language]
  );

  const words = useMemo(() => {
    const result: { text: string; lineIndex: number }[] = [];
    lines.forEach((line, lineIndex) => {
      line.split(' ').forEach((word) => {
        result.push({ text: word, lineIndex });
      });
    });
    return result;
  }, [lines]);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (media.matches) {
      setReducedMotion(true);
      setActiveCount(words.length);
      return;
    }

    let rafId = 0;

    const updateWords = () => {
      rafId = 0;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      // Trigger progress as section travels from 82% viewport height to 30%
      const start = vh * 0.82;
      const end = vh * 0.28;
      const raw = (start - rect.top) / Math.max(start - end, 1);
      const progress = Math.min(Math.max(raw, 0), 1);
      const nextCount = Math.round(progress * words.length);
      setActiveCount(nextCount);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateWords);
      }
    };

    updateWords();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [words.length]);

  let runningIndex = 0;

  return (
    <section
      ref={sectionRef}
      aria-label={language === 'te' ? 'మోహన్ రావు స్వీట్స్ సందేశం' : 'Mohan Rao Sweets promise'}
      className="border-y border-gold/25 bg-cream py-20 sm:py-24 lg:py-32"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-10">
        <div className="max-w-[680px]">
          <p className="caption-3 tracking-[0.18em] text-gold-dark uppercase">
            {language === 'te' ? 'మా ఆత్మీయత' : 'Sweetness brings people together'}
          </p>

          <h2 className="heading-2 mt-4 leading-[1.15] text-burgundy">
            {lines.map((line, lineIdx) => {
              const lineWords = line.split(' ');
              return (
                <span key={lineIdx} className="block">
                  {lineWords.map((word) => {
                    const idx = runningIndex++;
                    const isLit = reducedMotion || idx < activeCount;
                    return (
                      <span
                        key={`${lineIdx}-${idx}`}
                        className="inline-block transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                        style={{ opacity: isLit ? 1 : 0.25 }}
                      >
                        {word}
                        {'\u00A0'}
                      </span>
                    );
                  })}
                </span>
              );
            })}
          </h2>
        </div>
      </div>
    </section>
  );
}
