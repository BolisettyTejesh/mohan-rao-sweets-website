import { ArrowUp, MessageCircle, Phone } from 'lucide-react';
import { BUSINESS } from '../config/business';
import { useReveal } from '../hooks/useReveal';
import { useLanguage } from '../i18n/LanguageContext';

export function ThankYou() {
  const { t } = useLanguage();
  const { ref, visible } = useReveal<HTMLElement>(0.08);
  const whatsappUrl = `https://wa.me/919866146972?text=${encodeURIComponent(
    `Hello ${BUSINESS.name}, I would like to enquire about your sweets and hot specials.`
  )}`;

  return (
    <section
      ref={ref}
      aria-labelledby="thank-you-heading"
      className="relative overflow-hidden border-t border-gold/30 bg-cream py-20 sm:py-24 lg:py-28"
    >
      {/* Subtle floating flower petals */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <span className="animate-petal-float absolute top-14 left-[8%] h-3 w-4 rounded-full bg-gold-soft/55" />
        <span
          className="animate-petal-float absolute top-28 right-[10%] h-2.5 w-3.5 rounded-full bg-[#D47B6A]/45"
          style={{ animationDelay: '1.8s' }}
        />
        <span
          className="animate-petal-float absolute bottom-16 left-[16%] h-2.5 w-3.5 rounded-full bg-[#E59B49]/45"
          style={{ animationDelay: '0.9s' }}
        />
        <span
          className="animate-petal-float absolute right-[18%] bottom-20 h-3 w-4 rounded-full bg-gold/40"
          style={{ animationDelay: '2.6s' }}
        />
      </div>

      <div
        className={`reveal-item relative mx-auto max-w-3xl px-4 text-center sm:px-6 ${
          visible ? 'is-visible' : ''
        }`}
      >
        {/* Small Namaste Illustration */}
        <div className="relative mx-auto flex h-24 w-24 items-center justify-center sm:h-28 sm:w-28">
          <div className="relative h-20 w-20 overflow-hidden rounded-full border border-gold/45 bg-cream shadow-[0_14px_34px_-16px_rgba(100,30,40,0.28)] sm:h-24 sm:w-24">
            <img
              src="/images/namaste-hands.jpg"
              alt={t.welcome.namasteAlt}
              loading="lazy"
              className="h-full w-full object-cover object-center mix-blend-multiply"
            />
          </div>
        </div>

        <h2
          id="thank-you-heading"
          className="heading-3 mt-7 leading-[1.35] text-burgundy"
          style={{ fontFamily: 'var(--font-telugu)' }}
          lang="te"
        >
          మా మిఠాయిలను సందర్శించినందుకు ధన్యవాదాలు!
        </h2>

        <p className="title-1 mt-2 text-gold-dark" lang="en">
          Thank you for visiting Mohan Rao Sweets!
        </p>

        <p
          className="title-2 mt-6 font-semibold text-cocoa"
          style={{ fontFamily: 'var(--font-telugu)' }}
          lang="te"
        >
          మీ ఆనందమే మా సంతోషం.
        </p>
        <p className="body-6 mt-1 text-cocoa-muted" lang="en">
          Your happiness is our joy.
        </p>

        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row sm:flex-wrap">
          <a
            href="#our-sweets"
            className="button-sm inline-flex w-full items-center justify-center gap-2 rounded-full border border-burgundy/25 bg-surface px-6 py-3 text-burgundy transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-gold hover:bg-cream-light active:scale-[0.98] sm:w-auto"
          >
            <ArrowUp className="h-4 w-4 shrink-0 text-gold-dark" aria-hidden="true" />
            <span>{t.thankYou.exploreAgain}</span>
          </a>

          <a
            href={BUSINESS.primaryPhone.telHref}
            className="button-sm inline-flex w-full items-center justify-center gap-2 rounded-full bg-burgundy px-6 py-3 text-surface transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-burgundy-dark active:scale-[0.98] sm:w-auto"
          >
            <Phone className="h-4 w-4 shrink-0 text-gold-soft" aria-hidden="true" />
            <span>{t.thankYou.enquireNow}</span>
          </a>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="button-sm inline-flex w-full items-center justify-center gap-2 rounded-full border border-gold/45 bg-cream-light px-6 py-3 text-cocoa transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-burgundy/35 hover:bg-surface active:scale-[0.98] sm:w-auto"
          >
            <MessageCircle className="h-4 w-4 shrink-0 text-burgundy" aria-hidden="true" />
            <span>WhatsApp</span>
          </a>
        </div>
      </div>
    </section>
  );
}
