import { useMemo, useState } from 'react';
import { MessageCircle, Search } from 'lucide-react';
import {
  buildWhatsAppLink,
  FULL_MENU_ITEMS,
  type MenuCategory,
  type ShopMenuItem,
  type WeightKey,
} from '../../data/siteMenu';
import { useScrollReveal } from '../../hooks/useScrollReveal';

const CATEGORIES: MenuCategory[] = ['Sweets', 'Hot Items', 'Namkeen'];
const WEIGHTS: WeightKey[] = ['250g', '500g', '1kg'];

function MenuItemCard({ item, index }: { item: ShopMenuItem; index: number }) {
  const [weight, setWeight] = useState<WeightKey>('500g');
  const price = item.prices[weight];
  const waHref = buildWhatsAppLink(
    `Hello Mohan Rao Sweets, naaku ${weight} ${item.name} kavali. Price entha?`
  );

  return (
    <article
      style={{ animationDelay: `${index * 45}ms` }}
      className="tab-card-anim group flex flex-col overflow-hidden rounded-3xl bg-white shadow-[0_12px_30px_-14px_rgba(59,33,19,0.16)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_20px_38px_-14px_rgba(122,30,30,0.2)]"
    >
      <div className="aspect-[4/3] w-full overflow-hidden bg-[#FFF6E9]">
        <img
          src={item.image}
          alt={`${item.name} (${item.category}) at Mohan Rao Sweets`}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-serif text-xl font-bold text-[#3B2113]">{item.name}</h3>
          <span className="shrink-0 rounded-full bg-[#FFF6E9] px-3 py-1 text-sm font-bold text-[#7A1E1E]">
            ₹{price}
          </span>
        </div>

        <p className="mt-1 text-xs leading-relaxed text-[#6E4B37]">{item.description}</p>

        {/* Weight Selector */}
        <div className="mt-4 flex gap-2">
          {WEIGHTS.map((w) => {
            const active = weight === w;
            return (
              <button
                key={w}
                type="button"
                onClick={() => setWeight(w)}
                className={`flex-1 cursor-pointer rounded-full border py-2 text-xs font-bold transition-all active:scale-95 ${
                  active
                    ? 'border-[#7A1E1E] bg-[#7A1E1E] text-[#FFF6E9]'
                    : 'border-[#C99700]/45 bg-[#FFF6E9] text-[#3B2113] hover:border-[#7A1E1E]'
                }`}
              >
                {w}
              </button>
            );
          })}
        </div>

        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center justify-center gap-2 rounded-full bg-[#1F7A4D] px-4 py-3 text-sm font-bold text-white shadow-xs transition-transform hover:bg-[#19633E] active:scale-95"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          <span>Order on WhatsApp</span>
        </a>
      </div>
    </article>
  );
}

export function FullMenuSection() {
  const { ref, visible } = useScrollReveal<HTMLElement>();
  const [activeTab, setActiveTab] = useState<MenuCategory>('Sweets');
  const [search, setSearch] = useState('');

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (q) {
      return FULL_MENU_ITEMS.filter(
        (item) =>
          item.name.toLowerCase().includes(q) || item.description.toLowerCase().includes(q)
      );
    }
    return FULL_MENU_ITEMS.filter((item) => item.category === activeTab);
  }, [activeTab, search]);

  return (
    <section id="menu" ref={ref} className="bg-[#FFF6E9] px-4 py-14 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <div className={`reveal-up text-center ${visible ? 'is-visible' : ''}`}>
          <h2 className="font-serif text-3xl font-bold text-[#7A1E1E] sm:text-4xl">
            Menu and Prices
          </h2>
          <p className="mt-2 text-xs font-medium text-[#6E4B37] sm:text-sm">
            Select weight and order directly on WhatsApp in one tap.
          </p>
        </div>

        {/* Search Box */}
        <div className="mx-auto mt-7 max-w-md">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#C99700]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search sweet name (e.g. Kaju Katli, Jalebi)..."
              aria-label="Search sweet name"
              className="w-full rounded-full border border-[#C99700]/50 bg-white py-3.5 pr-4 pl-11 text-sm text-[#3B2113] shadow-xs placeholder:text-[#6E4B37]/70 focus:border-[#7A1E1E] focus:outline-none"
            />
          </div>
        </div>

        {/* Category Tabs */}
        {!search.trim() && (
          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            {CATEGORIES.map((cat) => {
              const active = activeTab === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveTab(cat)}
                  className={`cursor-pointer rounded-full px-6 py-3 text-sm font-bold transition-all active:scale-95 ${
                    active
                      ? 'bg-[#7A1E1E] text-[#FFF6E9] shadow-sm'
                      : 'border border-[#C99700]/45 bg-white text-[#3B2113] hover:border-[#7A1E1E]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        )}

        {/* Menu Grid */}
        {filteredItems.length === 0 ? (
          <p className="mt-10 text-center text-sm text-[#6E4B37]">
            No matching items found. Call or WhatsApp us to ask!
          </p>
        ) : (
          <div
            key={search.trim() ? `search-${search}` : activeTab}
            className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {filteredItems.map((item, idx) => (
              <MenuItemCard key={item.id} item={item} index={idx} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
