export type Lang = 'fr' | 'ar' | 'en';

export const LANG_STORAGE_KEY = 'mone_burgers_lang_v1';
export const DEFAULT_LANG: Lang = 'fr';

export function getSavedLang(): Lang {
  try {
    const val = typeof localStorage !== 'undefined' ? localStorage.getItem(LANG_STORAGE_KEY) : null;
    if (val === 'fr' || val === 'ar' || val === 'en') return val;
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_LANG;
}

export function saveLang(lang: Lang): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    }
  } catch {
    // Ignore storage errors
  }
}

export function formatDh(amount: number, lang: Lang = 'fr'): string {
  const rounded = Math.round(amount * 100) / 100;
  const numStr = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2);
  return lang === 'ar' ? `${numStr} د.م.` : `${numStr} DH`;
}

export interface SiteCopy {
  brandCountry: string;
  nav: {
    burgers: string;
    sides: string;
    drinks: string;
    location: string;
    orderNow: string;
    bag: (count: number) => string;
    openMenu: string;
    searchMenu: string;
  };
  story: {
    s1Eyebrow: string;
    s1TitleHtml: string;
    s1Order: string;
    s1bTitleHtml: string;
    s1bBodyHtml: string;
    s2Eyebrow: string;
    s2Title: string;
    labels: [string, string, string, string];
    s3TitleHtml: string;
    s3Sub: string;
    s3Menu: string;
    tags: [string, string, string, string, string, string];
  };
  menu: {
    kicker: string;
    title: string;
    sub: string;
    viewBag: (count: number) => string;
    catAll: string;
    catBurgers: string;
    catSides: string;
    catDrinks: string;
    searchPlaceholder: string;
    customize: string;
    addToBag: string;
    added: string;
    noMatchPrefix: string;
    resetFilters: string;
  };
  modal: {
    pattyStack: string;
    cheese: string;
    addExtras: string;
    kitchenNote: string;
    notePlaceholder: string;
    addForTotal: (priceStr: string) => string;
  };
  cart: {
    title: string;
    emptyTitle: string;
    emptySub: string;
    browseMenu: string;
    remove: string;
    notePrefix: string;
    subtotal: string;
    delivery: string;
    free: string;
    taxLabel: string;
    total: string;
    pickup: string;
    deliveryMethod: string;
    noKitchenPinned: string;
    addLocMap: string;
    changeOnMap: string;
    deliveryAddress: string;
    deliveryPlaceholder: string;
    yourName: string;
    namePlaceholder: string;
    phone: string;
    phonePlaceholder: string;
    placeOrder: string;
    orderConfirmed: string;
    orderNumber: (num: string) => string;
    thanksPrefix: string;
    thanksSuffix: string;
    methodLabel: string;
    methodPickup: string;
    methodDelivery: string;
    locationLabel: string;
    totalPaid: string;
    startAnother: string;
    defaultKitchen: string;
    addedToast: (name: string) => string;
    addedQtyToast: (qty: number, name: string) => string;
    orDivider: string;
    orderViaWhatsapp: string;
    whatsappHint: string;
    sendReceiptWhatsapp: string;
    copyWhatsappMsg: string;
    copiedWhatsappToast: string;
  };
  validation: {
    customerName: string;
    phone: string;
    deliveryAddress: string;
  };
  location: {
    kicker: string;
    title: string;
    sub: string;
    quotaStrong: string;
    quotaText: string;
    quotaLink: string;
    findAddrLabel: string;
    acPlaceholder: string;
    branchLabel: string;
    branchPlaceholder: string;
    hoursLabel: string;
    hoursDefault: string;
    whatsappLabel: string;
    whatsappPlaceholder: string;
    selectedPinLabel: string;
    pinPrompt: string;
    useMyLocation: string;
    saveLocation: string;
    emptyLocNote: string;
    activeKicker: string;
    centerOnMap: string;
    getDirections: string;
    selectBtn: string;
    activeBtn: string;
    removeBtn: string;
    mapTosPrefix: string;
    mapTosLink: string;
    statusSelectFirst: string;
    statusSaved: (name: string) => string;
    statusGeoUnsupported: string;
    statusLocating: string;
    statusGeoPinned: string;
    statusGeoErr: string;
    statusNoCoords: string;
    statusFound: string;
    statusPlaceErr: string;
    statusMapPinned: string;
    statusMapUnavailable: string;
    defaultBranchName: string;
    pinnedCoords: (lat: string, lng: string) => string;
    currentCoords: (lat: string, lng: string) => string;
  };
  drawer: {
    story: string;
    fullMenu: string;
    burgers: string;
    sides: string;
    drinks: string;
    addLocation: string;
    openBag: string;
  };
  chat: {
    title: string;
    welcome: string;
    placeholder: string;
    send: string;
    quick1: string;
    quick2: string;
    quick3: string;
    botBestSeller: string;
    botLocationActive: (name: string, addr: string) => string;
    botLocationNone: string;
    botPlant: string;
    botDefault: string;
  };
  footer: {
    story: string;
    location: string;
    copy: string;
  };
}

