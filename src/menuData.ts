import { formatDh, Lang } from './i18n';

export type MenuCategory = 'burgers' | 'sides' | 'drinks';

export interface LocalizedText {
  fr: string;
  ar: string;
  en: string;
}

export interface MenuExtra {
  id: string;
  label: LocalizedText;
  price: number;
}

export interface PattyOption {
  id: string;
  label: LocalizedText;
  priceDelta: number;
}

export interface MenuItem {
  id: string;
  tagKey?: string;
  name: LocalizedText;
  category: MenuCategory;
  kicker: LocalizedText;
  price: number; // Moroccan Dirhams (DH)
  calories: string;
  description: LocalizedText;
  image: string;
  badge?: LocalizedText;
  customizable?: boolean;
}

export interface CartItem {
  cartId: string;
  itemId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  pattyLabel?: string;
  cheeseLabel?: string;
  extras: string[];
  note?: string;
  image?: string;
}

export interface RestaurantLocation {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  placeId?: string;
  hours?: string;
  whatsappPhone?: string;
}

export const DEFAULT_RESTAURANT_WHATSAPP = '212661112233';

export interface CheckoutFormInput {
  fulfillment: 'pickup' | 'delivery';
  customerName: string;
  phone: string;
  deliveryAddress: string;
}

export interface CheckoutValidation {
  valid: boolean;
  errors: Partial<Record<'customerName' | 'phone' | 'deliveryAddress', string>>;
}

export function pickText(t: LocalizedText, lang: Lang): string {
  return t[lang] || t.fr;
}

export const PATTY_OPTIONS: PattyOption[] = [
  {
    id: 'single',
    label: { fr: 'Simple Smash', ar: 'سماش فردي', en: 'Single Smash' },
    priceDelta: -15,
  },
  {
    id: 'double',
    label: { fr: 'Double Smash', ar: 'سماش مزدوج', en: 'Double Smash' },
    priceDelta: 0,
  },
  {
    id: 'triple',
    label: { fr: 'Triple Smash', ar: 'سماش ثلاثي', en: 'Triple Smash' },
    priceDelta: 22,
  },
];

export const CHEESE_OPTIONS: LocalizedText[] = [
  { fr: 'Cheddar Affiné', ar: 'شيدر معتّق', en: 'Aged Cheddar' },
  { fr: 'Fromage Fondant', ar: 'جبن أمريكي مذاب', en: 'American Melt' },
  { fr: 'Emmental Suisse', ar: 'إيمنتال سويسري', en: 'Swiss Gruyère' },
  { fr: 'Pepper Jack', ar: 'بيبر جاك حار', en: 'Pepper Jack' },
];

