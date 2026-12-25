/**
 * Unified 49-item Sweets & Hots gallery for Mohan Rao Sweets.
 *
 * - NO categories (rendered in one continuous responsive gallery grid).
 * - Preserves all 26 original items + 22 unique additional items + Jangri = 49 exact items.
 *   (`Chakalu` appeared in both lists and is preserved once without duplication.)
 * - Zero invented prices, ingredients, availability, or unconfirmed descriptions.
 * - Unfamiliar local items and items awaiting Nano Banana quota reset use the
 *   refined neutral "Photo Pending" placeholder — never guessed or duplicated.
 */

export interface MenuItem {
  id: string;
  /** Exact name provided by the business. */
  name: string;
  /** Local image path under /public/images/menu/, or null for neutral placeholder. */
  image: string | null;
  /** Whether this item awaits a photograph. */
  isPlaceholder: boolean;
}

export const MENU_ITEMS: MenuItem[] = [
  // Original 26 Products
  { id: 'sana-boondi-laddu', name: 'Sana Boondi Laddu', image: '/images/menu/sana-boondi-laddu.jpg', isPlaceholder: false },
  { id: 'lavu-boondi-laddu', name: 'Lavu Boondi Laddu', image: '/images/menu/lavu-boondi-laddu.jpg', isPlaceholder: false },
  { id: 'papidi', name: 'Papidi', image: '/images/menu/papidi.jpg', isPlaceholder: false },
  { id: 'mysore-pak', name: 'Mysore Pak', image: '/images/menu/mysore-pak.jpg', isPlaceholder: false },
  { id: 'white-mysore-pak', name: 'White Mysore Pak', image: '/images/menu/white-mysore-pak.jpg', isPlaceholder: false },
  { id: 'halwa-pieces', name: 'Halwa Pieces', image: '/images/menu/halwa-pieces.jpg', isPlaceholder: false },
  { id: 'dry-fruits-laddu', name: 'Dry Fruits Laddu', image: '/images/menu/dry-fruits-laddu.jpg', isPlaceholder: false },
  { id: 'akber', name: 'Akber', image: '/images/menu/akber.jpg', isPlaceholder: false },
  { id: 'chandamama', name: 'Chandamama', image: '/images/menu/chandamama.jpg', isPlaceholder: false },
  { id: 'kaja', name: 'Kaja', image: '/images/menu/kaja.jpg', isPlaceholder: false },
  { id: 'kalakni', name: 'Kalakni', image: '/images/menu/kalakni.jpg', isPlaceholder: false },
  { id: 'mixture', name: 'Mixture', image: '/images/menu/mixture.jpg', isPlaceholder: false },
  { id: 'plain-mixture', name: 'Plain Mixture', image: '/images/menu/plain-mixture.jpg', isPlaceholder: false },
  { id: 'vampusa', name: 'Vampusa', image: '/images/menu/vampusa.jpg', isPlaceholder: false },
  { id: 'sana-pusa', name: 'Sana Pusa', image: '/images/menu/sana-pusa.jpg', isPlaceholder: false },
  { id: 'dal-mudi', name: 'Dal Mudi', image: '/images/menu/dal-mudi.jpg', isPlaceholder: false },
  { id: 'popu-chakodi', name: 'Popu Chakodi', image: '/images/menu/popu-chakodi.jpg', isPlaceholder: false },
  { id: 'plain-orange-chakodi', name: 'Plain Orange Chakodi', image: '/images/menu/plain-orange-chakodi.jpg', isPlaceholder: false },
  { id: 'colour-batani', name: 'Colour Batani', image: '/images/menu/colour-batani.jpg', isPlaceholder: false },
  { id: 'green-batani', name: 'Green Batani', image: '/images/menu/green-batani.jpg', isPlaceholder: false },
  { id: 'sunnunda', name: 'Sunnunda', image: '/images/menu/sunnunda.jpg', isPlaceholder: false },
  { id: 'putharekulu', name: 'Putharekulu', image: '/images/menu/putharekulu.jpg', isPlaceholder: false },
  { id: 'chakalu', name: 'Chakalu', image: '/images/menu/chakalu.jpg', isPlaceholder: false },
  { id: 'palli-undalu', name: 'Palli Undalu', image: '/images/menu/palli-undalu.jpg', isPlaceholder: false },
  { id: 'heart-symbol-biscuits', name: 'Heart Symbol Biscuits', image: '/images/menu/heart-symbol-biscuits.jpg', isPlaceholder: false },
  { id: 'moon-symbol-biscuits', name: 'Moon Symbol Biscuits', image: '/images/menu/moon-symbol-biscuits.jpg', isPlaceholder: false },

  // Additional 23 Unique Products (Jangri included; duplicate Chakalu not repeated)
  { id: 'jangri', name: 'Jangri', image: '/images/menu/jangri.jpg', isPlaceholder: false },
  { id: 'bobbatlu', name: 'Bobbatlu', image: '/images/menu/bobbatlu.jpg', isPlaceholder: false },
  { id: 'nuvvulundalu', name: 'Nuvvulundalu', image: '/images/menu/nuvvulundalu.jpg', isPlaceholder: false },
  { id: 'vennundalu', name: 'Vennundalu', image: '/images/menu/vennundalu.jpg', isPlaceholder: false },
  { id: 'kapparundalu', name: 'Kapparundalu', image: '/images/menu/kapparundalu.jpg', isPlaceholder: false },
  { id: 'panchadara-mithayi', name: 'Panchadara Mithayi', image: '/images/menu/panchadara-mithayi.jpg', isPlaceholder: false },
  { id: 'bellam-mithayi', name: 'Bellam Mithayi', image: '/images/menu/bellam-mithayi.jpg', isPlaceholder: false },
  { id: 'maramarala-undalu', name: 'Maramarala Undalu', image: '/images/menu/maramarala-undalu.jpg', isPlaceholder: false },
  { id: 'khajura-pandu', name: 'Khajura Pandu', image: '/images/menu/khajura-pandu.jpg', isPlaceholder: false },
  { id: 'potato-chips', name: 'Potato Chips', image: '/images/menu/potato-chips.jpg', isPlaceholder: false },
  { id: 'corn-chips', name: 'Corn Chips', image: '/images/menu/corn-chips.jpg', isPlaceholder: false },
  { id: 'aaku-pakodi', name: 'Aaku Pakodi', image: '/images/menu/aaku-pakodi.jpg', isPlaceholder: false },
  { id: 'chakka-pakodi', name: 'Chakka Pakodi', image: '/images/menu/chakka-pakodi.jpg', isPlaceholder: false },
  { id: 'minapindi-chakralu', name: 'Minapindi Chakralu', image: '/images/menu/minapindi-chakralu.jpg', isPlaceholder: false },
  { id: 'chinna-chakralu', name: 'Chinna Chakralu', image: '/images/menu/chinna-chakralu.jpg', isPlaceholder: false },
  { id: 'chenakkaya-pakodi', name: 'Chenakkaya Pakodi', image: '/images/menu/chenakkaya-pakodi.jpg', isPlaceholder: false },
  { id: 'chilakalu', name: 'Chilakalu', image: '/images/menu/chilakalu.jpg', isPlaceholder: false },
  { id: 'pedda-chilakalu', name: 'Pedda Chilakalu', image: '/images/menu/pedda-chilakalu.jpg', isPlaceholder: false },
  { id: 'veyinchina-pachipappu', name: 'Veyinchina Pachipappu', image: '/images/menu/veyinchina-pachipappu.jpg', isPlaceholder: false },
  { id: 'osmania-biscuits', name: 'Osmania Biscuits', image: '/images/menu/osmania-biscuits.jpg', isPlaceholder: false },
  { id: 'white-cake', name: 'White Cake', image: '/images/menu/white-cake.jpg', isPlaceholder: false },
  { id: 'plain-bread', name: 'Plain Bread', image: '/images/menu/plain-bread.jpg', isPlaceholder: false },
  { id: 'yellow-cake-with-cherries', name: 'Yellow Cake with Cherries', image: '/images/menu/yellow-cake-with-cherries.jpg', isPlaceholder: false },
];
