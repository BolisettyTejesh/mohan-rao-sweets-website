import { MapPin, Phone } from 'lucide-react';
import { BUSINESS, MEDIA } from '../config/business';
import { useReveal } from '../hooks/useReveal';
import { useLanguage } from '../i18n/LanguageContext';

export function About() {
  const { t } = useLanguage();
  const { ref, visible } = useReveal<HTMLElement>(0.08);

  return (
    <section
      ref={ref}
      id="about"
      className="relative bg-surface py-20 sm:py-24 lg:py-28"
    >
      <div
        className={`reveal-item mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-10 ${
          visible ? 'is-visible' : ''
        }`}
      >
        {/* Left: Editorial-style photograph with nested corner radius (16px outer, 8px inner) */}
        <div className="lg:col-span-5">
          <div className="mx-auto max-w-md rounded-2xl border border-gold/30 bg-cream p-2 shadow-[var(--shadow-editorial)] lg:max-w-none">
            <div className={`curtain-reveal overflow-hidden rounded-lg bg-cream-deep ${visible ? 'is-visible' : ''}`}>
              <img
                src={MEDIA.about.src}
                alt={t.about.imageAlt}
                width={800}
                height={1000}
                loading="lazy"
                className="aspect-[4/5] w-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.02]"
              />
            </div>
          </div>
        </div>

        {/* Right: Heading & Description */}
        <div className="lg:col-span-7 lg:pl-4">
          <p className="caption-3 tracking-[0.18em] text-gold-dark uppercase">
            {t.about.eyebrowPrefix}{' '}
            <span lang="en">{BUSINESS.name}</span>
          </p>

          <h2 className="heading-2 mt-4 text-burgundy">
            {t.about.heading}
          </h2>

          <p className="body-3 mt-6 max-w-xl leading-relaxed text-cocoa-muted sm:text-lg">
            {t.about.description}
          </p>

          <div className="mt-10 grid max-w-xl grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-gold/25 bg-cream-light p-5">
              <MapPin className="h-5 w-5 text-burgundy" aria-hidden="true" />
              <h3 className="heading-6 mt-3 text-cocoa">
                {t.about.locationCardTitle}
              </h3>
              <p className="body-6 mt-1.5 text-cocoa-muted">
                {t.about.locationCardBody}
              </p>
            </div>

            <div className="rounded-2xl border border-gold/25 bg-cream-light p-5">
              <Phone className="h-5 w-5 text-burgundy" aria-hidden="true" />
              <h3 className="heading-6 mt-3 text-cocoa">
                {t.about.enquiryCardTitle}
              </h3>
              <p className="body-6 mt-1.5 text-cocoa-muted">
                {t.about.enquiryCardBody}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