export const EXTRA_OPTIONS: MenuExtra[] = [
  {
    id: 'smoked-beef',
    label: { fr: 'Bœuf Fumé Croustillant', ar: 'لحم بقري مدخن مقرمش', en: 'Crispy Smoked Beef' },
    price: 14,
  },
  {
    id: 'truffle',
    label: { fr: 'Aïoli à la Truffe Noire', ar: 'أيولي الكمأة السوداء', en: 'Black Truffle Aioli' },
    price: 10,
  },
  {
    id: 'jalapeno',
    label: { fr: 'Jalapeños Rôtis', ar: 'هالابينو مشوي', en: 'Blistered Jalapeños' },
    price: 6,
  },
  {
    id: 'sauce',
    label: { fr: 'Supplément Sauce M-One', ar: 'صلصة M-One إضافية', en: 'Extra M-One House Sauce' },
    price: 5,
  },
];

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'classic',
    tagKey: 'CLASSIC',
    name: { fr: 'M-One Classic Smash', ar: 'M-One كلاسيك سماش', en: 'M-One Classic Smash' },
    category: 'burgers',
    kicker: { fr: 'Bœuf Signature Halal', ar: 'لحم بقري حلال مميز', en: 'Signature Halal Beef' },
    price: 69,
    calories: '720 kcal',
    description: {
      fr: 'Double steak smashé sur plaque brûlante, cheddar affiné, laitue croquante, cornichons et sauce M-One sur pain brioché toasté.',
      ar: 'شريحتا لحم بقري سماش، جبن شيدر معتق، خس مقرمش، مخلل وصلصة M-One في خبز البريوش المحمص.',
      en: 'Double dry-aged halal smash patty, melted aged cheddar, crisp leaf lettuce, crinkle pickles, and M-One house sauce on toasted brioche.',
    },
    image: '/src/assets/images/mone_classic_smash_1797268156892.webp',
    badge: { fr: 'L’Original', ar: 'الأصلي', en: 'House Original' },
    customizable: true,
  },
  {
    id: 'atlas-harissa',
    name: { fr: 'Atlas Harissa Smash', ar: 'أطلس هريسة سماش', en: 'Atlas Harissa Smash' },
    category: 'burgers',
    kicker: { fr: 'Spécial Maroc', ar: 'خلطة مغربية خاصة', en: 'Moroccan Reserve' },
    price: 82,
    calories: '830 kcal',
    description: {
      fr: 'Double smash halal, cheddar fondu, oignons confits à la harissa douce, échalotes croustillantes et roquette sur brioche sésame.',
      ar: 'سماش مزدوج حلال، شيدر مذاب، بصل مكرمل بالهريسة الحلوة، بصل مقرمش وجرجير على خبز البريوش بالسمسم.',
      en: 'Double halal smash beef, melted aged cheddar, sweet harissa-caramelized onions, crispy shallots, and rocket on sesame brioche.',
    },
    image: '/src/assets/images/mone_atlas_harissa_1797269836309.webp',
    badge: { fr: 'Nouveau Maroc', ar: 'جديد المغرب', en: 'Morocco Special' },
    customizable: true,
  },
  {
    id: 'marrakech-melt',
    name: { fr: 'Marrakech Figue & Chèvre', ar: 'مراكش بالتين والجبن', en: 'Marrakech Fig & Goat Melt' },
    category: 'burgers',
    kicker: { fr: 'Création Atlas', ar: 'إبداع مراكشي', en: 'Chef Atlas Melt' },
    price: 88,
    calories: '850 kcal',
    description: {
      fr: 'Double bœuf saisi, fromage de chèvre fondant, figues rôties au miel épicé et roquette fraîche sur pain brioché aux sésames.',
      ar: 'لحم بقري مزدوج، جبن الماعز الذائب، تين مشوي مع العسل المتبل وجرجير طازج في خبز البريوش.',
      en: 'Double seared beef, melted creamy chèvre, spiced honey-glazed roasted figs, and baby arugula on sesame brioche.',
    },
    image: '/src/assets/images/mone_marrakech_melt_1797269837091.webp',
    badge: { fr: 'Édition Chef', ar: 'اختيار الشيف', en: 'Chef Craft' },
    customizable: true,
  },
  {
    id: 'bacon',
    tagKey: 'BACON',
    name: { fr: 'Smoked Beef Melt', ar: 'سماش باللحم المدخن', en: 'Smoked Beef Melt' },
    category: 'burgers',
    kicker: { fr: 'Fumé au Bois', ar: 'مدخن على الحطب', en: 'Wood-Smoked Halal' },
    price: 79,
    calories: '860 kcal',
    description: {
      fr: 'Lanières de bœuf fumé grillées sur double steak smash halal, cheddar fondant, tomate fraîche et glaçage fumé maison.',
      ar: 'شرائح لحم بقري مدخن على طبقتي سماش حلال مع شيدر مذاب، طماطم طازجة وبصل أحمر.',
      en: 'Thick-cut smoked halal beef strips over double smash beef, melted cheddar, vine tomato, red onion, and smoky glaze.',
    },
    image: '/src/assets/images/mone_bacon_melt_1797268157399.webp',
    customizable: true,
  },
  {
    id: 'truffle',
    tagKey: 'TRUFFLE',
    name: { fr: 'Black Truffle Stack', ar: 'برغر الكمأة السوداء', en: 'Black Truffle Stack' },
    category: 'burgers',
    kicker: { fr: 'Réserve Chef', ar: 'نخبة الشيف', en: 'Chef Reserve' },
    price: 92,
    calories: '840 kcal',
    description: {
      fr: 'Lamelles de truffe noire, échalotes caramélisées, duo emmental & cheddar et aïoli à la truffe sur double steak.',
      ar: 'شرائح الكمأة السوداء، كراث مكرمل، مزيج الإيمنتال والشيدر مع أيولي الكمأة فوق لحم السماش المزدوج.',
      en: 'Shaved black truffle, caramelized shallots, Swiss & cheddar melt, and black truffle aioli over double seared beef patties.',
    },
    image: '/src/assets/images/mone_truffle_stack_1797268158235.webp',
    badge: { fr: 'Best-Seller', ar: 'الأكثر مبيعاً', en: 'Best Seller' },
    customizable: true,
  },
  {
    id: 'chicken',
    tagKey: 'CHICKEN',
    name: { fr: 'Crispy Ember Chicken', ar: 'دجاج مقرمش بالعسل الحار', en: 'Crispy Ember Chicken' },
    category: 'burgers',
    kicker: { fr: 'Croustillant Mariné', ar: 'دجاج متبل 24 ساعة', en: 'Buttermilk Crunch' },
    price: 72,
    calories: '780 kcal',
    description: {
      fr: 'Cuisse de poulet fermier panée façon buttermilk 24h, glaçage miel pimenté, cornichons et mayonnaise épicée.',
      ar: 'فخذ دجاج مقرمش متبل باللبن 24 ساعة مع صوص العسل الحار ومخلل مقرمش.',
      en: '24-hour buttermilk-brined crispy chicken thigh, hot honey glaze, crinkle pickles, butter lettuce, and spiced mayo.',
    },
    image: '/src/assets/images/mone_crispy_chicken_1797268157158.webp',
    customizable: true,
  },
  {
    id: 'fire',
    tagKey: 'FIRE',
    name: { fr: 'Jalapeño Fire Smash', ar: 'هالابينو فاير سماش', en: 'Jalapeño Fire Smash' },
    category: 'burgers',
    kicker: { fr: 'Haute Intensité', ar: 'حرارة عالية', en: 'High Heat' },
    price: 76,
    calories: '810 kcal',
    description: {
      fr: 'Jalapeños grillés, fromage pepper jack fondant, confit de piment maison, chou croquant et aïoli chipotle.',
      ar: 'فلفل هالابينو مشوي، جبن بيبر جاك، مربى الفلفل الحار وأيولي مدخن على خبز البريوش.',
      en: 'Blistered green jalapeños, melted pepper jack, house chili jam, crisp slaw, and smoky aioli on toasted sesame brioche.',
    },
    image: '/src/assets/images/mone_jalapeno_fire_1797268158531.webp',
    badge: { fr: 'Épicé', ar: 'حار', en: 'Spicy' },
    customizable: true,
  },
  {
    id: 'garden',
    tagKey: 'GARDEN',
    name: { fr: 'Charred Garden Stack', ar: 'برغر الحديقة المشوي', en: 'Charred Garden Stack' },
    category: 'burgers',
    kicker: { fr: '100% Végétal', ar: 'نباتي 100%', en: 'Plant-Forward' },
    price: 68,
    calories: '640 kcal',
    description: {
      fr: 'Galette végétale saisie sur plaque, tomate charnue, laitue, rondelles d’oignon rouge et sauce fouettée aux herbes.',
      ar: 'شريحة نباتية مشوية مع طماطم طازجة، خس، حلقات بصل أحمر وصلصة الأعشاب المخفوقة.',
      en: 'Griddle-seared plant patty, thick heirloom tomato, butter lettuce, red onion rings, and whipped dill-herb sauce on toasted brioche.',
    },
    image: '/src/assets/images/mone_garden_stack_1797268158208.webp',
    customizable: true,
  },
  {
    id: 'fries',
    name: { fr: 'Frites Romarin & Sel Marin', ar: 'بطاطس بإكليل الجبل وملح البحر', en: 'Rosemary Sea-Salt Fries' },
    category: 'sides',
    kicker: { fr: 'Accompagnement', ar: 'مقبلات مقرمشة', en: 'Crispy Side' },
    price: 25,
    calories: '410 kcal',
    description: {
      fr: 'Frites rustiques double cuisson au romarin frit et fleur de sel, servies avec notre sauce maison M-One.',
      ar: 'بطاطس مقلية على مرحلتين مع إكليل الجبل المقرمش وملح البحر وتُقدم مع صلصة M-One.',
      en: 'Twice-cooked skin-on russet fries tossed in crispy rosemary, flaky sea salt, and served with M-One dipping sauce.',
    },
    image: '/src/assets/images/mone_rosemary_fries_1797269836338.webp',
  },
  {
    id: 'cheese-fries',
    name: { fr: 'Frites Cheddar & Bœuf Fumé', ar: 'بطاطس بالشيدر واللحم المدخن', en: 'Loaded Cheddar & Smoked Beef Fries' },
    category: 'sides',
    kicker: { fr: 'À Partager', ar: 'للمشاركة', en: 'Shareable Side' },
    price: 42,
    calories: '690 kcal',
    description: {
      fr: 'Frites dorées nappées de cheddar chaud coulant, éclats de bœuf fumé halal, jalapeños et ciboulette.',
      ar: 'بطاطس ذهبية مغطاة بصوص الشيدر الدافئ، قطع اللحم البقري المدخن الحلال والهالابينو.',
      en: 'Golden fries drenched in warm aged cheddar pour, smoked halal beef bits, pickled jalapeños, and scallions.',
    },
    image: '/src/assets/images/mone_loaded_fries_1797269837387.webp',
    badge: { fr: 'Coup de Cœur', ar: 'الأكثر طلباً', en: 'Fan Pick' },
  },
  {
    id: 'onion-rings',
    name: { fr: 'Onion Rings Tempura', ar: 'حلقات البصل المقرمشة', en: 'Tempura Onion Rings' },
    category: 'sides',
    kicker: { fr: 'Croustillant', ar: 'مقرمش ذهبي', en: 'Crispy Side' },
    price: 32,
    calories: '480 kcal',
    description: {
      fr: 'Rondelles d’oignons doux en pâte tempura dorée et croustillante, servies avec aïoli à l’ail confit.',
      ar: 'حلقات بصل حلو مغلفة بعجينة مقرمشة ذهبية مع صلصة الثوم المشوي.',
      en: 'Thick-cut sweet onion rings in crisp golden batter served with charred-garlic aioli.',
    },
    image: '/src/assets/images/mone_onion_rings_1797269838604.webp',
  },
  {
    id: 'caramel-shake',
    name: { fr: 'Milkshake Caramel Beurre Salé', ar: 'ميلك شيك الكراميل المملح', en: 'Salted Caramel Shake' },
    category: 'drinks',
    kicker: { fr: 'Fait Minute', ar: 'محضّر طازجاً', en: 'Hand-Spun' },
    price: 38,
    calories: '540 kcal',
    description: {
      fr: 'Crème glacée vanille bourbon fouettée au caramel ambré maison et pointe de fleur de sel.',
      ar: 'آيس كريم فانيليا مخفوق مع صوص الكراميل الذهبي ورشة ملح البحر.',
      en: 'Custard vanilla bean ice cream spun thick with burnt-sugar caramel and flaky sea salt.',
    },
    image: '/src/assets/images/mone_caramel_shake_1797269837265.webp',
  },
  {
    id: 'blood-orange',
    name: { fr: 'Soda Orange Sanguine du Maroc', ar: 'صودا البرتقال المغربي الأحمر', en: 'Moroccan Blood Orange Soda' },
    category: 'drinks',
    kicker: { fr: 'Agrumes Maison', ar: 'حمضيات الدار', en: 'Moroccan Citrus' },
    price: 24,
    calories: '140 kcal',
    description: {
      fr: 'Oranges sanguines pressées du Maroc, eau pétillante, brin de romarin frais et citron vert sur glace.',
      ar: 'عصير برتقال مغربي أحمر طازج فوار مع عود إكليل الجبل والليمون فوق الثلج.',
      en: 'Sparkling Moroccan blood orange, charred rosemary sprig, and pressed lime over crushed ice.',
    },
    image: '/src/assets/images/mone_blood_orange_1797269836975.webp',
  },
  {
    id: 'cold-brew',
    name: { fr: 'Cold Brew Crème Vanille', ar: 'قهوة باردة بكريمة الفانيليا', en: 'Vanilla Cream Cold Brew' },
    category: 'drinks',
    kicker: { fr: 'Infusion 18h', ar: 'تخمير بارد 18 ساعة', en: 'Single Origin' },
    price: 28,
    calories: '160 kcal',
    description: {
      fr: 'Café infusé à froid pendant 18 heures, couronné d’une mousse veloutée à la vanille de Madagascar.',
      ar: 'قهوة مخمرة على البارد لمدة 18 ساعة مغطاة برغوة كريمة الفانيليا المخملية.',
      en: '18-hour slow-steeped dark roast topped with velvety Madagascar vanilla sweet cream.',
    },
    image: '/src/assets/images/mone_cold_brew_1797269838843.webp',
  },
];

