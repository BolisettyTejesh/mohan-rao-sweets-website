import { SHOP_DETAILS } from '../../data/siteMenu';

export function SiteFooter() {
  return (
    <footer className="border-t border-[#C99700]/30 bg-[#7A1E1E] px-4 py-10 text-[#FFF6E9] sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 sm:flex-row sm:items-center">
        <div>
          <p className="font-serif text-xl font-bold text-[#FFF6E9]">{SHOP_DETAILS.name}</p>
          <p className="mt-1 text-xs text-[#F7E8D0]">{SHOP_DETAILS.address}</p>
          <p className="mt-1 text-xs text-[#F7E8D0]">
            Phone:{' '}
            <a href={SHOP_DETAILS.callHref} className="font-semibold underline underline-offset-2">
              {SHOP_DETAILS.phoneDisplay}
            </a>{' '}
            &middot; {SHOP_DETAILS.hoursSummary}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-sm font-semibold">
          <a href="#menu" className="text-[#F3D98B] hover:underline">
            Menu
          </a>
          <a href="#visit-us" className="text-[#F3D98B] hover:underline">
            Visit Us
          </a>
        </div>
      </div>

      <div className="mx-auto mt-6 max-w-6xl border-t border-[#F7E8D0]/20 pt-4 text-xs text-[#F7E8D0]/80">
        Mohan Rao Sweets, Repalle
      </div>
    </footer>
  );
}