export const TRANSLATIONS: Record<Lang, SiteCopy> = {
  fr: {
    brandCountry: 'Maroc',
    nav: {
      burgers: 'BURGERS',
      sides: 'SIDES',
      drinks: 'BOISSONS',
      location: 'ADRESSES',
      orderNow: 'COMMANDER',
      bag: (n) => `PANIER · ${n}`,
      openMenu: 'Ouvrir le menu',
      searchMenu: 'Rechercher au menu',
    },
    story: {
      s1Eyebrow: 'SECTION 1 — LE BURGER',
      s1TitleHtml: 'Des burgers,<br>montés couche<br>par couche.',
      s1Order: 'COMMANDER',
      s1bTitleHtml: 'Smashed<br>à la minute.',
      s1bBodyHtml:
        'Bœuf frais 100% halal,<br>ingrédients sélectionnés<br>et saisis sur plaque chaude<br>pour un goût intense.',
      s2Eyebrow: 'SECTION 2 — LA RECETTE',
      s2Title: 'Du goût à chaque étage.',
      labels: ['PAIN BRIOCHÉ', 'SAUCE MAISON', 'DOUBLE SMASH', 'CORNICHONS'],
      s3TitleHtml: 'Un burger pour<br>chaque envie.',
      s3Sub: 'La carte maison — Maroc.',
      s3Menu: 'VOIR LA CARTE',
      tags: ['CLASSIQUE', 'BŒUF FUMÉ', 'TRUFFE', 'POULET', 'PIQUANT', 'JARDIN'],
    },
    menu: {
      kicker: 'AU MAROC · EN DIRECT DU GRILL',
      title: 'Composez Votre Commande.',
      sub: 'Choisissez un smash burger M-One pour personnaliser les steaks, le fromage et nos sauces maison — prix en dirhams (DH).',
      viewBag: (n) => `VOIR LE PANIER (${n})`,
      catAll: 'Toute la carte',
      catBurgers: 'Burgers',
      catSides: 'Accompagnements',
      catDrinks: 'Boissons',
      searchPlaceholder: 'Rechercher harissa, truffe, frites...',
      customize: 'Personnaliser',
      addToBag: 'Ajouter',
      added: 'Ajouté ✓',
      noMatchPrefix: 'Aucun plat ne correspond à',
      resetFilters: 'Réinitialiser',
    },
    modal: {
      pattyStack: 'Nombre de Steaks',
      cheese: 'Fromage',
      addExtras: 'Suppléments',
      kitchenNote: 'Note pour la cuisine',
      notePlaceholder: 'Sans oignons, bien saisi...',
      addForTotal: (p) => `Ajouter au panier · ${p}`,
    },
    cart: {
      title: 'Votre Panier',
      emptyTitle: 'Votre panier est vide.',
      emptySub: 'Commencez par un smash burger signature ou ajoutez nos frites et milkshakes.',
      browseMenu: 'Parcourir la carte →',
      remove: 'Retirer',
      notePrefix: 'Note',
      subtotal: 'Sous-total',
      delivery: 'Livraison',
      free: 'Gratuite',
      taxLabel: 'TVA estimée (10%)',
      total: 'Total',
      pickup: 'Retrait Cuisine',
      deliveryMethod: 'Livraison',
      noKitchenPinned: 'Aucune cuisine épinglée — ajoutez votre restaurant sur la carte.',
      addLocMap: 'Ajouter sur la carte →',
      changeOnMap: 'Changer sur la carte',
      deliveryAddress: 'Adresse de livraison (Maroc)',
      deliveryPlaceholder: 'Bd d’Anfa, Casablanca...',
      yourName: 'Nom complet',
      namePlaceholder: 'Yassine El Amrani',
      phone: 'Téléphone',
      phonePlaceholder: '+212 6 12 34 56 78',
      placeOrder: 'Valider la commande',
      orderConfirmed: 'COMMANDE CONFIRMÉE',
      orderNumber: (n) => `Commande #${n}`,
      thanksPrefix: 'Merci,',
      thanksSuffix: 'Votre commande M-One Burgers Maroc est en préparation sur le grill.',
      methodLabel: 'Mode',
      methodPickup: 'Retrait sur place',
      methodDelivery: 'Livraison coursier',
      locationLabel: 'Adresse',
      totalPaid: 'Total à régler',
      startAnother: 'Nouvelle commande',
      defaultKitchen: 'Comptoir M-One Maroc',
      addedToast: (name) => `${name} ajouté au panier`,
      addedQtyToast: (q, name) => `${q} × ${name} ajouté au panier`,
      orDivider: 'ou commander en un clic',
      orderViaWhatsapp: 'Commander via WhatsApp',
      whatsappHint: 'Ouvre WhatsApp avec votre panier pré-rempli en DH.',
      sendReceiptWhatsapp: 'Envoyer la commande sur WhatsApp',
      copyWhatsappMsg: 'Copier le récapitulatif',
      copiedWhatsappToast: 'Récapitulatif WhatsApp copié !',
    },
    validation: {
      customerName: 'Veuillez saisir votre nom complet.',
      phone: 'Veuillez saisir un numéro de téléphone valide.',
      deliveryAddress: 'Veuillez indiquer votre adresse de livraison au Maroc.',
    },
    location: {
      kicker: 'IMPLANTATION AU MAROC',
      title: 'Ajoutez Votre Restaurant.',
      sub: 'Recherchez une adresse au Maroc (Casablanca, Rabat, Marrakech, Tanger...), utilisez votre GPS ou cliquez sur la carte pour épingler votre cuisine M-One Burgers.',
      quotaStrong: 'Quota d’aperçu Google Maps atteint :',
      quotaText: 'Le quota partagé du projet démo est plein. Vos coordonnées enregistrées restent actives pour les retraits.',
      quotaLink: 'Connecter votre propre clé Maps →',
      findAddrLabel: '1. Rechercher une adresse au Maroc',
      acPlaceholder: 'Rechercher un quartier ou une rue au Maroc...',
      branchLabel: '2. Nom du point de vente',
      branchPlaceholder: 'ex. M-One Burgers — Maarif Casablanca',
      hoursLabel: 'Horaires d’ouverture',
      hoursDefault: 'Tous les jours 11:30 – 00:00',
      whatsappLabel: 'Numéro WhatsApp (optionnel)',
      whatsappPlaceholder: '+212 6 61 11 22 33',
      selectedPinLabel: 'Point sélectionné',
      pinPrompt: 'Recherchez une adresse ci-dessus, cliquez sur la carte ou utilisez votre position.',
      useMyLocation: 'Ma position GPS',
      saveLocation: 'Enregistrer le restaurant',
      emptyLocNote: 'Aucun restaurant épinglé pour le moment. Utilisez la recherche ou cliquez sur la carte du Maroc.',
      activeKicker: 'CUISINE ACTIVE (RETRAIT)',
      centerOnMap: 'Centrer la carte',
      getDirections: 'Itinéraire',
      selectBtn: 'Choisir',
      activeBtn: 'Actif',
      removeBtn: 'Supprimer',
      mapTosPrefix: 'Cliquez n’importe où sur la carte pour poser un repère. Propulsé par Google Maps Platform —',
      mapTosLink: 'Conditions d’utilisation',
      statusSelectFirst: 'Sélectionnez d’abord un lieu ou cliquez sur la carte.',
      statusSaved: (name) => `« ${name} » enregistré comme restaurant actif.`,
      statusGeoUnsupported: 'La géolocalisation n’est pas prise en charge par ce navigateur.',
      statusLocating: 'Localisation en cours...',
      statusGeoPinned: 'Position trouvée. Saisissez le nom et enregistrez.',
      statusGeoErr: 'Position inaccessible. Cliquez sur la carte ou recherchez une adresse.',
      statusNoCoords: 'Aucune coordonnée renvoyée pour ce lieu.',
      statusFound: 'Adresse trouvée. Cliquez sur « Enregistrer le restaurant ».',
      statusPlaceErr: 'Impossible de charger les détails. Cliquez directement sur la carte.',
      statusMapPinned: 'Repère placé sur la carte. Saisissez le nom et enregistrez.',
      statusMapUnavailable: 'Aperçu de la carte indisponible sans clé Maps active.',
      defaultBranchName: 'M-One Burgers — Maroc',
      pinnedCoords: (lat, lng) => `Coordonnées épinglées (${lat}, ${lng})`,
      currentCoords: (lat, lng) => `Position actuelle (${lat}, ${lng})`,
    },
    drawer: {
      story: 'L’Histoire Smash',
      fullMenu: 'Toute la Carte',
      burgers: 'Burgers Signature',
      sides: 'Accompagnements',
      drinks: 'Milkshakes & Boissons',
      addLocation: 'Ajouter un Restaurant',
      openBag: 'Ouvrir le Panier',
    },
    chat: {
      title: 'Conciergerie M-One Maroc',
      welcome: 'Bienvenue chez M-One Burgers Maroc ! Posez vos questions sur nos burgers halal, nos prix en DH ou l’ajout de votre restaurant.',
      placeholder: 'Votre question (menu, DH, livraison)...',
      send: 'Envoyer',
      quick1: 'Meilleur burger ?',
      quick2: 'Où êtes-vous ?',
      quick3: 'Option végétarienne ?',
      botBestSeller:
        'Nos favoris au Maroc sont l’Atlas Harissa Smash (82 DH) et le Black Truffle Stack (92 DH), accompagnés des Frites Cheddar & Bœuf Fumé (42 DH).',
      botLocationActive: (name, addr) =>
        `Votre cuisine active est « ${name} » à ${addr}. Descendez à la section Localisation pour l’itinéraire ou ajouter une autre ville.`,
      botLocationNone:
        'Vous pouvez rechercher ou cliquer sur la carte du Maroc ci-dessous pour épingler votre restaurant M-One Burgers.',
      botPlant:
        'Essayez le Charred Garden Stack (68 DH) avec galette végétale grillée et sauce aux herbes. Tous nos burgers sont 100% halal.',
      botDefault:
        'Bœuf frais 100% halal smashé à la commande. Touchez n’importe quelle carte pour personnaliser ou épinglez votre restaurant sur la carte du Maroc.',
    },
    footer: {
      story: 'L’HISTOIRE',
      location: 'CARTE & RESTAURANTS',
      copy: 'Saisi frais chaque jour au Maroc · Prix en DH.',
    },
  },
  ar: {
    brandCountry: 'المغرب',
    nav: {
      burgers: 'البرغر',
      sides: 'المقبلات',
      drinks: 'المشروبات',
      location: 'الموقع',
      orderNow: 'اطلب الآن',
      bag: (n) => `السلة · ${n}`,
      openMenu: 'افتح القائمة',
      searchMenu: 'ابحث في القائمة',
    },
    story: {
      s1Eyebrow: 'القسم 1 — البرغر',
      s1TitleHtml: 'برغر سماش،<br>طبقة تلو<br>أخرى.',
      s1Order: 'اطلب الآن',
      s1bTitleHtml: 'محضّر طازجاً<br>عند الطلب.',
      s1bBodyHtml:
        'لحم بقري حلال 100%،<br>مكونات طازجة ومشوية<br>على الصاج الساخن<br>لأغنى نكهة في كل قضمة.',
      s2Eyebrow: 'القسم 2 — التحضير',
      s2Title: 'نكهة في كل طبقة.',
      labels: ['خبز البريوش', 'صلصة الدار', 'سماش مزدوج', 'مخلل مقرمش'],
      s3TitleHtml: 'برغر لكل<br>رغبة وذوق.',
      s3Sub: 'قائمة الدار — المغرب.',
      s3Menu: 'اكتشف القائمة',
      tags: ['كلاسيك', 'لحم مدخن', 'كمأة', 'دجاج', 'حار', 'نباتي'],
    },
    menu: {
      kicker: 'المغرب · طازج من الشواية',
      title: 'كوّن طلبك الآن.',
      sub: 'اختر برغر M-One المفضل لديك وخصص عدد الشرائح والجبن والصلصات — الأسعار بالدرهم المغربي (DH).',
      viewBag: (n) => `عرض السلة (${n})`,
      catAll: 'جميع الأطباق',
      catBurgers: 'البرغر',
      catSides: 'المقبلات',
      catDrinks: 'المشروبات',
      searchPlaceholder: 'ابحث عن هريسة، كمأة، بطاطس...',
      customize: 'تخصيص',
      addToBag: 'أضف للسلة',
      added: 'تمت الإضافة ✓',
      noMatchPrefix: 'لا توجد وجبات مطابقة لـ',
      resetFilters: 'إعادة ضبط',
    },
    modal: {
      pattyStack: 'حجم الشرائح',
      cheese: 'الجبن',
      addExtras: 'إضافات',
      kitchenNote: 'ملاحظة للمطبخ',
      notePlaceholder: 'بدون بصل، تحمير إضافي...',
      addForTotal: (p) => `أضف إلى السلة · ${p}`,
    },
    cart: {
      title: 'سلة طلبك',
      emptyTitle: 'سلتك فارغة حالياً.',
      emptySub: 'ابدأ ببرغر سماش مميز أو أضف البطاطس المقرمشة والميلك شيك.',
      browseMenu: 'تصفح القائمة ←',
      remove: 'حذف',
      notePrefix: 'ملاحظة',
      subtotal: 'المجموع الفرعي',
      delivery: 'التوصيل',
      free: 'مجاني',
      taxLabel: 'الضريبة المقدرة (10%)',
      total: 'المجموع الكلي',
      pickup: 'استلام من المطعم',
      deliveryMethod: 'توصيل',
      noKitchenPinned: 'لم يتم تحديد مطعم بعد — ثبّت موقع مطعمك على الخريطة.',
      addLocMap: 'أضف الموقع على الخريطة ←',
      changeOnMap: 'تغيير على الخريطة',
      deliveryAddress: 'عنوان التوصيل (المغرب)',
      deliveryPlaceholder: 'شارع أنفا، الدار البيضاء...',
      yourName: 'الاسم الكامل',
      namePlaceholder: 'ياسين العمراني',
      phone: 'رقم الهاتف',
      phonePlaceholder: '+212 6 12 34 56 78',
      placeOrder: 'تأكيد الطلب',
      orderConfirmed: 'تم تأكيد الطلب',
      orderNumber: (n) => `طلب رقم #${n}`,
      thanksPrefix: 'شكراً لك،',
      thanksSuffix: 'طلبك من M-One Burgers المغرب قيد التحضير الآن على الشواية.',
      methodLabel: 'الطريقة',
      methodPickup: 'استلام من المطبخ',
      methodDelivery: 'توصيل للمنزل',
      locationLabel: 'الموقع',
      totalPaid: 'المبلغ الإجمالي',
      startAnother: 'طلب جديد',
      defaultKitchen: 'مطبخ M-One المغرب',
      addedToast: (name) => `تمت إضافة ${name} إلى السلة`,
      addedQtyToast: (q, name) => `تمت إضافة ${q} × ${name} إلى السلة`,
      orDivider: 'أو اطلب مباشرة',
      orderViaWhatsapp: 'الطلب عبر واتساب',
      whatsappHint: 'يفتح واتساب مع تفاصيل طلبك بالدرهم المغربي جاهزة للإرسال.',
      sendReceiptWhatsapp: 'إرسال الطلب عبر واتساب',
      copyWhatsappMsg: 'نسخ تفاصيل الطلب',
      copiedWhatsappToast: 'تم نسخ رسالة الطلب لواتساب!',
    },
    validation: {
      customerName: 'يرجى إدخال الاسم الكامل.',
      phone: 'يرجى إدخال رقم هاتف صحيح.',
      deliveryAddress: 'يرجى إدخال عنوان التوصيل في المغرب.',
    },
    location: {
      kicker: 'تحديد الموقع في المغرب',
      title: 'أضف موقع مطعمك.',
      sub: 'ابحث عن عنوان في المغرب (الدار البيضاء، الرباط، مراكش، طنجة...) أو استخدم موقعك الحالي أو انقر على الخريطة لتثبيت فرع M-One Burgers.',
      quotaStrong: 'تم بلوغ حصة معاينة خرائط جوجل:',
      quotaText: 'الحصة التجريبية المشتركة ممتلئة حالياً. الإحداثيات المحفوظة ما زالت تعمل لطلبات الاستلام.',
      quotaLink: 'ربط مفتاح خرائط خاص بك ←',
      findAddrLabel: '1. ابحث عن العنوان في المغرب',
      acPlaceholder: 'ابحث عن حي أو شارع في المغرب...',
      branchLabel: '2. اسم الفرع / المطعم',
      branchPlaceholder: 'مثال: M-One Burgers — المعاريف الدار البيضاء',
      hoursLabel: 'ساعات العمل',
      hoursDefault: 'يومياً 11:30 – 00:00',
      whatsappLabel: 'رقم واتساب للمطعم (اختياري)',
      whatsappPlaceholder: '+212 6 61 11 22 33',
      selectedPinLabel: 'الدبوس المحدد',
      pinPrompt: 'ابحث عن عنوان أعلاه، انقر على الخريطة أو استخدم موقعك الحالي.',
      useMyLocation: 'موقعي الحالي',
      saveLocation: 'حفظ موقع المطعم',
      emptyLocNote: 'لا يوجد موقع مثبت بعد. استخدم البحث أو انقر على خريطة المغرب لإضافة فرعك.',
      activeKicker: 'المطعم النشط للاستلام',
      centerOnMap: 'توسيط الخريطة',
      getDirections: 'الاتجاهات',
      selectBtn: 'تحديد',
      activeBtn: 'نشط',
      removeBtn: 'إزالة',
      mapTosPrefix: 'انقر في أي مكان على الخريطة لوضع دبوس المطعم. بدعم من Google Maps Platform —',
      mapTosLink: 'شروط الخدمة',
      statusSelectFirst: 'اختر مكاناً أو انقر على الخريطة أولاً.',
      statusSaved: (name) => `تم حفظ "${name}" كموقع مطعمك النشط.`,
      statusGeoUnsupported: 'تحديد الموقع الجغرافي غير مدعوم في هذا المتصفح.',
      statusLocating: 'جاري تحديد موقعك الحالي...',
      statusGeoPinned: 'تم تحديد الموقع. أدخل اسم الفرع ثم احفظ.',
      statusGeoErr: 'تعذر الوصول للموقع. انقر على الخريطة أو ابحث عن عنوان.',
      statusNoCoords: 'لم يتم العثور على إحداثيات لهذا المكان.',
      statusFound: 'تم العثور على العنوان. انقر على "حفظ موقع المطعم".',
      statusPlaceErr: 'تعذر جلب التفاصيل حالياً. انقر مباشرة على الخريطة.',
      statusMapPinned: 'تم تثبيت النقطة على الخريطة. أدخل اسم الفرع ثم احفظ.',
      statusMapUnavailable: 'معاينة الخريطة غير متوفرة بدون مفتاح نشط.',
      defaultBranchName: 'M-One Burgers — المغرب',
      pinnedCoords: (lat, lng) => `إحداثيات مثبتة (${lat}, ${lng})`,
      currentCoords: (lat, lng) => `الموقع الحالي (${lat}, ${lng})`,
    },
    drawer: {
      story: 'قصة السماش',
      fullMenu: 'القائمة الكاملة',
      burgers: 'البرغر المميز',
      sides: 'المقبلات',
      drinks: 'المشروبات والميلك شيك',
      addLocation: 'أضف موقع المطعم',
      openBag: 'افتح السلة',
    },
    chat: {
      title: 'مساعد مطبخ M-One المغرب',
      welcome: 'مرحباً بكم في M-One Burgers المغرب! اسأل عن وجباتنا الحلال، الأسعار بالدرهم، أو كيفية تثبيت موقع مطعمك.',
      placeholder: 'اسأل عن البرغر أو التوصيل...',
      send: 'إرسال',
      quick1: 'الأكثر مبيعاً؟',
      quick2: 'أين الموقع؟',
      quick3: 'خيار نباتي؟',
      botBestSeller:
        'الأكثر طلباً في المغرب هما Atlas Harissa Smash (82 د.م.) و Black Truffle Stack (92 د.م.) مع بطاطس الشيدر واللحم المدخن (42 د.م.).',
      botLocationActive: (name, addr) =>
        `المطعم النشط هو "${name}" في ${addr}. انتقل لقسم الخريطة بالأسفل للاتجاهات أو إضافة فرع جديد.`,
      botLocationNone:
        'يمكنك البحث أو النقر على خريطة المغرب بالأسفل لتثبيت موقع مطعم M-One Burgers الخاص بك.',
      botPlant:
        'جرّب Charred Garden Stack (68 د.م.) بشريحة نباتية مشوية وصلصة الأعشاب. جميع لحومنا حلال 100%.',
      botDefault:
        'لحم بقري حلال 100% يُحضّر طازجاً عند الطلب. اضغط على أي وجبة للتخصيص أو ثبّت موقع مطعمك على خريطة المغرب.',
    },
    footer: {
      story: 'القصة',
      location: 'خريطة المطاعم',
      copy: 'يُحضّر طازجاً كل يوم في المغرب · الأسعار بالدرهم.',
    },
  },
  en: {
    brandCountry: 'Morocco',
    nav: {
      burgers: 'BURGERS',
      sides: 'SIDES',
      drinks: 'DRINKS',
      location: 'LOCATION',
      orderNow: 'ORDER NOW',
      bag: (n) => `BAG · ${n}`,
      openMenu: 'Open menu',
      searchMenu: 'Search menu',
    },
    story: {
      s1Eyebrow: 'SECTION 1 — THE BURGER',
      s1TitleHtml: 'Burgers,<br>stacked one<br>layer at a time.',
      s1Order: 'ORDER NOW',
      s1bTitleHtml: 'Smashed<br>to order.',
      s1bBodyHtml:
        '100% Halal fresh beef,<br>real Moroccan & house ingredients,<br>smash-seared on the flat-top<br>for flavour in every bite.',
      s2Eyebrow: 'SECTION 2 — THE BUILD',
      s2Title: 'Flavour in every layer.',
      labels: ['BRIOCHE', 'HOUSE SAUCE', 'DOUBLE SMASH', 'PICKLES'],
      s3TitleHtml: 'A burger for<br>every craving.',
      s3Sub: 'The house menu — Morocco.',
      s3Menu: 'SEE THE MENU',
      tags: ['CLASSIC', 'SMOKED BEEF', 'TRUFFLE', 'CHICKEN', 'FIRE', 'GARDEN'],
    },
    menu: {
      kicker: 'MOROCCO · FRESH OFF THE FLAT-TOP',
      title: 'Build Your Order.',
      sub: 'Select any M-One smash burger to customize patty stacks, cheese, and house sauces — all priced in Moroccan Dirhams (DH).',
      viewBag: (n) => `VIEW BAG (${n})`,
      catAll: 'All Items',
      catBurgers: 'Burgers',
      catSides: 'Sides',
      catDrinks: 'Drinks',
      searchPlaceholder: 'Search harissa, truffle, fries...',
      customize: 'Customize',
      addToBag: 'Add to Bag',
      added: 'Added ✓',
      noMatchPrefix: 'No menu items matched',
      resetFilters: 'Reset Filters',
    },
    modal: {
      pattyStack: 'Patty Stack',
      cheese: 'Cheese',
      addExtras: 'Add Extras',
      kitchenNote: 'Kitchen Note',
      notePlaceholder: 'No onions, extra crispy...',
      addForTotal: (p) => `Add to Bag · ${p}`,
    },
    cart: {
      title: 'Your Order Bag',
      emptyTitle: 'Your bag is currently empty.',
      emptySub: 'Start with a signature smash burger or explore crispy sides and shakes.',
      browseMenu: 'Browse Burger Menu →',
      remove: 'Remove',
      notePrefix: 'Note',
      subtotal: 'Subtotal',
      delivery: 'Delivery',
      free: 'Free',
      taxLabel: 'Estimated TVA (10%)',
      total: 'Total',
      pickup: 'Kitchen Pickup',
      deliveryMethod: 'Delivery',
      noKitchenPinned: 'No kitchen pinned yet — set your Morocco restaurant location on the map.',
      addLocMap: 'Add Location on Map →',
      changeOnMap: 'Change on Map',
      deliveryAddress: 'Delivery Street Address (Morocco)',
      deliveryPlaceholder: 'Bd d’Anfa, Casablanca...',
      yourName: 'Your Name',
      namePlaceholder: 'Yassine El Amrani',
      phone: 'Phone Number',
      phonePlaceholder: '+212 6 12 34 56 78',
      placeOrder: 'Place Order',
      orderConfirmed: 'ORDER CONFIRMED',
      orderNumber: (n) => `Order #${n}`,
      thanksPrefix: 'Thanks,',
      thanksSuffix: 'Your M-One Burgers Morocco order is firing on the griddle now.',
      methodLabel: 'Method',
      methodPickup: 'Kitchen Pickup',
      methodDelivery: 'Courier Delivery',
      locationLabel: 'Location',
      totalPaid: 'Total Due',
      startAnother: 'Start Another Order',
      defaultKitchen: 'M-One Morocco Counter',
      addedToast: (name) => `Added ${name} to your bag`,
      addedQtyToast: (q, name) => `Added ${q} × ${name} to bag`,
      orDivider: 'or send directly',
      orderViaWhatsapp: 'Order via WhatsApp',
      whatsappHint: 'Opens WhatsApp with your itemized order and DH total pre-filled.',
      sendReceiptWhatsapp: 'Send Order on WhatsApp',
      copyWhatsappMsg: 'Copy Order Message',
      copiedWhatsappToast: 'WhatsApp order summary copied!',
    },
    validation: {
      customerName: 'Please enter your full name.',
      phone: 'Please enter a valid phone number.',
      deliveryAddress: 'Please enter a delivery street address in Morocco.',
    },
    location: {
      kicker: 'MOROCCO STOREFRONT',
      title: 'Add Your Restaurant Location.',
      sub: 'Search an address in Morocco (Casablanca, Rabat, Marrakech, Tangier...), use your GPS position, or click directly on the map to pin your M-One Burgers kitchen.',
      quotaStrong: 'Google Maps preview quota reached:',
      quotaText: 'The shared demo project quota is currently full. Saved coordinates still work for pickup orders.',
      quotaLink: 'Learn how to connect your own Maps key →',
      findAddrLabel: '1. Find Address in Morocco',
      acPlaceholder: 'Search street or neighborhood in Morocco...',
      branchLabel: '2. Branch / Kitchen Name',
      branchPlaceholder: 'e.g. M-One Burgers — Maarif Casablanca',
      hoursLabel: 'Kitchen Hours',
      hoursDefault: 'Daily 11:30 – 00:00',
      whatsappLabel: 'Restaurant WhatsApp (optional)',
      whatsappPlaceholder: '+212 6 61 11 22 33',
      selectedPinLabel: 'Selected Pin',
      pinPrompt: 'Search an address above, click anywhere on the map, or use your current location.',
      useMyLocation: 'Use My Location',
      saveLocation: 'Save Restaurant Location',
      emptyLocNote: 'No restaurant location pinned yet. Use the search box or click the Morocco map to add your storefront.',
      activeKicker: 'ACTIVE PICKUP KITCHEN',
      centerOnMap: 'Center on Map',
      getDirections: 'Get Directions',
      selectBtn: 'Select',
      activeBtn: 'Active',
      removeBtn: 'Remove',
      mapTosPrefix: 'Click anywhere on the map to drop a kitchen pin. Powered by Google Maps Platform —',
      mapTosLink: 'Terms of Service',
      statusSelectFirst: 'Select a place or click on the map first.',
      statusSaved: (name) => `Saved "${name}" as your active restaurant location.`,
      statusGeoUnsupported: 'Geolocation is not supported by this browser.',
      statusLocating: 'Locating your current position...',
      statusGeoPinned: 'Position pinned. Enter a branch name and click Save Location.',
      statusGeoErr: 'Could not access current location. Click on the map or search an address instead.',
      statusNoCoords: 'No coordinates returned for that place.',
      statusFound: 'Address found. Click "Save Restaurant Location" to pin it.',
      statusPlaceErr: 'Unable to fetch place details right now. Try clicking on the map to pin coordinates.',
      statusMapPinned: 'Pin dropped on map. Enter a branch name and click Save Location.',
      statusMapUnavailable: 'Map preview unavailable without an active Maps API key. Saved coordinates still work for pickup orders.',
      defaultBranchName: 'M-One Burgers — Morocco',
      pinnedCoords: (lat, lng) => `Pinned coordinates (${lat}, ${lng})`,
      currentCoords: (lat, lng) => `Current coordinates (${lat}, ${lng})`,
    },
    drawer: {
      story: 'The Smash Story',
      fullMenu: 'Full Menu',
      burgers: 'Signature Burgers',
      sides: 'Crispy Sides',
      drinks: 'Shakes & Craft Drinks',
      addLocation: 'Add Restaurant Location',
      openBag: 'Open Order Bag',
    },
    chat: {
      title: 'M-One Morocco Concierge',
      welcome: 'Welcome to M-One Burgers Morocco! Ask about our 100% halal smash burgers, prices in DH, or how to pin your restaurant location.',
      placeholder: 'Ask about burgers, DH prices, or pickup...',
      send: 'Send',
      quick1: 'Best seller?',
      quick2: 'Location?',
      quick3: 'Plant-based?',
      botBestSeller:
        'Our Atlas Harissa Smash (82 DH) and Black Truffle Stack (92 DH) are Morocco favorites — paired with Loaded Cheddar & Smoked Beef Fries (42 DH).',
      botLocationActive: (name, addr) =>
        `Our active kitchen is "${name}" at ${addr}. Scroll to the Location section below for directions or to add another branch.`,
      botLocationNone:
        'You can pin or search your M-One Burgers restaurant location across Morocco directly in the Location Map section below.',
      botPlant:
        'Try the Charred Garden Stack (68 DH) with plant-based patty and dill-herb sauce. All meat items are 100% Halal.',
      botDefault:
        'Fresh 100% Halal beef is smashed to order every day. Tap any meal card below to customize or pin your restaurant on the Morocco map.',
    },
    footer: {
      story: 'THE STORY',
      location: 'LOCATION MAP',
      copy: 'Crafted fresh off the flat-top in Morocco · Prices in DH.',
    },
  },
};
