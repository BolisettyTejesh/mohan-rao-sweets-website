import { Clock, MapPin, MessageCircle, Navigation, Phone } from 'lucide-react';
import { buildWhatsAppLink, IMAGE_SLOTS, SHOP_DETAILS } from '../../data/siteMenu';
import { useScrollReveal } from '../../hooks/useScrollReveal';

const WEEK_HOURS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

export function VisitUsSection() {
  const { ref, visible } = useScrollReveal<HTMLElement>();
  const waHref = buildWhatsAppLink('Hello Mohan Rao Sweets, naaku sweets order cheyyali.');

  return (
    <section id="visit-us" ref={ref} className="bg-[#FFF6E9] px-4 py-14 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <div className={`reveal-up text-center ${visible ? 'is-visible' : ''}`}>
          <h2 className="font-serif text-3xl font-bold text-[#7A1E1E] sm:text-4xl">
            Shop Ki Randi
          </h2>
        </div>

        <div className="mt-10 grid items-stretch gap-8 md:grid-cols-2">
          {/* Location & Shop Front Photo Card (slot: shop-front-photo) */}
          <div
            className={`reveal-up flex flex-col overflow-hidden rounded-3xl border border-[#C99700]/30 bg-white shadow-[0_14px_34px_-16px_rgba(59,33,19,0.2)] ${
              visible ? 'is-visible' : ''
            }`}
          >
            <div className="aspect-[16/10] w-full overflow-hidden bg-[#F7E8D0]">
              <img
                src={IMAGE_SLOTS['shop-front-photo']}
                alt="Mohan Rao Sweets shop counter in Repalle"
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </div>

            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <p className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-[#C99700] uppercase">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                  <span>Location</span>
                </p>
                <p className="mt-2 font-serif text-xl font-bold text-[#3B2113]">
                  {SHOP_DETAILS.name}
                </p>
                <p className="mt-1 text-sm text-[#6E4B37]">{SHOP_DETAILS.address}</p>
              </div>

              <a
                href={SHOP_DETAILS.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#7A1E1E] bg-[#FFF6E9] px-5 py-3 text-sm font-bold text-[#7A1E1E] transition-transform hover:bg-[#F7E8D0] active:scale-95"
              >
                <Navigation className="h-4 w-4" aria-hidden="true" />
                <span>Get Directions</span>
              </a>
            </div>
          </div>

          {/* Contact & Hours Card */}
          <div
            className={`reveal-up flex flex-col justify-between rounded-3xl border border-[#C99700]/30 bg-white p-6 shadow-[0_14px_34px_-16px_rgba(59,33,19,0.2)] sm:p-8 ${
              visible ? 'is-visible' : ''
            }`}
          >
            <div>
              <div className="flex items-center gap-2 text-sm font-bold text-[#7A1E1E]">
                <Phone className="h-4 w-4 text-[#C99700]" aria-hidden="true" />
                <span>Phone</span>
              </div>
              <a
                href={SHOP_DETAILS.callHref}
                className="mt-1 block font-serif text-2xl font-bold text-[#3B2113] hover:text-[#7A1E1E]"
              >
                {SHOP_DETAILS.phoneDisplay}
              </a>

              <div className="mt-6 flex items-center gap-2 text-sm font-bold text-[#7A1E1E]">
                <Clock className="h-4 w-4 text-[#C99700]" aria-hidden="true" />
                <span>Shop Hours</span>
              </div>
              <ul className="mt-2.5 space-y-1.5 text-sm">
                {WEEK_HOURS.map((day) => (
                  <li
                    key={day}
                    className="flex justify-between border-b border-[#F7E8D0] pb-1 text-[#3B2113]"
                  >
                    <span className="font-medium">{day}</span>
                    <span className="text-[#6E4B37]">{SHOP_DETAILS.hoursRange}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <a
                href={SHOP_DETAILS.callHref}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#7A1E1E] px-5 py-3.5 text-sm font-bold text-[#FFF6E9] transition-transform hover:bg-[#5C1414] active:scale-95"
              >
                <Phone className="h-4 w-4 text-[#F3D98B]" aria-hidden="true" />
                <span>Call Now</span>
              </a>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#1F7A4D] px-5 py-3.5 text-sm font-bold text-white transition-transform hover:bg-[#19633E] active:scale-95"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
