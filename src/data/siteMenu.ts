// ============================================================================
// CHANGE ITEMS AND PRICES HERE
// Note: Sample prices below are for design preview only. Replace with real
// shop prices and real photo paths whenever ready.
// ============================================================================

export type MenuCategory = 'Sweets' | 'Hot Items' | 'Namkeen';
export type WeightKey = '250g' | '500g' | '1kg';

export interface ShopMenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  description: string;
  image: string;
  /** Sample preview prices per weight in INR. */
  prices: Record<WeightKey, number>;
}

export const SHOP_DETAILS = {
  name: 'Mohan Rao Sweets',
  address: 'Beside Akshaya Hotel, Repalle, Andhra Pradesh, India',
  shortLocation: 'Beside Akshaya Hotel, Repalle',
  phoneDisplay: '+91 98661 46972',
  callHref: 'tel:+919866146972',
  whatsappNumber: '919866146972',
  whatsappDirectUrl: 'https://wa.me/919866146972',
  hoursSummary: 'Open all 7 days, 8:00 AM to 10:30 PM',
  hoursRange: '8:00 AM to 10:30 PM',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Mohan+Rao+Sweets+Beside+Akshaya+Hotel+Repalle',
};

// Clear image slots so real shop photos can be swapped in one place
export const IMAGE_SLOTS = {
  'hero-plate': '/images/slots/hero-plate.jpg',
  'bestseller-1': '/images/slots/kaju-katli.jpg',
  'bestseller-2': '/images/menu/sana-boondi-laddu.jpg',
  'bestseller-3': '/images/menu/mysore-pak.jpg',
  'bestseller-4': '/images/slots/jalebi.jpg',
  'making-photo': '/images/slots/making-photo.jpg',
  'shop-front-photo': '/images/slots/shop-front-photo.jpg',
};

// CHANGE ITEMS AND PRICES HERE (Bestsellers: 4 big cards)
export const BESTSELLER_ITEMS: ShopMenuItem[] = [
  {
    id: 'kaju-katli',
    name: 'Kaju Katli',
    category: 'Sweets',
    description: 'Smooth cashew diamond fudge with a rich melt-in-mouth finish.',
    image: IMAGE_SLOTS['bestseller-1'],
    prices: { '250g': 240, '500g': 480, '1kg': 960 },
  },
  {
    id: 'motichur-laddu',
    name: 'Motichur Laddu',
    category: 'Sweets',
    description: 'Soft golden boondi pearls shaped fresh with cardamom aroma.',
    image: IMAGE_SLOTS['bestseller-2'],
    prices: { '250g': 110, '500g': 220, '1kg': 440 },
  },
  {
    id: 'mysore-pak',
    name: 'Mysore Pak',
    category: 'Sweets',
    description: 'Classic warm-textured gram flour sweet made fresh daily.',
    image: IMAGE_SLOTS['bestseller-3'],
    prices: { '250g': 120, '500g': 240, '1kg': 480 },
  },
  {
    id: 'hot-jalebi',
    name: 'Hot Jalebi',
    category: 'Hot Items',
    description: 'Crisp golden spirals soaked lightly in warm sugar syrup.',
    image: IMAGE_SLOTS['bestseller-4'],
    prices: { '250g': 90, '500g': 180, '1kg': 360 },
  },
];

