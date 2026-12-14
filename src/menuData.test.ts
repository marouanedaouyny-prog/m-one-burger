import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { formatDh, TRANSLATIONS } from './i18n';
import {
  DEFAULT_RESTAURANT_WHATSAPP,
  MENU_ITEMS,
  addItemToCart,
  buildCartId,
  buildWhatsAppOrderMessage,
  buildWhatsAppOrderUrl,
  calculateCartTotals,
  filterMenuItems,
  normalizeWhatsAppPhone,
  removeCartItem,
  updateCartQuantity,
  upsertRestaurantLocation,
  removeRestaurantLocationById,
  validateCheckoutForm,
} from './menuData';

test('all 14 menu items have real generated image files on disk', () => {
  assert.equal(MENU_ITEMS.length, 14);
  const burgers = filterMenuItems(MENU_ITEMS, 'burgers', '');
  assert.equal(burgers.length, 8);

  for (const item of MENU_ITEMS) {
    assert.ok(item.image.startsWith('/src/assets/images/'), `Expected generated image for ${item.id}`);
    const diskPath = path.resolve(process.cwd(), item.image.slice(1));
    assert.ok(fs.existsSync(diskPath), `Missing image file on disk: ${diskPath}`);
  }
});

test('filterMenuItems filters across FR, AR, and EN queries', () => {
  const truffle = filterMenuItems(MENU_ITEMS, 'all', 'truffle');
  assert.equal(truffle.length, 1);
  assert.equal(truffle[0].id, 'truffle');

  const harissaAr = filterMenuItems(MENU_ITEMS, 'burgers', 'هريسة');
  assert.equal(harissaAr.length, 1);
  assert.equal(harissaAr[0].id, 'atlas-harissa');

  const figFr = filterMenuItems(MENU_ITEMS, 'burgers', 'chèvre');
  assert.equal(figFr.length, 1);
  assert.equal(figFr[0].id, 'marrakech-melt');

  const drinks = filterMenuItems(MENU_ITEMS, 'drinks', 'caramel');
  assert.equal(drinks.length, 1);
  assert.equal(drinks[0].id, 'caramel-shake');
});

test('formatDh formats prices in DH for FR/EN and Arabic dirham label for AR', () => {
  assert.equal(formatDh(69, 'fr'), '69 DH');
  assert.equal(formatDh(82.5, 'en'), '82.50 DH');
  assert.equal(formatDh(69, 'ar'), '69 د.م.');
});

test('cart operations merge matching configurations and calculate MAD (DH) totals accurately', () => {
  const id1 = buildCartId('classic', 'Double Smash', 'Aged Cheddar', ['Crispy Smoked Beef']);
  let cart = addItemToCart([], {
    cartId: id1,
    itemId: 'classic',
    name: 'M-One Classic Smash',
    unitPrice: 83,
    quantity: 1,
    pattyLabel: 'Double Smash',
    cheeseLabel: 'Aged Cheddar',
    extras: ['Crispy Smoked Beef'],
  });

  cart = addItemToCart(cart, {
    cartId: id1,
    itemId: 'classic',
    name: 'M-One Classic Smash',
    unitPrice: 83,
    quantity: 1,
    pattyLabel: 'Double Smash',
    cheeseLabel: 'Aged Cheddar',
    extras: ['Crispy Smoked Beef'],
  });
  assert.equal(cart.length, 1);
  assert.equal(cart[0].quantity, 2);

  const pickupTotals = calculateCartTotals(cart, 'pickup');
  assert.equal(pickupTotals.itemCount, 2);
  assert.equal(pickupTotals.subtotal, 166);
  assert.equal(pickupTotals.deliveryFee, 0);
  assert.equal(pickupTotals.tax, 16.6);
  assert.equal(pickupTotals.total, 182.6);

  const deliveryTotals = calculateCartTotals(cart, 'delivery');
  assert.equal(deliveryTotals.deliveryFee, 20);
  assert.equal(deliveryTotals.total, 202.6);

  // Free delivery at 200+ DH subtotal
  cart = updateCartQuantity(cart, id1, 1); // 3 * 83 = 249 DH
  const freeDelivery = calculateCartTotals(cart, 'delivery');
  assert.equal(freeDelivery.deliveryFee, 0);

  cart = removeCartItem(cart, id1);
  assert.equal(cart.length, 0);
});

