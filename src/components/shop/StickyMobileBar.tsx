import { MessageCircle, Phone } from 'lucide-react';
import { buildWhatsAppLink, SHOP_DETAILS } from '../../data/siteMenu';

export function StickyMobileBar() {
  const waHref = buildWhatsAppLink('Hello Mohan Rao Sweets, naaku sweets order cheyyali.');

  return (
    <div
      className="fixed right-0 bottom-0 left-0 z-50 border-t border-[#C99700]/35 bg-[#FFF6E9]/95 px-3 py-2.5 shadow-[0_-8px_24px_-12px_rgba(59,33,19,0.28)] backdrop-blur-md md:hidden"
      style={{ paddingBottom: 'calc(0.625rem + env(safe-area-inset-bottom, 0px))' }}
      role="region"
      aria-label="Quick order actions"
    >
      <div className="mx-auto flex max-w-md items-center gap-2.5">
        <a
          href={SHOP_DETAILS.callHref}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#7A1E1E] px-4 py-3 text-sm font-bold text-[#FFF6E9] shadow-sm transition-transform active:scale-95"
        >
          <Phone className="h-4 w-4 text-[#F3D98B]" aria-hidden="true" />
          <span>Call Now</span>
        </a>

        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="wa-soft-pulse inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#1F7A4D] px-4 py-3 text-sm font-bold text-white shadow-sm transition-transform active:scale-95"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          <span>WhatsApp Order</span>
        </a>
      </div>
    </div>
  );
}