export function filterMenuItems(
  items: MenuItem[],
  category: 'all' | MenuCategory,
  query: string
): MenuItem[] {
  const q = query.trim().toLowerCase();
  return items.filter((item) => {
    if (category !== 'all' && item.category !== category) return false;
    if (!q) return true;
    const haystacks = [
      item.name.fr,
      item.name.ar,
      item.name.en,
      item.description.fr,
      item.description.ar,
      item.description.en,
      item.kicker.fr,
      item.kicker.ar,
      item.kicker.en,
      item.tagKey || '',
    ];
    return haystacks.some((h) => h.toLowerCase().includes(q));
  });
}

export function buildCartId(
  itemId: string,
  pattyLabel?: string,
  cheeseLabel?: string,
  extras: string[] = [],
  note = ''
): string {
  const sortedExtras = [...extras].sort().join(',');
  return [itemId, pattyLabel || '', cheeseLabel || '', sortedExtras, note.trim()].join('|');
}

export function addItemToCart(cart: CartItem[], newItem: CartItem): CartItem[] {
  const existing = cart.find((c) => c.cartId === newItem.cartId);
  if (existing) {
    return cart.map((c) =>
      c.cartId === newItem.cartId ? { ...c, quantity: c.quantity + newItem.quantity } : c
    );
  }
  return [...cart, newItem];
}

