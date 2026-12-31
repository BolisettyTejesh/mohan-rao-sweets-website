import { MessageCircle } from 'lucide-react';
import { BESTSELLER_ITEMS, buildWhatsAppLink } from '../../data/siteMenu';
import { useScrollReveal } from '../../hooks/useScrollReveal';

export function BestsellersSection() {
  const { ref, visible } = useScrollReveal<HTMLElement>();

  return (
    <section
      ref={ref}
      className="bg-[#F7E8D0]/65 px-4 py-14 sm:px-6 sm:py-20"
    >
      <div className="mx-auto max-w-6xl">
        <div className={`reveal-up text-center ${visible ? 'is-visible' : ''}`}>
          <h2 className="font-serif text-3xl font-bold text-[#7A1E1E] sm:text-4xl">
            Baga Ammude Sweets
          </h2>
          <p className="mt-2 text-sm font-medium text-[#6E4B37] sm:text-base">
            Customer first chusedi ive.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {BESTSELLER_ITEMS.map((item, idx) => {
            const waHref = buildWhatsAppLink(
              `Hello Mohan Rao Sweets, naaku 500g ${item.name} kavali. Price entha?`
            );
            return (
              <article
                key={item.id}
                style={{ transitionDelay: `${idx * 70}ms` }}
                className={`reveal-up group flex flex-col overflow-hidden rounded-3xl bg-white shadow-[0_12px_30px_-14px_rgba(59,33,19,0.18)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_20px_38px_-14px_rgba(122,30,30,0.22)] ${
                  visible ? 'is-visible' : ''
                }`}
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#FFF6E9]">
                  <img
                    src={item.image}
                    alt={`${item.name} on a white plate at Mohan Rao Sweets`}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-serif text-xl font-bold text-[#3B2113]">{item.name}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#6E4B37]">
                    {item.description}
                  </p>
                  <p className="mt-3 text-sm font-bold text-[#7A1E1E]">
                    From ₹{item.prices['250g']}{' '}
                    <span className="text-xs font-normal text-[#6E4B37]">/ 250g</span>
                  </p>

                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center justify-center gap-2 rounded-full bg-[#7A1E1E] px-4 py-3 text-sm font-semibold text-[#FFF6E9] transition-transform hover:bg-[#5C1414] active:scale-95"
                  >
                    <MessageCircle className="h-4 w-4 text-[#F3D98B]" aria-hidden="true" />
                    <span>Order</span>
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
