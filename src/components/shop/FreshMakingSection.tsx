import { MessageCircle } from 'lucide-react';
import { buildWhatsAppLink, IMAGE_SLOTS } from '../../data/siteMenu';
import { useScrollReveal } from '../../hooks/useScrollReveal';

const POINTS = [
  { num: '01', text: 'Morning fresh sweets ready' },
  { num: '02', text: 'Evening hot items kosam call cheyyandi' },
  { num: '03', text: 'Festival and function bulk order kosam WhatsApp cheyyandi' },
];

export function FreshMakingSection() {
  const { ref, visible } = useScrollReveal<HTMLElement>();
  const bulkHref = buildWhatsAppLink(
    'Hello, naaku function kosam bulk sweets order cheyyali. Details cheppandi.'
  );

  return (
    <section ref={ref} className="bg-[#FFF6E9] px-4 py-14 sm:px-6 sm:py-20">
      <div className="mx-auto grid max-w-6xl items-center gap-8 md:grid-cols-2 md:gap-12">
        {/* Left: Making Photo Slot (making-photo) */}
        <div
          className={`reveal-up overflow-hidden rounded-3xl border border-[#C99700]/30 bg-white shadow-[0_18px_40px_-18px_rgba(59,33,19,0.24)] ${
            visible ? 'is-visible' : ''
          }`}
        >
          <img
            src={IMAGE_SLOTS['making-photo']}
            alt="Fresh hot jalebi making at Mohan Rao Sweets kitchen"
            loading="lazy"
            decoding="async"
            className="aspect-[4/3] w-full object-cover"
          />
        </div>

        {/* Right: Heading + 3 Numbered Points + Bulk Order Button */}
        <div className={`reveal-up ${visible ? 'is-visible' : ''}`}>
          <h2 className="font-serif text-3xl font-bold text-[#7A1E1E] sm:text-4xl">
            Daily Fresh Ga Chesthamu
          </h2>

          <ol className="mt-6 space-y-4">
            {POINTS.map((pt) => (
              <li
                key={pt.num}
                className="flex items-start gap-4 rounded-2xl border border-[#C99700]/30 bg-white p-4 shadow-xs"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#7A1E1E] font-serif text-sm font-bold text-[#F3D98B]">
                  {pt.num}
                </span>
                <p className="pt-1 text-sm font-semibold text-[#3B2113] sm:text-base">
                  {pt.text}
                </p>
              </li>
            ))}
          </ol>

          <a
            href={bulkHref}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1F7A4D] px-6 py-4 text-base font-bold text-white shadow-md transition-transform hover:bg-[#19633E] active:scale-95 sm:w-auto"
          >
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
            <span>Bulk Order Adagandi</span>
          </a>
        </div>
      </div>
    </section>
  );
}