test('validateCheckoutForm rejects empty fields and requires address for delivery', () => {
  const invalidPickup = validateCheckoutForm(
    {
      fulfillment: 'pickup',
      customerName: '',
      phone: '123',
      deliveryAddress: '',
    },
    TRANSLATIONS.fr.validation
  );
  assert.equal(invalidPickup.valid, false);
  assert.ok(invalidPickup.errors.customerName);
  assert.ok(invalidPickup.errors.phone);

  const validDelivery = validateCheckoutForm({
    fulfillment: 'delivery',
    customerName: 'Yassine El Amrani',
    phone: '+212 6 12 34 56 78',
    deliveryAddress: 'Boulevard d’Anfa, Casablanca',
  });
  assert.equal(validDelivery.valid, true);
});

test('restaurant location list supports adding, updating, and removing Morocco pins', () => {
  const loc1 = {
    id: 'loc-1',
    name: 'M-One Burgers — Maarif Casablanca',
    address: 'Casablanca, Morocco',
    lat: 33.5883,
    lng: -7.6326,
  };
  let list = upsertRestaurantLocation([], loc1);
  assert.equal(list.length, 1);

  list = upsertRestaurantLocation(list, { ...loc1, name: 'M-One Burgers — Rabat Agdal' });
  assert.equal(list.length, 1);
  assert.equal(list[0].name, 'M-One Burgers — Rabat Agdal');

  list = removeRestaurantLocationById(list, 'loc-1');
  assert.equal(list.length, 0);
});

test('normalizeWhatsAppPhone handles Moroccan local and international formats', () => {
  assert.equal(normalizeWhatsAppPhone('06 12 34 56 78'), '212612345678');
  assert.equal(normalizeWhatsAppPhone('+212 6 99 88 77 66'), '212699887766');
  assert.equal(normalizeWhatsAppPhone('00212700112233'), '212700112233');
  assert.equal(normalizeWhatsAppPhone('123'), DEFAULT_RESTAURANT_WHATSAPP);
});

test('buildWhatsAppOrderMessage and buildWhatsAppOrderUrl format FR/AR/EN orders in DH', () => {
  const sampleItems = [
    {
      cartId: 'atlas-harissa|Double Smash|Cheddar||Sans oignons',
      itemId: 'atlas-harissa',
      name: 'Atlas Harissa Smash',
      unitPrice: 82,
      quantity: 2,
      pattyLabel: 'Double Smash',
      cheeseLabel: 'Cheddar Affiné',
      extras: [],
      note: 'Sans oignons',
    },
  ];
  const totals = calculateCartTotals(sampleItems, 'delivery');

  const msgFr = buildWhatsAppOrderMessage({
    lang: 'fr',
    items: sampleItems,
    fulfillment: 'delivery',
    totals,
    locationLabel: 'Bd d’Anfa, Casablanca',
    customerName: 'Yassine',
    customerPhone: '+212 6 12 34 56 78',
    orderNumber: 'M1-4521',
  });
  assert.match(msgFr, /Nouvelle Commande — M-One Burgers Maroc/);
  assert.match(msgFr, /Commande : #M1-4521/);
  assert.match(msgFr, /2× Atlas Harissa Smash/);
  assert.match(msgFr, /164 DH/);
  assert.match(msgFr, /200\.40 DH/);

  const msgAr = buildWhatsAppOrderMessage({
    lang: 'ar',
    items: sampleItems,
    fulfillment: 'pickup',
    totals: calculateCartTotals(sampleItems, 'pickup'),
    locationLabel: 'المعاريف الدار البيضاء',
  });
  assert.match(msgAr, /طلب جديد — M-One Burgers المغرب/);
  assert.match(msgAr, /2× أطلس هريسة سماش/);
  assert.match(msgAr, /د\.م\./);

  const url = buildWhatsAppOrderUrl('06 55 44 33 22', msgFr);
  assert.ok(url.startsWith('https://wa.me/212655443322?text='));
  assert.ok(decodeURIComponent(url.split('?text=')[1]).includes('M-One Burgers Maroc'));
});
