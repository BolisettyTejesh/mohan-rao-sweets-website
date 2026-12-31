import { useEffect, useState } from 'react';
import { MessageCircle, Phone } from 'lucide-react';
import { buildWhatsAppLink, SHOP_DETAILS } from '../../data/siteMenu';

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const waHref = buildWhatsAppLink('Hello Mohan Rao Sweets, naaku sweets order cheyyali.');

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'border-b border-[#C99700]/25 bg-[#FFF6E9] shadow-[0_8px_24px_-12px_rgba(59,33,19,0.2)]'
          : 'bg-[#FFF6E9]/85 backdrop-blur-sm'
      }`}
    >
      <div className="mx-auto flex h-18 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        {/* Left: Shop Name */}
        <a
          href="#top"
          className="font-serif text-lg font-bold tracking-tight text-[#7A1E1E] sm:text-xl"
        >
          {SHOP_DETAILS.name}
        </a>

        {/* Right: Desktop Navigation + Mobile Actions */}
        <div className="flex items-center gap-2 sm:gap-5">
          <nav aria-label="Primary navigation" className="hidden items-center gap-5 md:flex">
            <a
              href="#menu"
              className="text-sm font-semibold text-[#3B2113] transition-colors hover:text-[#7A1E1E]"
            >
              Menu
            </a>
            <a
              href="#visit-us"
              className="text-sm font-semibold text-[#3B2113] transition-colors hover:text-[#7A1E1E]"
            >
              Visit Us
            </a>
          </nav>

          {/* Call Button (Icon on mobile, full on desktop) */}
          <a
            href={SHOP_DETAILS.callHref}
            aria-label="Call Mohan Rao Sweets"
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-[#7A1E1E]/30 bg-white px-3 text-xs font-semibold text-[#7A1E1E] shadow-xs transition-transform active:scale-95 sm:px-4 sm:text-sm"
          >
            <Phone className="h-4 w-4 text-[#C99700]" aria-hidden="true" />
            <span className="hidden md:inline">Call</span>
          </a>

          {/* WhatsApp Button */}
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#1F7A4D] px-3.5 text-xs font-semibold text-white shadow-xs transition-transform hover:bg-[#19633E] active:scale-95 sm:px-4 sm:text-sm"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>WhatsApp</span>
          </a>
        </div>
      </div>
    </header>
  );
}
