/**
 * ============================================================================
 * KANAGAVEL NATURAL FOODS — STORE CONFIGURATION & DEMO PRODUCT CATALOG
 * ============================================================================
 * HOW TO EDIT THIS FILE:
 * 1. WhatsApp Number: Update `whatsappNumber` (international format, digits only,
 *    no "+" or spaces, e.g., "919884400019") and `displayPhone`.
 * 2. Categories: Add or rename categories in `CATEGORIES`.
 * 3. Products: Edit, add, or remove items in `PRODUCTS` below.
 *    NOTE: All products, weights, prices, and descriptions below are SAMPLE DEMO DATA
 *    for demonstration. Replace them with your actual catalog before publishing.
 * ============================================================================
 */

window.KANAGAVEL_CONFIG = {
  brandName: 'Kanagavel Natural Foods',
  whatsappNumber: '919884400019', // 9884400019 in international format (+91)
  displayPhone: '+91 98844 00019',
  currencySymbol: '₹',
  enquiryMessage: 'Hello Kanagavel Natural Foods! I would like to enquire about your products.',
  storageKey: 'kanagavel_cart_v1',
  checkoutDraftKey: 'kanagavel_checkout_draft_v1'
};

window.KANAGAVEL_CATEGORIES = [
  'All',
  'Traditional Rice',
  'Millets',
  'Cold-Pressed Oils',
  'Desi Ghee',
  'Spices',
  'Natural Sweeteners'
];

/**
 * SAMPLE DEMO DATA — Edit product names, categories, images, variants, and prices (₹).
 * Each variant inside `variants` has a unique `label` (e.g. "500 g") and numeric `price`.
 * Different variants of the same product are treated as separate line items in the cart.
 */
