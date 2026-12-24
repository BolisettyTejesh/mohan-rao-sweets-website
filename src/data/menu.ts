/**
 * Exact 26-item Sweets & Hots menu for Mohan Rao Sweets.
 *
 * IMPORTANT:
 * - Preserve exact product spellings verbatim in both English and Telugu views.
 * - Do NOT invent prices, ingredients, availability, or unconfirmed descriptions.
 * - Unfamiliar local items (Akber, Chandamama, Kalakni, Mundhi, Posa) use a
 *   neutral placeholder until owner-supplied photographs are available.
 * - Remaining 3 confirmed items (Chakalu, Heart Symbol Biscuits, Moon Symbol Biscuits)
 *   safely use the placeholder until the Nano Banana quota resets (~5 hours).
 */

export type MenuCategoryId =
  | 'traditional-sweets'
  | 'special-sweets'
  | 'mixtures-snacks'
  | 'andhra-specials'
  | 'biscuits-special-items';

export interface MenuCategoryDef {
  id: MenuCategoryId;
  labelKey: MenuCategoryId;
}

export interface MenuItem {
  id: string;
  /** Exact name provided by the business — never rename or translate. */
  name: string;
  categoryId: MenuCategoryId;
  /** Local image path under /public/images/menu/, or null for neutral placeholder. */
  image: string | null;
  /** Whether this item awaits a photograph. */
  isPlaceholder: boolean;
}

export const MENU_CATEGORIES: MenuCategoryDef[] = [
  { id: 'traditional-sweets', labelKey: 'traditional-sweets' },
  { id: 'special-sweets', labelKey: 'special-sweets' },
  { id: 'mixtures-snacks', labelKey: 'mixtures-snacks' },
  { id: 'andhra-specials', labelKey: 'andhra-specials' },
  { id: 'biscuits-special-items', labelKey: 'biscuits-special-items' },
];

export const MENU_ITEMS: MenuItem[] = [
  // Traditional Sweets (6)
  {
    id: 'sana-boondi-laddu',
    name: 'Sana Boondi Laddu',
    categoryId: 'traditional-sweets',
    image: '/images/menu/sana-boondi-laddu.jpg',
    isPlaceholder: false,
  },
  {
    id: 'lavu-boondi-laddu',
    name: 'Lavu Boondi Laddu',
    categoryId: 'traditional-sweets',
    image: '/images/menu/lavu-boondi-laddu.jpg',
    isPlaceholder: false,
  },
  {
    id: 'papidi',
    name: 'Papidi',
    categoryId: 'traditional-sweets',
    image: '/images/menu/papidi.jpg',
    isPlaceholder: false,
  },
  {
    id: 'mysore-pak',
    name: 'Mysore Pak',
    categoryId: 'traditional-sweets',
    image: '/images/menu/mysore-pak.jpg',
    isPlaceholder: false,
  },
  {
    id: 'white-mysore-pak',
    name: 'White Mysore Pak',
    categoryId: 'traditional-sweets',
    image: '/images/menu/white-mysore-pak.jpg',
    isPlaceholder: false,
  },
  {
    id: 'halwa-pieces',
    name: 'Halwa Pieces',
    categoryId: 'traditional-sweets',
    image: '/images/menu/halwa-pieces.jpg',
    isPlaceholder: false,
  },

  // Special Sweets (3)
  {
    id: 'dry-fruits-laddu',
    name: 'Dry Fruits Laddu',
    categoryId: 'special-sweets',
    image: '/images/menu/dry-fruits-laddu.jpg',
    isPlaceholder: false,
  },
  {
    id: 'akber',
    name: 'Akber',
    categoryId: 'special-sweets',
    image: null,
    isPlaceholder: true,
  },
  {
    id: 'kalakni',
    name: 'Kalakni',
    categoryId: 'special-sweets',
    image: null,
    isPlaceholder: true,
  },

  // Mixtures & Snacks (8)
  {
    id: 'mixture-mundhi',
    name: 'Mixture Mundhi',
    categoryId: 'mixtures-snacks',
    image: null,
    isPlaceholder: true,
  },
  {
    id: 'plain-mundhi',
    name: 'Plain Mundhi',
    categoryId: 'mixtures-snacks',
    image: null,
    isPlaceholder: true,
  },
  {
    id: 'dal-mundhi',
    name: 'Dal Mundhi',
    categoryId: 'mixtures-snacks',
    image: null,
    isPlaceholder: true,
  },
  {
    id: 'popu-chakodi',
    name: 'Popu Chakodi',
    categoryId: 'mixtures-snacks',
    image: '/images/menu/popu-chakodi.jpg',
    isPlaceholder: false,
  },
  {
    id: 'plain-orange-chakodi',
    name: 'Plain Orange Chakodi',
    categoryId: 'mixtures-snacks',
    image: '/images/menu/plain-orange-chakodi.jpg',
    isPlaceholder: false,
  },
  {
    id: 'colour-batani',
    name: 'Colour Batani',
    categoryId: 'mixtures-snacks',
    image: '/images/menu/colour-batani.jpg',
    isPlaceholder: false,
  },
  {
    id: 'green-batani',
    name: 'Green Batani',
    categoryId: 'mixtures-snacks',
    image: '/images/menu/green-batani.jpg',
    isPlaceholder: false,
  },
  {
    id: 'chakalu',
    name: 'Chakalu',
    categoryId: 'mixtures-snacks',
    image: null,
    isPlaceholder: true,
  },

  // Traditional Andhra Specials (4)
  {
    id: 'kaja',
    name: 'Kaja',
    categoryId: 'andhra-specials',
    image: '/images/menu/kaja.jpg',
    isPlaceholder: false,
  },
  {
    id: 'sunnunda',
    name: 'Sunnunda',
    categoryId: 'andhra-specials',
    image: '/images/menu/sunnunda.jpg',
    isPlaceholder: false,
  },
  {
    id: 'putharekulu',
    name: 'Putharekulu',
    categoryId: 'andhra-specials',
    image: '/images/menu/putharekulu.jpg',
    isPlaceholder: false,
  },
  {
    id: 'popu-undalu',
    name: 'Popu Undalu',
    categoryId: 'andhra-specials',
    image: '/images/menu/popu-undalu.jpg',
    isPlaceholder: false,
  },

  // Biscuits & Special Items (5)
  {
    id: 'heart-symbol-biscuits',
    name: 'Heart Symbol Biscuits',
    categoryId: 'biscuits-special-items',
    image: null,
    isPlaceholder: true,
  },
  {
    id: 'moon-symbol-biscuits',
    name: 'Moon Symbol Biscuits',
    categoryId: 'biscuits-special-items',
    image: null,
    isPlaceholder: true,
  },
  {
    id: 'chandamama',
    name: 'Chandamama',
    categoryId: 'biscuits-special-items',
    image: null,
    isPlaceholder: true,
  },
  {
    id: 'lavu-posa',
    name: 'Lavu Posa',
    categoryId: 'biscuits-special-items',
    image: null,
    isPlaceholder: true,
  },
  {
    id: 'sana-posa',
    name: 'Sana Posa',
    categoryId: 'biscuits-special-items',
    image: null,
    isPlaceholder: true,
  },
];