export function updateCartQuantity(cart: CartItem[], cartId: string, delta: number): CartItem[] {
  return cart
    .map((item) =>
      item.cartId === cartId ? { ...item, quantity: item.quantity + delta } : item
    )
    .filter((item) => item.quantity > 0);
}

export function removeCartItem(cart: CartItem[], cartId: string): CartItem[] {
  return cart.filter((item) => item.cartId !== cartId);
}

export function calculateCartTotals(
  cart: CartItem[],
  fulfillment: 'pickup' | 'delivery'
): { itemCount: number; subtotal: number; deliveryFee: number; tax: number; total: number } {
  const itemCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = Number(
    cart.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0).toFixed(2)
  );
  // Morocco delivery: 20 DH under 200 DH, free at 200+ DH
  const deliveryFee = fulfillment === 'delivery' && subtotal > 0 && subtotal < 200 ? 20 : 0;
  const tax = Number((subtotal * 0.1).toFixed(2));
  const total = Number((subtotal + deliveryFee + tax).toFixed(2));
  return { itemCount, subtotal, deliveryFee, tax, total };
}

export function validateCheckoutForm(
  input: CheckoutFormInput,
  messages?: { customerName: string; phone: string; deliveryAddress: string }
): CheckoutValidation {
  const errMsgs = messages || {
    customerName: 'Please enter your full name.',
    phone: 'Please enter a valid phone number.',
    deliveryAddress: 'Please enter a delivery street address in Morocco.',
  };
  const errors: CheckoutValidation['errors'] = {};
  if (!input.customerName.trim() || input.customerName.trim().length < 2) {
    errors.customerName = errMsgs.customerName;
  }
  const digits = input.phone.replace(/\D/g, '');
  if (digits.length < 7) {
    errors.phone = errMsgs.phone;
  }
  if (input.fulfillment === 'delivery' && input.deliveryAddress.trim().length < 5) {
    errors.deliveryAddress = errMsgs.deliveryAddress;
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function upsertRestaurantLocation(
  list: RestaurantLocation[],
  loc: RestaurantLocation
): RestaurantLocation[] {
  const idx = list.findIndex((item) => item.id === loc.id);
  if (idx >= 0) {
    const copy = [...list];
    copy[idx] = loc;
    return copy;
  }
  return [loc, ...list];
}

export function removeRestaurantLocationById(
  list: RestaurantLocation[],
  id: string
): RestaurantLocation[] {
  return list.filter((item) => item.id !== id);
}

export function normalizeWhatsAppPhone(
  phone?: string,
  fallback = DEFAULT_RESTAURANT_WHATSAPP
): string {
  if (!phone) return fallback;
  let digits = phone.replace(/\D/g, '');
  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  }
  if (/^0[5-7]\d{8}$/.test(digits)) {
    digits = '212' + digits.slice(1);
  }
  return digits.length >= 8 ? digits : fallback;
}

export interface WhatsAppOrderMessageInput {
  lang: Lang;
  items: CartItem[];
  fulfillment: 'pickup' | 'delivery';
  totals: {
    subtotal: number;
    deliveryFee: number;
    tax: number;
    total: number;
  };
  locationLabel: string;
  customerName?: string;
  customerPhone?: string;
  orderNumber?: string;
}

export function buildWhatsAppOrderMessage(input: WhatsAppOrderMessageInput): string {
  const { lang, items, fulfillment, totals, locationLabel, customerName, customerPhone, orderNumber } =
    input;

  const isAr = lang === 'ar';
  const isEn = lang === 'en';

  const header = isAr
    ? `*طلب جديد — M-One Burgers المغرب*`
    : isEn
      ? `*New Order — M-One Burgers Morocco*`
      : `*Nouvelle Commande — M-One Burgers Maroc*`;

  const lines: string[] = [header];
  if (orderNumber) {
    lines.push(
      isAr ? `رقم الطلب: #${orderNumber}` : isEn ? `Order: #${orderNumber}` : `Commande : #${orderNumber}`
    );
  }
  lines.push('');

  items.forEach((item) => {
    const catalogMatch = MENU_ITEMS.find((m) => m.id === item.itemId);
    const title = catalogMatch ? pickText(catalogMatch.name, lang) : item.name;
    const mods = [item.pattyLabel, item.cheeseLabel, ...item.extras].filter(Boolean).join(' · ');
    const linePrice = formatDh(item.unitPrice * item.quantity, lang);
    let row = `• ${item.quantity}× ${title}`;
    if (mods) row += ` (${mods})`;
    row += ` — ${linePrice}`;
    lines.push(row);
    if (item.note && item.note.trim()) {
      lines.push(
        isAr
          ? `  ملاحظة: ${item.note.trim()}`
          : isEn
            ? `  Note: ${item.note.trim()}`
            : `  Note : ${item.note.trim()}`
      );
    }
  });

  lines.push('');
  lines.push(
    isAr
      ? `المجموع الفرعي: ${formatDh(totals.subtotal, lang)}`
      : isEn
        ? `Subtotal: ${formatDh(totals.subtotal, lang)}`
        : `Sous-total : ${formatDh(totals.subtotal, lang)}`
  );

  if (fulfillment === 'delivery') {
    const delVal =
      totals.deliveryFee === 0
        ? isAr
          ? 'مجاني'
          : isEn
            ? 'Free'
            : 'Gratuite'
        : formatDh(totals.deliveryFee, lang);
    lines.push(
      isAr
        ? `التوصيل: ${delVal}`
        : isEn
          ? `Delivery: ${delVal}`
          : `Livraison : ${delVal}`
    );
  }

  lines.push(
    isAr
      ? `الضريبة المقدرة (10%): ${formatDh(totals.tax, lang)}`
      : isEn
        ? `Estimated TVA (10%): ${formatDh(totals.tax, lang)}`
        : `TVA estimée (10%) : ${formatDh(totals.tax, lang)}`
  );
  lines.push(
    isAr
      ? `*المجموع الكلي: ${formatDh(totals.total, lang)}*`
      : isEn
        ? `*Total: ${formatDh(totals.total, lang)}*`
        : `*Total : ${formatDh(totals.total, lang)}*`
  );

  lines.push('');
  const methodLabel =
    fulfillment === 'pickup'
      ? isAr
        ? 'استلام من المطعم'
        : isEn
          ? 'Kitchen Pickup'
          : 'Retrait sur place'
      : isAr
        ? 'توصيل للمنزل'
        : isEn
          ? 'Courier Delivery'
          : 'Livraison coursier';

  lines.push(
    isAr
      ? `الطريقة: ${methodLabel}`
      : isEn
        ? `Method: ${methodLabel}`
        : `Mode : ${methodLabel}`
  );
  lines.push(
    isAr
      ? `الموقع / العنوان: ${locationLabel}`
      : isEn
        ? `Location / Address: ${locationLabel}`
        : `Lieu / Adresse : ${locationLabel}`
  );

  if (customerName && customerName.trim()) {
    lines.push(
      isAr
        ? `الاسم: ${customerName.trim()}`
        : isEn
          ? `Name: ${customerName.trim()}`
          : `Client : ${customerName.trim()}`
    );
  }
  if (customerPhone && customerPhone.trim()) {
    lines.push(
      isAr
        ? `الهاتف: ${customerPhone.trim()}`
        : isEn
          ? `Phone: ${customerPhone.trim()}`
          : `Téléphone : ${customerPhone.trim()}`
    );
  }

  return lines.join('\n');
}

export function buildWhatsAppOrderUrl(
  restaurantPhone: string | undefined,
  message: string
): string {
  const digits = normalizeWhatsAppPhone(restaurantPhone);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
