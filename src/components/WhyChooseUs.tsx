import { Clock, MapPin, Phone, Sparkles } from 'lucide-react';
import { useReveal } from '../hooks/useReveal';
import { useLanguage } from '../i18n/LanguageContext';

export function WhyChooseUs() {
  const { t } = useLanguage();
  const { ref, visible } = useReveal<HTMLElement>(0.08);

  const features = [
    { icon: MapPin, ...t.whyChoose.features.convenience },
    { icon: Phone, ...t.whyChoose.features.enquiries },
    { icon: Sparkles, ...t.whyChoose.features.moments },
    { icon: Clock, ...t.whyChoose.features.hours },
  ];

  return (
    <section
      ref={ref}
      aria-labelledby="why-choose-heading"
      className="bg-surface py-20 sm:py-24 lg:py-28"
    >
      <div
        className={`reveal-item mx-auto max-w-6xl px-4 sm:px-6 lg:px-10 ${
          visible ? 'is-visible' : ''
        }`}
      >
        <div className="max-w-[680px]">
          <p className="caption-3 tracking-[0.18em] text-gold-dark uppercase">
            {t.whyChoose.eyebrow}
          </p>
          <h2 id="why-choose-heading" className="heading-2 mt-3 text-burgundy">
            {t.whyChoose.heading}
          </h2>
        </div>

        {/* Asymmetric 2x2 editorial feature matrix with 1px hairline containment */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={index}
                className="group flex items-start gap-5 rounded-2xl border border-gold/25 bg-cream-light p-6 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-gold/60 hover:bg-surface hover:shadow-[var(--shadow-card-hover)] sm:p-8"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-burgundy text-gold-soft transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="heading-5 text-burgundy">
                      {feature.title}
                    </h3>
                    <span className="tabular-price caption-3 text-gold-dark" aria-hidden="true">
                      0{index + 1}
                    </span>
                  </div>
                  <p className="body-6 mt-2 leading-relaxed text-cocoa-muted">
                    {feature.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
