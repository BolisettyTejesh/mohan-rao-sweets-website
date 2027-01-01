import { BUSINESS } from '../config/business';
import { useLanguage } from '../i18n/LanguageContext';

export function HeritageTicker() {
  const { language } = useLanguage();

  const items =
    language === 'te'
      ? [
          'మోహన్ రావు స్వీట్స్',
          'మిఠాయి కొట్టు',
          'ప్రతి మిఠాయిలో ఆనందం',
          'అక్షయ హోటల్ పక్కన, రేపల్లె',
          'ప్రతిరోజూ ఉదయం 8:00 నుండి రాత్రి 10:30 వరకు',
          'సంప్రదాయ మిఠాయిలు · హాట్ స్పెషల్స్',
        ]
      : [
          BUSINESS.name,
          'మిఠాయి కొట్టు',
          'Repalle, Andhra Pradesh',
          BUSINESS.locationShort,
          'Open Every Day 8:00 AM to 10:30 PM',
          'Traditional Sweets & Hot Specials',
        ];

  const renderSet = (prefix: string) =>
    items.map((text, idx) => (
      <span key={`${prefix}-${idx}`} className="inline-flex items-center gap-6 px-4">
        <span className="caption-3 tracking-[0.18em] text-gold-soft uppercase">{text}</span>
        <span className="h-1.5 w-1.5 rotate-45 bg-gold" aria-hidden="true" />
      </span>
    ));

  return (
    <div
      aria-hidden="true"
      className="group relative overflow-hidden border-y border-gold/30 bg-burgundy-dark py-3.5 text-cream"
    >
      <div className="animate-heritage-marquee flex w-max whitespace-nowrap group-hover:[animation-play-state:paused]">
        <div className="flex items-center">{renderSet('a')}</div>
        <div className="flex items-center">{renderSet('b')}</div>
      </div>
    </div>
  );
}
