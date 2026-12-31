/**
 * Central editable configuration for Mohan Rao Sweets.
 *
 * All placeholder images, provisional sweet categories, prices, and the
 * Google Maps embed URL can be updated in this single file once confirmed
 * by the business owner.
 */

export interface SweetCategory {
  id: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  /** Optional price label — kept undefined (hidden) until verified by the shop owner. */
  price?: string;
  /** Marks whether this card is a provisional placeholder pending final menu confirmation. */
  isPlaceholder: boolean;
}

export const BUSINESS = {
  name: 'Mohan Rao Sweets',
  category: 'Sweet Shop',
  locationShort: 'Beside Akshaya Hotel, Repalle',
  addressLine1: 'Beside Akshaya Hotel',
  addressLine2: 'Repalle, Andhra Pradesh, India',
  fullAddress: 'Beside Akshaya Hotel, Repalle, Andhra Pradesh, India',
  hoursLabel: 'Every day',
  hoursTime: '8:00 AM – 10:30 PM',
  hoursFull: 'Every day: 8:00 AM – 10:30 PM',
  primaryPhone: {
    display: '+91 98661 46972',
    raw: '+919866146972',
    telHref: 'tel:+919866146972',
    smsHref: 'sms:+919866146972',
  },
  secondaryPhone: {
    display: '+91 96665 50102',
    raw: '+919666550102',
    telHref: 'tel:+919666550102',
  },
  /**
   * Directions search link using the confirmed landmark address.
   * Replace with the exact verified Google Maps share URL once confirmed.
   */
  directionsUrl:
    'https://www.google.com/maps/search/?api=1&query=Beside+Akshaya+Hotel,+Repalle,+Andhra+Pradesh,+India',
  /**
   * Google Maps iframe embed URL.
   * Intentionally left empty until the exact shop pin is verified so we never
   * display an incorrect location. Paste the verified embed `src` URL here to
   * activate the interactive map automatically.
   */
  mapEmbedUrl: '',
  copyrightYear: 2026,
} as const;

export const MEDIA = {
  hero: {
    src: '/images/hero-mithai-dark.jpg',
    alt: 'Low-key studio photograph of assorted traditional Indian sweets arranged on a brass-rimmed platter under warm golden spotlight',
  },
  about: {
    src: '/images/about-editorial.jpg',
    alt: 'Illustrative still-life of Indian sweets presented in brass and ceramic bowls on a warm cream stone surface',
  },
  occasions: {
    src: '/images/occasions-celebration.jpg',
    alt: 'Illustrative festive spread of Indian sweets on brass trays with soft clay diyas and marigold petals',
  },
} as const;

/**
 * Provisional sweet categories (NOT confirmed inventory).
 * Replace image paths, titles, descriptions, and optionally add `price` once
 * the owner shares the actual menu.
 */
export const SWEET_CATEGORIES: SweetCategory[] = [
  {
    id: 'traditional',
    title: 'Traditional Indian Sweets',
    description:
      'Classic neighbourhood favourites to enquire about when visiting or calling the shop. Final varieties can be updated here.',
    image: '/images/cat-traditional.jpg',
    imageAlt: 'Illustrative photograph of golden laddus and traditional Indian sweets on a cream ceramic plate',
    price: undefined,
    isPlaceholder: true,
  },
  {
    id: 'milk-based',
    title: 'Milk-Based Sweets',
    description:
      'A provisional placeholder for milk-based sweets such as pedas, kalakand, or barfi. Call us to check what is in store.',
    image: '/images/cat-milk.jpg',
    imageAlt: 'Illustrative photograph of cream-toned milk-based Indian sweets garnished with saffron on porcelain',
    price: undefined,
    isPlaceholder: true,
  },
  {
    id: 'dry-fruit',
    title: 'Dry Fruit Sweets',
    description:
      'A provisional placeholder for nut and dry fruit sweets. Replace this entry with confirmed items and photos from the shop.',
    image: '/images/cat-dryfruit.jpg',
    imageAlt: 'Illustrative photograph of diamond-cut cashew sweets, pistachio rolls, and fig barfi on dark wood',
    price: undefined,
    isPlaceholder: true,
  },
  {
    id: 'gifting',
    title: 'Celebration & Gifting Options',
    description:
      'A provisional placeholder for sweet selections suited to family visits and celebrations. Enquire by phone for current options.',
    image: '/images/cat-gifting.jpg',
    imageAlt: 'Illustrative photograph of an open burgundy gift box containing assorted Indian sweets on cream linen',
    price: undefined,
    isPlaceholder: true,
  },
];

export const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Our Sweets', href: '#our-sweets' },
  { label: 'Visit Us', href: '#visit-us' },
  { label: 'Contact', href: '#contact' },
] as const;

export const OCCASION_LIST = [
  'Family gatherings',
  'Festivals',
  'Birthdays',
  'Weddings',
  'Special occasions',
] as const;
