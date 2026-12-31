import { Clock, MapPin, MessageCircle, Sparkles } from 'lucide-react';
import { useScrollReveal } from '../../hooks/useScrollReveal';

const REASONS = [
  {
    icon: MapPin,
    title: 'Easy Location',
    desc: 'Beside Akshaya Hotel, Repalle',
  },
  {
    icon: Clock,
    title: 'Open All Days',
    desc: '8:00 AM to 10:30 PM',
  },
  {
    icon: MessageCircle,
    title: 'Quick Order',
    desc: 'Call or WhatsApp cheyyandi',
  },
  {
    icon: Sparkles,
    title: 'Fresh Taste',
    desc: 'Daily fresh items',
  },
];

export function WhyHereSection() {
  const { ref, visible } = useScrollReveal<HTMLElement>();

  return (
    <section ref={ref} className="bg-[#F7E8D0]/65 px-4 py-14 sm:px-6 sm:py-18">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {REASONS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                style={{ transitionDelay: `${idx * 60}ms` }}
                className={`reveal-up rounded-3xl border border-[#C99700]/30 bg-white p-6 shadow-xs transition-transform duration-300 hover:-translate-y-1 ${
                  visible ? 'is-visible' : ''
                }`}
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFF6E9] text-[#7A1E1E]">
                  <Icon className="h-5 w-5 text-[#C99700]" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-serif text-lg font-bold text-[#3B2113]">{item.title}</h3>
                <p className="mt-1 text-sm text-[#6E4B37]">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