// CHANGE ITEMS AND PRICES HERE (Full Menu: Sweets, Hot Items, Namkeen)
export const FULL_MENU_ITEMS: ShopMenuItem[] = [
  // Sweets
  {
    id: 'menu-kaju-katli',
    name: 'Kaju Katli',
    category: 'Sweets',
    description: 'Smooth cashew fudge slices.',
    image: '/images/slots/kaju-katli.jpg',
    prices: { '250g': 240, '500g': 480, '1kg': 960 },
  },
  {
    id: 'menu-motichur-laddu',
    name: 'Motichur Laddu',
    category: 'Sweets',
    description: 'Fine golden boondi laddus.',
    image: '/images/menu/sana-boondi-laddu.jpg',
    prices: { '250g': 110, '500g': 220, '1kg': 440 },
  },
  {
    id: 'menu-mysore-pak',
    name: 'Mysore Pak',
    category: 'Sweets',
    description: 'Rich traditional besan sweet.',
    image: '/images/menu/mysore-pak.jpg',
    prices: { '250g': 120, '500g': 240, '1kg': 480 },
  },
  {
    id: 'menu-gulab-jamun',
    name: 'Gulab Jamun',
    category: 'Sweets',
    description: 'Soft khoya jamuns in syrup.',
    image: '/images/slots/gulab-jamun.jpg',
    prices: { '250g': 110, '500g': 220, '1kg': 440 },
  },
  {
    id: 'menu-milk-cake',
    name: 'Milk Cake',
    category: 'Sweets',
    description: 'Caramelized milk fudge slices.',
    image: '/images/slots/milk-cake.jpg',
    prices: { '250g': 130, '500g': 260, '1kg': 520 },
  },
  {
    id: 'menu-pootharekulu',
    name: 'Pootharekulu',
    category: 'Sweets',
    description: 'Crispy Andhra paper sweet.',
    image: '/images/menu/putharekulu.jpg',
    prices: { '250g': 150, '500g': 300, '1kg': 600 },
  },

  // Hot Items
  {
    id: 'menu-jalebi',
    name: 'Jalebi',
    category: 'Hot Items',
    description: 'Crisp syrup-soaked coils.',
    image: '/images/slots/jalebi.jpg',
    prices: { '250g': 90, '500g': 180, '1kg': 360 },
  },
  {
    id: 'menu-jangri',
    name: 'Jangri',
    category: 'Hot Items',
    description: 'Juicy urad dal sweet rings.',
    image: '/images/menu/jangri.jpg',
    prices: { '250g': 100, '500g': 200, '1kg': 400 },
  },
  {
    id: 'menu-bajji',
    name: 'Bajji',
    category: 'Hot Items',
    description: 'Hot evening crispy fritters.',
    image: '/images/slots/bajji.jpg',
    prices: { '250g': 80, '500g': 160, '1kg': 320 },
  },

  // Namkeen
  {
    id: 'menu-mixture',
    name: 'Mixture',
    category: 'Namkeen',
    description: 'Crunchy spiced sev & nuts.',
    image: '/images/menu/mixture.jpg',
    prices: { '250g': 90, '500g': 180, '1kg': 360 },
  },
  {
    id: 'menu-chekkalu',
    name: 'Chekkalu',
    category: 'Namkeen',
    description: 'Crisp Andhra rice crackers.',
    image: '/images/menu/chakalu.jpg',
    prices: { '250g': 90, '500g': 180, '1kg': 360 },
  },
  {
    id: 'menu-karapusa',
    name: 'Karapusa',
    category: 'Namkeen',
    description: 'Crispy fine gram flour sev.',
    image: '/images/menu/sana-pusa.jpg',
    prices: { '250g': 85, '500g': 170, '1kg': 340 },
  },
  {
    id: 'menu-spicy-boondi',
    name: 'Spicy Boondi',
    category: 'Namkeen',
    description: 'Crunchy salted & spiced boondi.',
    image: '/images/menu/plain-mixture.jpg',
    prices: { '250g': 85, '500g': 170, '1kg': 340 },
  },
];

// Editable Exploded View text & ingredients
export const EXPLODED_VIEW_CONFIG = {
  title: 'Sweet Lopala Em Undi',
  caption: 'Manchi ingredients unte ne taste baguntundi. Anduke fresh ga chesthamu.',
  centerImage: '/images/menu/sana-boondi-laddu.jpg',
  ingredients: [
    { name: 'Ghee', note: 'Rich golden aroma', position: 'top-left' as const },
    { name: 'Cashew', note: 'Crunchy whole nuts', position: 'top-right' as const },
    { name: 'Sugar', note: 'Balanced sweetness', position: 'bottom-left' as const },
    { name: 'Cardamom', note: 'Freshly crushed spice', position: 'bottom-right' as const },
  ],
};

export function buildWhatsAppLink(message: string): string {
  return `https://wa.me/${SHOP_DETAILS.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
