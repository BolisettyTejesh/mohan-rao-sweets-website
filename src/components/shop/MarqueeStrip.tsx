const MARQUEE_TEXT =
  'Fresh Daily  |  Sweets  |  Hot Items  |  Namkeen  |  Beside Akshaya Hotel, Repalle  |  Open till 10:30 PM';

export function MarqueeStrip() {
  return (
    <div
      className="overflow-hidden border-y border-[#C99700]/40 bg-[#7A1E1E] py-3 text-[#FFF6E9]"
      aria-label="Shop highlights"
    >
      <div className="marquee-track text-xs font-semibold tracking-wider uppercase sm:text-sm">
        <span className="px-6">{MARQUEE_TEXT}</span>
        <span className="px-6" aria-hidden="true">
          {MARQUEE_TEXT}
        </span>
        <span className="px-6" aria-hidden="true">
          {MARQUEE_TEXT}
        </span>
        <span className="px-6" aria-hidden="true">
          {MARQUEE_TEXT}
        </span>
      </div>
    </div>
  );
}
