interface BrandEmblemProps {
  className?: string;
}

/**
 * Minimal decorative emblem inspired by the diamond silhouette of traditional
 * Indian sweets and soft festive petals.
 */
export function BrandEmblem({ className = 'h-7 w-7' }: BrandEmblemProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M20 3L35 20L20 37L5 20L20 3Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M20 10L28 20L20 30L12 20L20 10Z"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeOpacity="0.8"
        strokeLinejoin="round"
      />
      <path
        d="M20 3V10M20 30V37M5 20H12M28 20H35"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.65"
        strokeLinecap="round"
      />
      <circle cx="20" cy="20" r="2.2" fill="currentColor" />
    </svg>
  );
}

/**
 * Subtle horizontal ornament divider used between editorial headings and copy.
 */
export function GoldDivider({
  align = 'center',
  tone = 'gold',
  className = '',
}: {
  align?: 'left' | 'center';
  tone?: 'gold' | 'light';
  className?: string;
}) {
  const lineColor = tone === 'light' ? 'bg-gold-soft/50' : 'bg-gold/50';
  const diamondColor = tone === 'light' ? 'border-gold-soft bg-gold-soft/30' : 'border-gold bg-gold/25';

  if (align === 'left') {
    return (
      <div className={`flex items-center gap-3 ${className}`} aria-hidden="true">
        <span className={`h-2 w-2 rotate-45 border ${diamondColor}`} />
        <span className={`h-px w-16 ${lineColor}`} />
      </div>
    );
  }

  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <span className={`h-px w-12 ${lineColor}`} />
      <span className={`h-2 w-2 rotate-45 border ${diamondColor}`} />
      <span className={`h-px w-12 ${lineColor}`} />
    </div>
  );
}
