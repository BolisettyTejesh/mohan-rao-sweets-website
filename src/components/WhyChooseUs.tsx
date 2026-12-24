import { Clock, MapPin, Phone, Sparkles } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { GoldDivider } from './BrandEmblem';

export function WhyChooseUs() {
  const { t } = useLanguage();

  const features = [
    { icon: MapPin, ...t.whyChoose.features.convenience },
    { icon: Phone, ...t.whyChoose.features.enquiries },
    { icon: Sparkles, ...t.whyChoose.features.moments },
    { icon: Clock, ...t.whyChoose.features.hours },
  ];

  return (
    <section aria-labelledby="why-choose-heading" className="bg-surface py-20 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-[0.22em] text-gold-dark uppercase">
            {t.whyChoose.eyebrow}
          </p>
          <h2
            id="why-choose-heading"
            className="mt-3 font-serif text-3xl leading-[1.18] font-semibold text-burgundy sm:text-4xl lg:text-[2.75rem]"
          >
            {t.whyChoose.heading}
          </h2>
          <GoldDivider className="my-5" />
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={index}
                className="group relative flex flex-col rounded-[1.5rem] border border-gold/25 bg-cream-light p-7 transition-all duration-300 hover:-translate-y-1 hover:border-gold/55 hover:bg-surface hover:shadow-[var(--shadow-card-hover)]"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-burgundy text-gold-soft shadow-sm transition-transform duration-300 group-hover:scale-105">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span
                    className="font-serif text-xl font-medium text-gold/65"
                    aria-hidden="true"
                  >
                    0{index + 1}
                  </span>
                </div>

                <h3 className="mt-6 font-serif text-xl font-semibold text-burgundy">
                  {feature.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-cocoa-muted">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
