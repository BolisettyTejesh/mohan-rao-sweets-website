import { ArrowUp, Phone, MessageCircle } from 'lucide-react';
import { BUSINESS } from '../config/business';
import { useLanguage } from '../i18n/LanguageContext';
import { GoldDivider } from './BrandEmblem';

export function ThankYou() {
  const { t } = useLanguage();
  const whatsappUrl = `https://wa.me/919866146972?text=${encodeURIComponent(
    `Hello ${BUSINESS.name}, I would like to enquire about your sweets and hot specials.`
  )}`;

  return (
    <section
      aria-labelledby="thank-you-heading"
      className="relative overflow-hidden border-t border-gold/30 bg-cream py-20 sm:py-24 lg:py-28"
    >
      {/* Subtle floating flower petals */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <span
          className="animate-petal-float absolute top-14 left-[8%] h-3 w-4 rounded-[70%_30%_65%_35%/60%_40%_60%_40%] bg-gold-soft/55"
        />
        <span
          className="animate-petal-float absolute top-28 right-[10%] h-2.5 w-3.5 rounded-[70%_30%_65%_35%/60%_40%_60%_40%] bg-[#D47B6A]/45"
          style={{ animationDelay: '1.8s' }}
        />
        <span
          className="animate-petal-float absolute bottom-16 left-[16%] h-2.5 w-3.5 rounded-[70%_30%_65%_35%/60%_40%_60%_40%] bg-[#E59B49]/45"
          style={{ animationDelay: '0.9s' }}
        />
        <span
          className="animate-petal-float absolute right-[18%] bottom-20 h-3 w-4 rounded-[70%_30%_65%_35%/60%_40%_60%_40%] bg-gold/40"
          style={{ animationDelay: '2.6s' }}
        />
      </div>

      <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6">
        {/* Small Namaste Illustration */}
        <div className="relative mx-auto flex h-24 w-24 items-center justify-center sm:h-28 sm:w-28">
          <div
            className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(196,154,82,0.35)_0%,transparent_72%)]"
            aria-hidden="true"
          />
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
          className="mt-7 text-2xl leading-[1.35] font-semibold text-burgundy sm:text-3xl lg:text-[2.2rem]"
          style={{ fontFamily: 'var(--font-telugu)' }}
          lang="te"
        >
          మా మిఠాయిలను సందర్శించినందుకు ధన్యవాదాలు!
        </h2>

        <p
          className="mt-2 font-serif text-lg font-medium text-gold-dark sm:text-xl"
          style={{ fontFamily: 'var(--font-serif)' }}
          lang="en"
        >
          Thank you for visiting Mohan Rao Sweets!
        </p>

        <GoldDivider className="my-6" />

        <p
          className="text-lg font-semibold text-cocoa sm:text-xl"
          style={{ fontFamily: 'var(--font-telugu)' }}
          lang="te"
        >
          మీ ఆనందమే మా సంతోషం.
        </p>
        <p className="mt-1 text-sm text-cocoa-muted sm:text-base" lang="en">
          Your happiness is our joy.
        </p>

        <div className="mt-9 flex flex-col items-center justify-center gap-3.5 sm:flex-row sm:flex-wrap">
          <a
            href="#our-sweets"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-burgundy/25 bg-surface px-7 py-3.5 text-sm font-medium text-burgundy shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-gold hover:bg-cream-light sm:w-auto"
          >
            <ArrowUp className="h-4 w-4 shrink-0 text-gold-dark" aria-hidden="true" />
            <span>{t.thankYou.exploreAgain}</span>
          </a>

          <a
            href={BUSINESS.primaryPhone.telHref}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-burgundy px-7 py-3.5 text-sm font-medium text-surface shadow-[0_14px_30px_-14px_rgba(100,30,40,0.6)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-burgundy-dark sm:w-auto"
          >
            <Phone className="h-4 w-4 shrink-0 text-gold-soft" aria-hidden="true" />
            <span>{t.thankYou.enquireNow}</span>
          </a>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-gold/45 bg-surface/85 px-6 py-3.5 text-sm font-medium text-cocoa transition-all duration-200 hover:-translate-y-0.5 hover:border-burgundy/40 hover:text-burgundy sm:w-auto"
          >
            <MessageCircle className="h-4 w-4 shrink-0 text-burgundy" aria-hidden="true" />
            <span>{t.thankYou.whatsappCta}</span>
          </a>
        </div>
      </div>
    </section>
  );
}