window.KANAGAVEL_PRODUCTS = [
  {
    id: 'a2-desi-cow-ghee',
    name: 'A2 Pure Desi Cow Ghee',
    category: 'Desi Ghee',
    featuredOrder: 1,
    image: 'assets/images/kanagavel-a2-desi-ghee.png',
    alt: 'Kanagavel A2 Pure Desi Cow Ghee glass jar with gold lid',
    description:
      'Rich golden A2 Desi Cow Ghee with a warm traditional aroma and smooth granular texture. Packed cleanly in glass jars for daily cooking, tempering, and festive dishes.',
    variants: [
      { label: '500 ml', price: 690 },
      { label: '1 Litre', price: 1320 }
    ]
  },
  {
    id: 'kanagavel-red-rice',
    name: 'Traditional Red Rice',
    category: 'Traditional Rice',
    featuredOrder: 2,
    image: 'assets/images/kanagavel-red-rice.png',
    alt: 'Kanagavel Traditional Red Rice stand-up pouch',
    description:
      'Wholesome unpolished traditional red rice with a natural earthy aroma and hearty grain texture, suited for daily meals, kanji, and idli-dosa batter blends.',
    variants: [
      { label: '350 g', price: 95 },
      { label: '650 g', price: 165 },
      { label: '1 kg', price: 240 }
    ]
  },
  {
    id: 'black-rice-health-mix',
    name: 'Black Rice Health Mix Powder',
    category: 'Traditional Rice',
    featuredOrder: 3,
    image: 'assets/images/kanagavel-black-rice-mix.png',
    alt: 'Kanagavel Black Rice Health Mix Powder jar',
    description:
      'Finely roasted and ground traditional black rice mix powder ready for warm porridge, kanji, and everyday kitchen recipes.',
    variants: [
      { label: '250 g', price: 195 },
      { label: '500 g', price: 365 }
    ]
  },
  {
    id: 'thooyamalli-rice',
    name: 'Thooyamalli Traditional Rice',
    category: 'Traditional Rice',
    featuredOrder: 4,
    image: 'assets/images/thooyamalli-rice.jpg',
    alt: 'Thooyamalli unpolished white rice grains in a stoneware bowl with brass scoop',
    description:
      'Delicate, mildly fragrant heritage white rice resembling jasmine buds in grain shape. Cooks light and fluffy for everyday South Indian meals.',
    variants: [
      { label: '1 kg', price: 165 },
      { label: '2 kg', price: 320 },
      { label: '5 kg', price: 775 }
    ]
  },
  {
    id: 'multi-millets-mix',
    name: 'Multi Millets Health Mix',
    category: 'Millets',
    featuredOrder: 5,
    image: 'assets/images/kanagavel-multi-millets-mix.png',
    alt: 'Kanagavel Multi Millets Health Mix stand-up pouch',
    description:
      'Carefully roasted and milled blend of traditional millets and wholesome grains, ideal for preparing warm morning porridge and family breakfast drinks.',
    variants: [
      { label: '300 g', price: 160 },
      { label: '500 g', price: 265 },
      { label: '1 kg', price: 510 }
    ]
  },
  {
    id: 'millets-health-mix-classic',
    name: 'Millets Health Mix (Classic Pouch)',
    category: 'Millets',
    featuredOrder: 6,
    image: 'assets/images/kanagavel-millets-health-mix.png',
    alt: 'Kanagavel Millets Health Mix kraft pouch',
    description:
      'Traditional fine-milled millet mix packed in convenient kraft pouches for quick everyday porridge, rotis, and wholesome batter additions.',
    variants: [
      { label: '100 g', price: 65 },
      { label: '300 g', price: 175 },
      { label: '500 g', price: 280 }
    ]
  },
  {
    id: 'foxtail-millet',
    name: 'Foxtail Millet (Thinai)',
    category: 'Millets',
    featuredOrder: 7,
    image: 'assets/images/foxtail-millet.jpg',
    alt: 'Golden unpolished Foxtail Millet Thinai grains in a white porcelain bowl',
    description:
      'Warm golden unpolished Thinai grains cleaned and packed for easy cooking. Ideal for upma, pongal, millet biryani, lemon rice, and classic sweet payasam.',
    variants: [
      { label: '500 g', price: 95 },
      { label: '1 kg', price: 180 }
    ]
  },
  {
    id: 'cold-pressed-gingelly-oil',
    name: 'Cold-Pressed Gingelly (Sesame) Oil',
    category: 'Cold-Pressed Oils',
    featuredOrder: 8,
    image: 'assets/images/cold-pressed-gingelly-oil.jpg',
    alt: 'Clear glass bottle of cold-pressed amber sesame oil',
    description:
      'Slow-extracted sesame oil preserving rich toasted-sesame aroma and deep amber colour. Essential for authentic South Indian tempering, podi mixing, and pickles.',
    variants: [
      { label: '500 ml', price: 245 },
      { label: '1 Litre', price: 470 }
    ]
  },
  {
    id: 'erode-turmeric-powder',
    name: 'Erode Turmeric Powder',
    category: 'Spices',
    featuredOrder: 9,
    image: 'assets/images/erode-turmeric-powder.jpg',
    alt: 'Deep golden Erode turmeric powder in ceramic bowl alongside dried turmeric rhizomes',
    description:
      'Aromatic sun-dried Erode turmeric fingers milled in small batches into vibrant golden-amber powder for curries, rasam, and everyday cooking.',
    variants: [
      { label: '200 g', price: 95 },
      { label: '500 g', price: 220 }
    ]
  },
  {
    id: 'whole-black-pepper',
    name: 'Whole Black Peppercorns',
    category: 'Spices',
    featuredOrder: 10,
    image: 'assets/images/whole-black-pepper.jpg',
    alt: 'Whole dark black peppercorns in a stoneware ceramic bowl',
    description:
      'Plump, boldly aromatic whole black peppercorns packed intact so you can crush or freshly grind them as needed for rasam, pongal, and spice blends.',
    variants: [
      { label: '100 g', price: 135 },
      { label: '250 g', price: 320 }
    ]
  },
  {
    id: 'nattu-sakkarai-jaggery',
    name: 'Jaggery Powder (Nattu Sakkarai)',
    category: 'Natural Sweeteners',
    featuredOrder: 11,
    image: 'assets/images/kanagavel-jaggery-powder.png',
    alt: 'Kanagavel Jaggery Powder pouch and jar with bowl of Nattu Sakkarai',
    description:
      'Unrefined free-flowing cane jaggery powder (Nattu Sakkarai) crafted as a traditional sweetener for filter coffee, tea, milk, payasam, and festive sweets.',
    variants: [
      { label: '500 g', price: 95 },
      { label: '750 g', price: 135 },
      { label: '1 kg', price: 175 }
    ]
  },
  {
    id: 'palm-jaggery-karupatti',
    name: 'Karupatti (Palm Jaggery Blocks)',
    category: 'Natural Sweeteners',
    featuredOrder: 12,
    image: 'assets/images/palm-jaggery-karupatti.jpg',
    alt: 'Dark caramel molded dome blocks of traditional palm jaggery Karupatti on ivory plate',
    description:
      'Traditional dark palm jaggery molded from boiled palm nectar with a deep caramel-molasses flavour for sukku malli coffee, paniyaram, and heritage sweets.',
    variants: [
      { label: '500 g', price: 195 },
      { label: '1 kg', price: 375 }
    ]
  }
];
