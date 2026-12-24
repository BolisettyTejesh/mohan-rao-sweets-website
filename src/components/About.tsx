import { MapPin, Phone } from 'lucide-react';
import { BUSINESS, MEDIA } from '../config/business';
import { useLanguage } from '../i18n/LanguageContext';
import { GoldDivider } from './BrandEmblem';

export function About() {
  const { t } = useLanguage();

  return (
    <section id="about" className="relative bg-surface py-20 sm:py-24 lg:py-28">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-10">
        {/* Left: Editorial-style photograph */}
        <div className="lg:col-span-5">
          <div className="relative mx-auto max-w-md lg:max-w-none">
            <div
              className="pointer-events-none absolute -bottom-3 -left-3 h-28 w-28 rounded-bl-[1.75rem] border-b border-l border-gold/55 sm:-bottom-4 sm:-left-4"
              aria-hidden="true"
            />
            <div className="relative overflow-hidden rounded-[1.75rem] bg-cream shadow-[var(--shadow-editorial)]">
              <img
                src={MEDIA.about.src}
                alt={t.about.imageAlt}
                width={800}
                height={1000}
                loading="lazy"
                className="aspect-[4/5] w-full object-cover object-center transition-transform duration-700 hover:scale-[1.02]"
              />
            </div>
          </div>
        </div>

        {/* Right: Heading & Description */}
        <div className="lg:col-span-7 lg:pl-4">
          <p className="text-xs font-semibold tracking-[0.22em] text-gold-dark uppercase">
            {t.about.eyebrowPrefix}{' '}
            <span lang="en">{BUSINESS.name}</span>
          </p>

          <h2 className="mt-4 font-serif text-3xl leading-[1.18] font-semibold text-burgundy sm:text-4xl lg:text-[2.75rem]">
            {t.about.heading}
          </h2>

          <GoldDivider align="left" className="my-6" />

          <p className="max-w-xl text-base leading-[1.8] text-cocoa-muted sm:text-[1.0625rem]">
            {t.about.description}
          </p>

          <div className="mt-9 grid max-w-xl grid-cols-1 gap-4 border-t border-gold/25 pt-7 sm:grid-cols-2">
            <div className="rounded-2xl border border-gold/20 bg-cream-light p-5">
              <MapPin className="h-5 w-5 text-burgundy" aria-hidden="true" />
              <h3 className="mt-3 font-serif text-lg font-medium text-cocoa">
                {t.about.locationCardTitle}
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-cocoa-muted">
                {t.about.locationCardBody}
              </p>
            </div>

            <div className="rounded-2xl border border-gold/20 bg-cream-light p-5">
              <Phone className="h-5 w-5 text-burgundy" aria-hidden="true" />
              <h3 className="mt-3 font-serif text-lg font-medium text-cocoa">
                {t.about.enquiryCardTitle}
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-cocoa-muted">
                {t.about.enquiryCardBody}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
