import {
  Lang,
  TRANSLATIONS,
  formatDh,
  getSavedLang,
  saveLang,
} from './i18n';
import {
  CHEESE_OPTIONS,
  CartItem,
  DEFAULT_RESTAURANT_WHATSAPP,
  EXTRA_OPTIONS,
  MENU_ITEMS,
  MenuCategory,
  MenuItem,
  PATTY_OPTIONS,
  RestaurantLocation,
  addItemToCart,
  buildCartId,
  buildWhatsAppOrderMessage,
  buildWhatsAppOrderUrl,
  calculateCartTotals,
  filterMenuItems,
  pickText,
  removeCartItem,
  updateCartQuantity,
  validateCheckoutForm,
} from './menuData';
import { LocationController, initRestaurantMap } from './mapLocation';

const CART_STORAGE_KEY = 'mone_burgers_cart_v2';

export function initStorefront(): void {
  let lang: Lang = getSavedLang();
  let cart: CartItem[] = [];
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (raw) cart = JSON.parse(raw);
  } catch {
    cart = [];
  }

  let activeCategory: 'all' | MenuCategory = 'all';
  let searchQuery = '';
  let fulfillment: 'pickup' | 'delivery' = 'pickup';
  let confirmedOrder: {
    orderNumber: string;
    total: number;
    fulfillment: 'pickup' | 'delivery';
    locationLabel: string;
    customerName: string;
    customerPhone: string;
    items: CartItem[];
    totals: { subtotal: number; deliveryFee: number; tax: number; total: number };
    restaurantPhone?: string;
  } | null = null;

  // DOM Elements
  const navOrderBtn = document.getElementById('nav-order') as HTMLButtonElement | null;
  const menuOpenBagBtn = document.getElementById('menu-open-bag') as HTMLButtonElement | null;
  const menuGrid = document.getElementById('menu-grid') as HTMLElement | null;
  const menuSearch = document.getElementById('menu-search') as HTMLInputElement | null;
  const filterBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-cat]'));
  const langBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-set-lang]'));

  const cartDrawer = document.getElementById('cart-drawer') as HTMLElement | null;
  const cartBackdrop = document.getElementById('cart-backdrop') as HTMLElement | null;
  const cartCloseBtn = document.getElementById('cart-close') as HTMLButtonElement | null;
  const cartItemsEl = document.getElementById('cart-items') as HTMLElement | null;
  const cartSummaryEl = document.getElementById('cart-summary') as HTMLElement | null;
  const checkoutForm = document.getElementById('checkout-form') as HTMLFormElement | null;
  const deliveryAddrGroup = document.getElementById('delivery-addr-group') as HTMLElement | null;
  const pickupLocBox = document.getElementById('pickup-loc-box') as HTMLElement | null;
  const pickupBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-fulfill]'));
  const checkoutErrEl = document.getElementById('checkout-errors') as HTMLElement | null;
  const orderReceiptEl = document.getElementById('order-receipt') as HTMLElement | null;

  const itemModal = document.getElementById('item-modal') as HTMLElement | null;
  const itemModalContent = document.getElementById('item-modal-content') as HTMLElement | null;

  const navDrawer = document.getElementById('nav-drawer') as HTMLElement | null;
  const navDrawerBackdrop = document.getElementById('nav-drawer-backdrop') as HTMLElement | null;
  const navDrawerClose = document.getElementById('nav-drawer-close') as HTMLButtonElement | null;

  const chatDrawer = document.getElementById('chat-drawer') as HTMLElement | null;
  const chatClose = document.getElementById('chat-close') as HTMLButtonElement | null;
  const chatMessages = document.getElementById('chat-messages') as HTMLElement | null;
  const chatForm = document.getElementById('chat-form') as HTMLFormElement | null;
  const chatInput = document.getElementById('chat-input') as HTMLInputElement | null;

  const toastEl = document.getElementById('store-toast') as HTMLElement | null;

  let locationController: LocationController | null = null;
  let toastTimer: number | undefined;

  function t() {
    return TRANSLATIONS[lang];
  }

  function showToast(text: string) {
    if (!toastEl) return;
    toastEl.textContent = text;
    toastEl.classList.add('is-shown');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove('is-shown');
    }, 2400);
  }

  function smoothScrollToTarget(target: number | HTMLElement) {
    const scrollFn = (window as any).__moneScrollTo;
    if (typeof scrollFn === 'function') {
      scrollFn(target);
      return;
    }
    if (typeof target === 'number') {
      window.scrollTo({ top: target, behavior: 'smooth' });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }

  function persistCart() {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage failures
    }
  }

  function updateBagBadges() {
    const copy = t();
    const totals = calculateCartTotals(cart, fulfillment);
    if (navOrderBtn) {
      navOrderBtn.textContent = totals.itemCount > 0 ? copy.nav.bag(totals.itemCount) : copy.nav.orderNow;
      navOrderBtn.setAttribute('aria-label', copy.nav.bag(totals.itemCount));
    }
    if (menuOpenBagBtn) {
      menuOpenBagBtn.textContent = copy.menu.viewBag(totals.itemCount);
    }
  }

  function setText(selector: string, val: string) {
    const el = document.querySelector(selector);
    if (el) el.textContent = val;
  }
  function setHtml(selector: string, val: string) {
    const el = document.querySelector(selector);
    if (el) el.innerHTML = val;
  }

  function applyLanguageToDOM() {
    const copy = t();
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.body.dataset.lang = lang;

    langBtns.forEach((b) => {
      const isActive = b.dataset.setLang === lang;
      b.classList.toggle('is-active', isActive);
      b.setAttribute('aria-pressed', String(isActive));
    });

    // Nav
    setText('#nav [data-jump-cat="burgers"]', copy.nav.burgers);
    setText('#nav [data-jump-cat="sides"]', copy.nav.sides);
    setText('#nav [data-jump-cat="drinks"]', copy.nav.drinks);
    setText('#nav [data-jump-id="location-section"]', copy.nav.location);
    document.getElementById('menu-btn')?.setAttribute('aria-label', copy.nav.openMenu);
    document.getElementById('search-btn')?.setAttribute('aria-label', copy.nav.searchMenu);

    // Scroll Story Copy
    setText('#s1a .eb', copy.story.s1Eyebrow);
    setHtml('#s1a h1.h', copy.story.s1TitleHtml);
    const s1Arrow = `<svg viewBox="0 0 22 12" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M0 6h20M15 1l5 5-5 5" /></svg>`;
    setHtml('#s1-order', `${copy.story.s1Order} ${s1Arrow}`);
    setHtml('#s1-order-mob', `${copy.story.s1Order} ${s1Arrow}`);
    setHtml('#s1b h2.h', copy.story.s1bTitleHtml);
    setHtml('#s1b .p', copy.story.s1bBodyHtml);
    setText('#s2t .eb', copy.story.s2Eyebrow);
    setText('#s2t .h', copy.story.s2Title);
    copy.story.labels.forEach((lbl, idx) => {
      setText(`#lab-${idx} .lab-word`, lbl);
    });
    setHtml('#s3t .h', copy.story.s3TitleHtml);
    setText('#s3t .italic-sub', copy.story.s3Sub);
    setHtml('#s3-menu', `${copy.story.s3Menu} ${s1Arrow}`);
    document.querySelectorAll('#u3 .tag .tag-word').forEach((el, idx) => {
      if (copy.story.tags[idx]) el.textContent = copy.story.tags[idx];
    });

    // Menu Section
    setText('#menu-section .store-kicker', copy.menu.kicker);
    setText('#menu-section .store-title', copy.menu.title);
    setText('#menu-section .store-sub', copy.menu.sub);
    setText('[data-cat="all"]', copy.menu.catAll);
    setText('[data-cat="burgers"]', copy.menu.catBurgers);
    setText('[data-cat="sides"]', copy.menu.catSides);
    setText('[data-cat="drinks"]', copy.menu.catDrinks);
    if (menuSearch) menuSearch.placeholder = copy.menu.searchPlaceholder;

    // Location Section
    setText('#location-section .store-kicker', copy.location.kicker);
    setText('#location-section .store-title', copy.location.title);
    setText('#location-section .store-sub', copy.location.sub);
    setText('#gmp-quota-banner strong', copy.location.quotaStrong);
    setText('#gmp-quota-banner .quota-msg', copy.location.quotaText);
    setText('#gmp-quota-banner a', copy.location.quotaLink);
    setText('#loc-addr-label', copy.location.findAddrLabel);
    setText('label[for="loc-name-input"]', copy.location.branchLabel);
    const locNameIn = document.getElementById('loc-name-input') as HTMLInputElement | null;
    if (locNameIn) locNameIn.placeholder = copy.location.branchPlaceholder;
    setText('label[for="loc-hours-input"]', copy.location.hoursLabel);
    const locHoursIn = document.getElementById('loc-hours-input') as HTMLInputElement | null;
    if (locHoursIn && !locHoursIn.dataset.edited) locHoursIn.value = copy.location.hoursDefault;
    setText('label[for="loc-wa-input"]', copy.location.whatsappLabel);
    const locWaIn = document.getElementById('loc-wa-input') as HTMLInputElement | null;
    if (locWaIn) locWaIn.placeholder = copy.location.whatsappPlaceholder;
    setText('#loc-pin-label', copy.location.selectedPinLabel);
    setText('#loc-geo-btn', copy.location.useMyLocation);
    setText('#loc-save-btn', copy.location.saveLocation);
    setText('.loc-tos-prefix', copy.location.mapTosPrefix);
    setText('.loc-tos-note a', copy.location.mapTosLink);

    // Drawers & Forms
    setText('#nav-drawer [data-jump-id="top"]', copy.drawer.story);
    setText('#nav-drawer [data-jump-cat="all"]', copy.drawer.fullMenu);
    setText('#nav-drawer [data-jump-cat="burgers"]', copy.drawer.burgers);
    setText('#nav-drawer [data-jump-cat="sides"]', copy.drawer.sides);
    setText('#nav-drawer [data-jump-cat="drinks"]', copy.drawer.drinks);
    setText('#nav-drawer [data-jump-id="location-section"]', copy.drawer.addLocation);
    setText('#drawer-open-bag', copy.drawer.openBag);

    setText('#cart-drawer .drawer-head h2', copy.cart.title);
    setText('[data-fulfill="pickup"]', copy.cart.pickup);
    setText('[data-fulfill="delivery"]', copy.cart.deliveryMethod);
    setText('label[for="co-address"]', copy.cart.deliveryAddress);
    const coAddr = document.getElementById('co-address') as HTMLInputElement | null;
    if (coAddr) coAddr.placeholder = copy.cart.deliveryPlaceholder;
    setText('label[for="co-name"]', copy.cart.yourName);
    const coName = document.getElementById('co-name') as HTMLInputElement | null;
    if (coName) coName.placeholder = copy.cart.namePlaceholder;
    setText('label[for="co-phone"]', copy.cart.phone);
    const coPhone = document.getElementById('co-phone') as HTMLInputElement | null;
    if (coPhone) coPhone.placeholder = copy.cart.phonePlaceholder;
    setText('#checkout-form button[type="submit"]', copy.cart.placeOrder);
    setText('#whatsapp-divider-label', copy.cart.orDivider);
    setText('#whatsapp-order-label', copy.cart.orderViaWhatsapp);
    setText('#whatsapp-order-hint', copy.cart.whatsappHint);

    // Chat
    setText('.chat-head strong', copy.chat.title);
    setText('#chat-welcome-msg', copy.chat.welcome);
    if (chatInput) chatInput.placeholder = copy.chat.placeholder;
    setText('#chat-send', copy.chat.send);
    const qBtns = document.querySelectorAll<HTMLButtonElement>('[data-chat-q]');
    if (qBtns[0]) {
      qBtns[0].textContent = copy.chat.quick1;
      qBtns[0].dataset.chatQ = copy.chat.quick1;
    }
    if (qBtns[1]) {
      qBtns[1].textContent = copy.chat.quick2;
      qBtns[1].dataset.chatQ = copy.chat.quick2;
    }
    if (qBtns[2]) {
      qBtns[2].textContent = copy.chat.quick3;
      qBtns[2].dataset.chatQ = copy.chat.quick3;
    }

    // Footer
    setText('#site-footer [data-jump-id="top"]', copy.footer.story);
    setText('#site-footer [data-jump-cat="burgers"]', copy.nav.burgers);
    setText('#site-footer [data-jump-cat="sides"]', copy.nav.sides);
    setText('#site-footer [data-jump-cat="drinks"]', copy.nav.drinks);
    setText('#site-footer [data-jump-id="location-section"]', copy.footer.location);
    setText('.footer-copy', copy.footer.copy);

    locationController?.setLanguage(lang);
    updateBagBadges();
    renderMenuGrid();
    renderCartDrawer();
  }

  // Track user edit on hours input
  document.getElementById('loc-hours-input')?.addEventListener('input', (e) => {
    (e.currentTarget as HTMLElement).dataset.edited = '1';
  });

  // IntersectionObserver for card entrance animations
  const cardObserver =
    typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                cardObserver?.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.1, rootMargin: '0px 0px -24px 0px' }
        )
      : null;

  function renderMenuGrid() {
    if (!menuGrid) return;
    const copy = t();
    const filtered = filterMenuItems(MENU_ITEMS, activeCategory, searchQuery);
    menuGrid.replaceChildren();

    if (!filtered.length) {
      const empty = document.createElement('div');
      empty.className = 'menu-empty';
      empty.innerHTML = `<p>${copy.menu.noMatchPrefix} "<strong></strong>".</p><button type="button" class="btn-outline-sm">${copy.menu.resetFilters}</button>`;
      empty.querySelector('strong')!.textContent = searchQuery;
      empty.querySelector('button')!.addEventListener('click', () => {
        activeCategory = 'all';
        searchQuery = '';
        if (menuSearch) menuSearch.value = '';
        updateCategoryButtons();
        renderMenuGrid();
      });
      menuGrid.appendChild(empty);
      return;
    }

    filtered.forEach((item, idx) => {
      const card = document.createElement('article');
      card.className = 'burger-card';
      card.style.transitionDelay = `${Math.min(idx * 45, 280)}ms`;
      card.dataset.itemId = item.id;

      const titleText = pickText(item.name, lang);
      const kickerText = pickText(item.kicker, lang);
      const badgeText = item.badge ? pickText(item.badge, lang) : '';
      const descText = pickText(item.description, lang);

      card.innerHTML = `
        <div class="card-media">
          <img src="${item.image}" alt="${titleText}" loading="lazy" referrerpolicy="no-referrer" />
          <div class="card-media-fallback" aria-hidden="true">M-ONE BURGERS</div>
        </div>
        <div class="card-body">
          <div class="card-meta-row">
            <span class="card-kicker">${kickerText}${badgeText ? ` · ${badgeText}` : ''}</span>
            <span class="card-cal">${item.calories}</span>
          </div>
          <h3 class="card-title">${titleText}</h3>
          <p class="card-desc">${descText}</p>
          <div class="card-footer">
            <span class="card-price">${formatDh(item.price, lang)}</span>
            <div class="card-actions">
              ${
                item.customizable
                  ? `<button type="button" class="card-custom-btn" data-custom="${item.id}">${copy.menu.customize}</button>`
                  : ''
              }
              <button type="button" class="card-add-btn" data-add="${item.id}">${copy.menu.addToBag}</button>
            </div>
          </div>
        </div>
      `;

      const img = card.querySelector('img');
      if (img) {
        img.addEventListener('error', () => {
          img.style.display = 'none';
          const fb = card.querySelector<HTMLElement>('.card-media-fallback');
          if (fb) fb.style.display = 'flex';
        });
      }

      const addBtn = card.querySelector<HTMLButtonElement>('[data-add]')!;
      addBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        quickAddItem(item, addBtn);
      });

      const customBtn = card.querySelector<HTMLButtonElement>('[data-custom]');
      if (customBtn) {
        customBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          openItemModal(item);
        });
      }

      card.addEventListener('click', () => {
        if (item.customizable) openItemModal(item);
        else quickAddItem(item, addBtn);
      });

      menuGrid.appendChild(card);
      if (cardObserver) cardObserver.observe(card);
      else card.classList.add('is-visible');
    });
  }

  function quickAddItem(item: MenuItem, btn?: HTMLButtonElement) {
    const copy = t();
    confirmedOrder = null;
    const pattyLabel = item.customizable ? pickText(PATTY_OPTIONS[1].label, lang) : undefined;
    const cheeseLabel = item.customizable ? pickText(CHEESE_OPTIONS[0], lang) : undefined;
    const nameText = pickText(item.name, lang);
    const cartId = buildCartId(item.id, pattyLabel, cheeseLabel, [], '');

    cart = addItemToCart(cart, {
      cartId,
      itemId: item.id,
      name: nameText,
      unitPrice: item.price,
      quantity: 1,
      pattyLabel,
      cheeseLabel,
      extras: [],
      image: item.image,
    });
    persistCart();
    updateBagBadges();
    renderCartDrawer();
    showToast(copy.cart.addedToast(nameText));

    if (btn) {
      btn.textContent = copy.menu.added;
      btn.classList.add('is-added');
      window.setTimeout(() => {
        btn.textContent = t().menu.addToBag;
        btn.classList.remove('is-added');
      }, 950);
    }
  }

  function openItemModal(item: MenuItem) {
    if (!itemModal || !itemModalContent) return;
    let selectedPatty = PATTY_OPTIONS[1]; // Double Smash default
    let selectedCheese = CHEESE_OPTIONS[0];
    const selectedExtras = new Set<string>();
    let qty = 1;

    function calcUnitPrice(): number {
      let p = item.price + selectedPatty.priceDelta;
      EXTRA_OPTIONS.forEach((ex) => {
        if (selectedExtras.has(ex.id)) p += ex.price;
      });
      return Math.max(25, Number(p.toFixed(2)));
    }

    function renderModal() {
      const copy = t();
      const unit = calcUnitPrice();
      const total = Number((unit * qty).toFixed(2));
      const itemTitle = pickText(item.name, lang);
      const itemKicker = pickText(item.kicker, lang);
      const itemDesc = pickText(item.description, lang);

      itemModalContent!.innerHTML = `
        <button type="button" class="modal-close" aria-label="Close">&times;</button>
        <div class="modal-grid">
          <div class="modal-media">
            <img src="${item.image}" alt="${itemTitle}" loading="lazy" />
          </div>
          <div class="modal-body">
            <span class="card-kicker">${itemKicker} · ${item.calories}</span>
            <h3 class="modal-title">${itemTitle}</h3>
            <p class="modal-desc">${itemDesc}</p>

            <div class="modal-group">
              <div class="modal-label">${copy.modal.pattyStack}</div>
              <div class="modal-options" id="m-patties"></div>
            </div>

            <div class="modal-group">
              <div class="modal-label">${copy.modal.cheese}</div>
              <div class="modal-options" id="m-cheeses"></div>
            </div>

            <div class="modal-group">
              <div class="modal-label">${copy.modal.addExtras}</div>
              <div class="modal-extras" id="m-extras"></div>
            </div>

            <div class="modal-group">
              <label class="modal-label" for="m-note">${copy.modal.kitchenNote}</label>
              <input id="m-note" type="text" class="modal-input" placeholder="${copy.modal.notePlaceholder}" />
            </div>

            <div class="modal-footer">
              <div class="qty-stepper">
                <button type="button" id="m-qty-dec" aria-label="-">−</button>
                <span id="m-qty-val">${qty}</span>
                <button type="button" id="m-qty-inc" aria-label="+">+</button>
              </div>
              <button type="button" id="m-add-confirm" class="btn-filled-sm">
                ${copy.modal.addForTotal(formatDh(total, lang))}
              </button>
            </div>
          </div>
        </div>
      `;

      itemModalContent!.querySelector('.modal-close')!.addEventListener('click', closeItemModal);

      const pattiesHost = itemModalContent!.querySelector('#m-patties')!;
      PATTY_OPTIONS.forEach((opt) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'opt-btn' + (selectedPatty.id === opt.id ? ' is-selected' : '');
        const deltaStr =
          opt.priceDelta > 0
            ? ` (+${formatDh(opt.priceDelta, lang)})`
            : opt.priceDelta < 0
            ? ` (−${formatDh(Math.abs(opt.priceDelta), lang)})`
            : '';
        b.textContent = pickText(opt.label, lang) + deltaStr;
        b.addEventListener('click', () => {
          selectedPatty = opt;
          renderModal();
        });
        pattiesHost.appendChild(b);
      });

      const cheesesHost = itemModalContent!.querySelector('#m-cheeses')!;
      CHEESE_OPTIONS.forEach((ch) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'opt-btn' + (selectedCheese.en === ch.en ? ' is-selected' : '');
        b.textContent = pickText(ch, lang);
        b.addEventListener('click', () => {
          selectedCheese = ch;
          renderModal();
        });
        cheesesHost.appendChild(b);
      });

      const extrasHost = itemModalContent!.querySelector('#m-extras')!;
      EXTRA_OPTIONS.forEach((ex) => {
        const label = document.createElement('label');
        label.className = 'extra-check';
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = selectedExtras.has(ex.id);
        cb.addEventListener('change', () => {
          if (cb.checked) selectedExtras.add(ex.id);
          else selectedExtras.delete(ex.id);
          renderModal();
        });
        const span = document.createElement('span');
        span.textContent = `${pickText(ex.label, lang)} (+${formatDh(ex.price, lang)})`;
        label.appendChild(cb);
        label.appendChild(span);
        extrasHost.appendChild(label);
      });

      itemModalContent!.querySelector('#m-qty-dec')!.addEventListener('click', () => {
        if (qty > 1) {
          qty--;
          renderModal();
        }
      });
      itemModalContent!.querySelector('#m-qty-inc')!.addEventListener('click', () => {
        qty++;
        renderModal();
      });

      itemModalContent!.querySelector('#m-add-confirm')!.addEventListener('click', () => {
        const noteEl = itemModalContent!.querySelector('#m-note') as HTMLInputElement;
        const note = noteEl ? noteEl.value.trim() : '';
        const pattyLabel = pickText(selectedPatty.label, lang);
        const cheeseLabel = pickText(selectedCheese, lang);
        const extraLabels = EXTRA_OPTIONS.filter((ex) => selectedExtras.has(ex.id)).map((ex) =>
          pickText(ex.label, lang)
        );
        const finalUnit = calcUnitPrice();
        const cartId = buildCartId(item.id, pattyLabel, cheeseLabel, extraLabels, note);

        confirmedOrder = null;
        cart = addItemToCart(cart, {
          cartId,
          itemId: item.id,
          name: itemTitle,
          unitPrice: finalUnit,
          quantity: qty,
          pattyLabel,
          cheeseLabel,
          extras: extraLabels,
          note,
          image: item.image,
        });
        persistCart();
        updateBagBadges();
        renderCartDrawer();
        closeItemModal();
        openCartDrawer();
        showToast(t().cart.addedQtyToast(qty, itemTitle));
      });
    }

    renderModal();
    itemModal.classList.add('is-open');
    itemModal.setAttribute('aria-hidden', 'false');
  }

  function closeItemModal() {
    if (!itemModal) return;
    itemModal.classList.remove('is-open');
    itemModal.setAttribute('aria-hidden', 'true');
  }

  function renderPickupBox() {
    if (!pickupLocBox) return;
    const copy = t();
    const activeLoc: RestaurantLocation | null = locationController
      ? locationController.getActiveLocation()
      : null;

    pickupLocBox.replaceChildren();
    if (activeLoc) {
      const title = document.createElement('strong');
      title.textContent = activeLoc.name;
      const addr = document.createElement('span');
      addr.textContent = activeLoc.address;
      const changeBtn = document.createElement('button');
      changeBtn.type = 'button';
      changeBtn.className = 'link-inline';
      changeBtn.textContent = copy.cart.changeOnMap;
      changeBtn.addEventListener('click', () => {
        closeCartDrawer();
        const locSec = document.getElementById('location-section');
        if (locSec) smoothScrollToTarget(locSec);
      });
      pickupLocBox.appendChild(title);
      pickupLocBox.appendChild(addr);
      pickupLocBox.appendChild(changeBtn);
    } else {
      const note = document.createElement('span');
      note.textContent = copy.cart.noKitchenPinned;
      const setBtn = document.createElement('button');
      setBtn.type = 'button';
      setBtn.className = 'link-inline';
      setBtn.textContent = copy.cart.addLocMap;
      setBtn.addEventListener('click', () => {
        closeCartDrawer();
        const locSec = document.getElementById('location-section');
        if (locSec) smoothScrollToTarget(locSec);
      });
      pickupLocBox.appendChild(note);
      pickupLocBox.appendChild(setBtn);
    }
  }

  function getCurrentWhatsAppTarget(): {
    restaurantPhone: string;
    locationLabel: string;
  } {
    const copy = t();
    const activeLoc = locationController?.getActiveLocation();
    const addrInput = document.getElementById('co-address') as HTMLInputElement | null;
    const locationLabel =
      fulfillment === 'pickup'
        ? activeLoc
          ? `${activeLoc.name} (${activeLoc.address})`
          : copy.cart.defaultKitchen
        : addrInput?.value.trim() || copy.cart.deliveryPlaceholder;
    return {
      restaurantPhone: activeLoc?.whatsappPhone || DEFAULT_RESTAURANT_WHATSAPP,
      locationLabel,
    };
  }

  function syncWhatsAppCheckoutLink() {
    const waLink = document.getElementById('whatsapp-order-link') as HTMLAnchorElement | null;
    if (!waLink || !cart.length) return;
    const totals = calculateCartTotals(cart, fulfillment);
    const nameInput = document.getElementById('co-name') as HTMLInputElement | null;
    const phoneInput = document.getElementById('co-phone') as HTMLInputElement | null;
    const { restaurantPhone, locationLabel } = getCurrentWhatsAppTarget();
    const msg = buildWhatsAppOrderMessage({
      lang,
      items: cart,
      fulfillment,
      totals,
      locationLabel,
      customerName: nameInput?.value.trim(),
      customerPhone: phoneInput?.value.trim(),
    });
    waLink.href = buildWhatsAppOrderUrl(restaurantPhone, msg);
  }

  function renderCartDrawer() {
    if (!cartItemsEl || !cartSummaryEl || !checkoutForm || !orderReceiptEl) return;
    const copy = t();

    if (confirmedOrder) {
      cartItemsEl.style.display = 'none';
      cartSummaryEl.style.display = 'none';
      checkoutForm.style.display = 'none';
      orderReceiptEl.style.display = 'block';
      const receiptWaMsg = buildWhatsAppOrderMessage({
        lang,
        items: confirmedOrder.items,
        fulfillment: confirmedOrder.fulfillment,
        totals: confirmedOrder.totals,
        locationLabel: confirmedOrder.locationLabel,
        customerName: confirmedOrder.customerName,
        customerPhone: confirmedOrder.customerPhone,
        orderNumber: confirmedOrder.orderNumber,
      });
      const receiptWaUrl = buildWhatsAppOrderUrl(confirmedOrder.restaurantPhone, receiptWaMsg);
      const waIcon = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2a9.93 9.93 0 0 0-8.48 15.13L2 22l5.02-1.52A9.94 9.94 0 1 0 12.04 2Zm5.8 14.07c-.24.68-1.42 1.3-1.97 1.38-.52.08-1.18.11-1.9-.12-.44-.14-1-.33-1.72-.64-3.03-1.31-5-4.37-5.15-4.57-.15-.2-1.23-1.64-1.23-3.13 0-1.49.78-2.22 1.06-2.52.27-.3.6-.38.8-.38h.58c.19 0 .44-.07.69.52.26.62.88 2.14.95 2.3.08.15.13.34.03.54-.1.2-.15.33-.3.5-.15.18-.31.4-.45.54-.15.15-.3.31-.13.61.18.3.78 1.28 1.67 2.07 1.15 1.02 2.12 1.34 2.42 1.49.3.15.48.13.66-.08.18-.2.75-.88.95-1.18.2-.3.4-.25.67-.15.27.1 1.74.82 2.04.97.3.15.5.23.57.35.08.13.08.73-.16 1.4Z"/></svg>`;
      orderReceiptEl.innerHTML = `
        <div class="receipt-card">
          <span class="loc-kicker">${copy.cart.orderConfirmed}</span>
          <h3>${copy.cart.orderNumber(confirmedOrder.orderNumber)}</h3>
          <p>${copy.cart.thanksPrefix} <strong></strong>! ${copy.cart.thanksSuffix}</p>
          <div class="receipt-meta">
            <div><span>${copy.cart.methodLabel}</span><strong>${
              confirmedOrder.fulfillment === 'pickup' ? copy.cart.methodPickup : copy.cart.methodDelivery
            }</strong></div>
            <div><span>${copy.cart.locationLabel}</span><strong></strong></div>
            <div><span>${copy.cart.totalPaid}</span><strong>${formatDh(confirmedOrder.total, lang)}</strong></div>
          </div>
          <div class="receipt-actions">
            <a id="receipt-whatsapp-link" class="btn-whatsapp-sm" target="_blank" rel="noopener noreferrer">${waIcon}<span>${copy.cart.sendReceiptWhatsapp}</span></a>
            <button type="button" id="receipt-copy-wa" class="btn-outline-sm">${copy.cart.copyWhatsappMsg}</button>
            <button type="button" id="receipt-new-order" class="btn-filled-sm">${copy.cart.startAnother}</button>
          </div>
        </div>
      `;
      const waLinkEl = orderReceiptEl.querySelector('#receipt-whatsapp-link') as HTMLAnchorElement;
      waLinkEl.href = receiptWaUrl;
      orderReceiptEl.querySelector('p strong')!.textContent = confirmedOrder.customerName;
      orderReceiptEl.querySelectorAll('.receipt-meta strong')[1].textContent =
        confirmedOrder.locationLabel;
      orderReceiptEl.querySelector('#receipt-copy-wa')!.addEventListener('click', () => {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard
            .writeText(receiptWaMsg)
            .then(() => showToast(copy.cart.copiedWhatsappToast))
            .catch(() => showToast(copy.cart.copiedWhatsappToast));
        }
      });
      orderReceiptEl.querySelector('#receipt-new-order')!.addEventListener('click', () => {
        confirmedOrder = null;
        renderCartDrawer();
        closeCartDrawer();
        const menuSec = document.getElementById('menu-section');
        if (menuSec) smoothScrollToTarget(menuSec);
      });
      return;
    }

    orderReceiptEl.style.display = 'none';
    cartItemsEl.style.display = 'flex';
    cartItemsEl.replaceChildren();

    if (!cart.length) {
      cartSummaryEl.style.display = 'none';
      checkoutForm.style.display = 'none';

      const empty = document.createElement('div');
      empty.className = 'cart-empty';
      empty.innerHTML = `
        <p>${copy.cart.emptyTitle}</p>
        <p class="cart-empty-sub">${copy.cart.emptySub}</p>
        <button type="button" class="btn-filled-sm" id="empty-browse-btn">${copy.cart.browseMenu}</button>
      `;
      empty.querySelector('#empty-browse-btn')!.addEventListener('click', () => {
        closeCartDrawer();
        const menuSec = document.getElementById('menu-section');
        if (menuSec) smoothScrollToTarget(menuSec);
      });
      cartItemsEl.appendChild(empty);
      return;
    }

    cartSummaryEl.style.display = 'block';
    checkoutForm.style.display = 'flex';

    cart.forEach((item) => {
      const row = document.createElement('div');
      row.className = 'cart-row';
      const details = [item.pattyLabel, item.cheeseLabel, ...item.extras].filter(Boolean).join(' · ');
      const catalogMatch = MENU_ITEMS.find((m) => m.id === item.itemId);
      const displayTitle = catalogMatch ? pickText(catalogMatch.name, lang) : item.name;
      const thumbSrc = item.image || catalogMatch?.image || '';

      row.innerHTML = `
        ${thumbSrc ? `<img class="cart-row-thumb" src="${thumbSrc}" alt="${displayTitle}" loading="lazy" />` : ''}
        <div class="cart-row-main">
          <div class="cart-row-title"></div>
          ${details ? `<div class="cart-row-meta"></div>` : ''}
          ${item.note ? `<div class="cart-row-note"></div>` : ''}
          <div class="cart-row-controls">
            <div class="qty-stepper is-sm">
              <button type="button" class="q-dec" aria-label="-">−</button>
              <span>${item.quantity}</span>
              <button type="button" class="q-inc" aria-label="+">+</button>
            </div>
            <button type="button" class="cart-rm">${copy.cart.remove}</button>
          </div>
        </div>
        <div class="cart-row-price">${formatDh(item.unitPrice * item.quantity, lang)}</div>
      `;

      row.querySelector('.cart-row-title')!.textContent = displayTitle;
      if (details) row.querySelector('.cart-row-meta')!.textContent = details;
      if (item.note) row.querySelector('.cart-row-note')!.textContent = `${copy.cart.notePrefix}: ${item.note}`;

      row.querySelector('.q-dec')!.addEventListener('click', () => {
        cart = updateCartQuantity(cart, item.cartId, -1);
        persistCart();
        updateBagBadges();
        renderCartDrawer();
      });
      row.querySelector('.q-inc')!.addEventListener('click', () => {
        cart = updateCartQuantity(cart, item.cartId, 1);
        persistCart();
        updateBagBadges();
        renderCartDrawer();
      });
      row.querySelector('.cart-rm')!.addEventListener('click', () => {
        cart = removeCartItem(cart, item.cartId);
        persistCart();
        updateBagBadges();
        renderCartDrawer();
      });

      cartItemsEl.appendChild(row);
    });

    const totals = calculateCartTotals(cart, fulfillment);
    cartSummaryEl.innerHTML = `
      <div class="sum-line"><span>${copy.cart.subtotal}</span><span>${formatDh(totals.subtotal, lang)}</span></div>
      ${
        fulfillment === 'delivery'
          ? `<div class="sum-line"><span>${copy.cart.delivery}</span><span>${
              totals.deliveryFee === 0 ? copy.cart.free : formatDh(totals.deliveryFee, lang)
            }</span></div>`
          : ''
      }
      <div class="sum-line"><span>${copy.cart.taxLabel}</span><span>${formatDh(totals.tax, lang)}</span></div>
      <div class="sum-line is-total"><span>${copy.cart.total}</span><span>${formatDh(totals.total, lang)}</span></div>
    `;

    if (deliveryAddrGroup) {
      deliveryAddrGroup.style.display = fulfillment === 'delivery' ? 'flex' : 'none';
    }
    if (pickupLocBox) {
      pickupLocBox.style.display = fulfillment === 'pickup' ? 'flex' : 'none';
      if (fulfillment === 'pickup') renderPickupBox();
    }
    syncWhatsAppCheckoutLink();
  }

  function openCartDrawer() {
    if (!cartDrawer || !cartBackdrop) return;
    renderCartDrawer();
    cartDrawer.classList.add('is-open');
    cartBackdrop.classList.add('is-open');
    cartDrawer.setAttribute('aria-hidden', 'false');
  }

  function closeCartDrawer() {
    if (!cartDrawer || !cartBackdrop) return;
    cartDrawer.classList.remove('is-open');
    cartBackdrop.classList.remove('is-open');
    cartDrawer.setAttribute('aria-hidden', 'true');
  }

  function openNavDrawer() {
    if (!navDrawer || !navDrawerBackdrop) return;
    navDrawer.classList.add('is-open');
    navDrawerBackdrop.classList.add('is-open');
    navDrawer.setAttribute('aria-hidden', 'false');
  }

  function closeNavDrawer() {
    if (!navDrawer || !navDrawerBackdrop) return;
    navDrawer.classList.remove('is-open');
    navDrawerBackdrop.classList.remove('is-open');
    navDrawer.setAttribute('aria-hidden', 'true');
  }

  function toggleChatDrawer(force?: boolean) {
    if (!chatDrawer) return;
    const open = typeof force === 'boolean' ? force : !chatDrawer.classList.contains('is-open');
    chatDrawer.classList.toggle('is-open', open);
    chatDrawer.setAttribute('aria-hidden', String(!open));
  }

  function appendChatMsg(role: 'bot' | 'user', text: string) {
    if (!chatMessages) return;
    const div = document.createElement('div');
    div.className = 'chat-msg is-' + role;
    div.textContent = text;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  function handleChatPrompt(q: string) {
    const copy = t();
    const lower = q.toLowerCase();
    appendChatMsg('user', q);
    window.setTimeout(() => {
      if (
        lower.includes('location') ||
        lower.includes('where') ||
        lower.includes('map') ||
        lower.includes('address') ||
        lower.includes('où') ||
        lower.includes('adresse') ||
        lower.includes('أين') ||
        lower.includes('موقع')
      ) {
        const active = locationController?.getActiveLocation();
        if (active) {
          appendChatMsg('bot', copy.chat.botLocationActive(active.name, active.address));
        } else {
          appendChatMsg('bot', copy.chat.botLocationNone);
        }
      } else if (
        lower.includes('best') ||
        lower.includes('recommend') ||
        lower.includes('popular') ||
        lower.includes('meilleur') ||
        lower.includes('الأكثر') ||
        lower.includes('مبيع')
      ) {
        appendChatMsg('bot', copy.chat.botBestSeller);
      } else if (
        lower.includes('vegan') ||
        lower.includes('plant') ||
        lower.includes('veggie') ||
        lower.includes('végét') ||
        lower.includes('نباتي')
      ) {
        appendChatMsg('bot', copy.chat.botPlant);
      } else {
        appendChatMsg('bot', copy.chat.botDefault);
      }
    }, 200);
  }

  function updateCategoryButtons() {
    filterBtns.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.cat === activeCategory);
    });
  }

  // Language Switcher (FR / AR / EN)
  langBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.setLang as Lang;
      if (next === 'fr' || next === 'ar' || next === 'en') {
        lang = next;
        saveLang(lang);
        applyLanguageToDOM();
      }
    });
  });

  // Category Filters & Search
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = (btn.dataset.cat as 'all' | MenuCategory) || 'all';
      updateCategoryButtons();
      renderMenuGrid();
    });
  });

  if (menuSearch) {
    menuSearch.addEventListener('input', () => {
      searchQuery = menuSearch.value;
      renderMenuGrid();
    });
  }

  // Wire Nav & Story Buttons
  document.getElementById('menu-btn')?.addEventListener('click', openNavDrawer);
  navDrawerClose?.addEventListener('click', closeNavDrawer);
  navDrawerBackdrop?.addEventListener('click', closeNavDrawer);

  document.getElementById('wordmark-sm')?.addEventListener('click', (e) => {
    e.preventDefault();
    smoothScrollToTarget(0);
  });
  document.getElementById('logo-center')?.addEventListener('click', (e) => {
    e.preventDefault();
    smoothScrollToTarget(0);
  });

  document.querySelectorAll<HTMLElement>('[data-jump-cat]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      closeNavDrawer();
      const cat = el.dataset.jumpCat as 'all' | MenuCategory;
      if (cat) {
        activeCategory = cat;
        updateCategoryButtons();
        renderMenuGrid();
      }
      const sec = document.getElementById('menu-section');
      if (sec) smoothScrollToTarget(sec);
    });
  });

  document.querySelectorAll<HTMLElement>('[data-jump-id]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      closeNavDrawer();
      const targetId = el.dataset.jumpId;
      if (targetId === 'top') {
        smoothScrollToTarget(0);
        return;
      }
      if (targetId) {
        const targetEl = document.getElementById(targetId);
        if (targetEl) smoothScrollToTarget(targetEl);
      }
    });
  });

  document.getElementById('search-btn')?.addEventListener('click', () => {
    activeCategory = 'all';
    updateCategoryButtons();
    renderMenuGrid();
    const sec = document.getElementById('menu-section');
    if (sec) smoothScrollToTarget(sec);
    window.setTimeout(() => menuSearch?.focus(), 450);
  });

  navOrderBtn?.addEventListener('click', (e) => {
    e.preventDefault();
    openCartDrawer();
  });
  menuOpenBagBtn?.addEventListener('click', openCartDrawer);
  document.getElementById('drawer-open-bag')?.addEventListener('click', () => {
    closeNavDrawer();
    openCartDrawer();
  });

  document.getElementById('s1-order')?.addEventListener('click', (e) => {
    e.preventDefault();
    const sec = document.getElementById('menu-section');
    if (sec) smoothScrollToTarget(sec);
  });
  document.getElementById('s1-order-mob')?.addEventListener('click', (e) => {
    e.preventDefault();
    const sec = document.getElementById('menu-section');
    if (sec) smoothScrollToTarget(sec);
  });
  document.getElementById('s3-menu')?.addEventListener('click', (e) => {
    e.preventDefault();
    const sec = document.getElementById('menu-section');
    if (sec) smoothScrollToTarget(sec);
  });

  // Make Section 3 Burger Tags clickable
  document.querySelectorAll<HTMLButtonElement>('#u3 .tag').forEach((tagBtn) => {
    tagBtn.addEventListener('click', () => {
      const tagName = tagBtn.dataset.tag;
      const match = MENU_ITEMS.find((m) => m.tagKey === tagName);
      if (match) {
        const sec = document.getElementById('menu-section');
        if (sec) smoothScrollToTarget(sec);
        openItemModal(match);
      }
    });
  });

  // Cart Drawer Events
  cartCloseBtn?.addEventListener('click', closeCartDrawer);
  cartBackdrop?.addEventListener('click', closeCartDrawer);

  pickupBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      fulfillment = btn.dataset.fulfill === 'delivery' ? 'delivery' : 'pickup';
      pickupBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      renderCartDrawer();
    });
  });

  ['co-name', 'co-phone', 'co-address'].forEach((id) => {
    document.getElementById(id)?.addEventListener('input', syncWhatsAppCheckoutLink);
  });

  checkoutForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const copy = t();
    const nameInput = document.getElementById('co-name') as HTMLInputElement;
    const phoneInput = document.getElementById('co-phone') as HTMLInputElement;
    const addrInput = document.getElementById('co-address') as HTMLInputElement;

    const validation = validateCheckoutForm(
      {
        fulfillment,
        customerName: nameInput.value,
        phone: phoneInput.value,
        deliveryAddress: addrInput.value,
      },
      copy.validation
    );

    if (!validation.valid) {
      if (checkoutErrEl) {
        checkoutErrEl.textContent = Object.values(validation.errors).join(' ');
        checkoutErrEl.hidden = false;
      }
      return;
    }
    if (checkoutErrEl) checkoutErrEl.hidden = true;

    const totals = calculateCartTotals(cart, fulfillment);
    const activeLoc = locationController?.getActiveLocation();
    const locationLabel =
      fulfillment === 'pickup'
        ? activeLoc
          ? `${activeLoc.name} (${activeLoc.address})`
          : copy.cart.defaultKitchen
        : addrInput.value.trim();

    confirmedOrder = {
      orderNumber: 'M1-' + Math.floor(1000 + Math.random() * 9000),
      total: totals.total,
      fulfillment,
      locationLabel,
      customerName: nameInput.value.trim(),
      customerPhone: phoneInput.value.trim(),
      items: cart.map((item) => ({ ...item, extras: [...item.extras] })),
      totals,
      restaurantPhone: activeLoc?.whatsappPhone,
    };
    cart = [];
    persistCart();
    updateBagBadges();
    renderCartDrawer();
  });

  // Chat Drawer Events
  document.getElementById('chat')?.addEventListener('click', () => toggleChatDrawer());
  chatClose?.addEventListener('click', () => toggleChatDrawer(false));

  document.querySelectorAll<HTMLButtonElement>('[data-chat-q]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const q = btn.dataset.chatQ || btn.textContent || '';
      if (q) handleChatPrompt(q);
    });
  });

  chatForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!chatInput) return;
    const val = chatInput.value.trim();
    if (!val) return;
    chatInput.value = '';
    handleChatPrompt(val);
  });

  itemModal?.addEventListener('click', (e) => {
    if (e.target === itemModal) closeItemModal();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeItemModal();
      closeCartDrawer();
      closeNavDrawer();
      toggleChatDrawer(false);
    }
  });

  // Initialize Morocco Google Maps Restaurant Locator
  const mapEl = document.getElementById('gmp-map-canvas');
  const acHostEl = document.getElementById('gmp-autocomplete-host');
  const locNameEl = document.getElementById('loc-name-input') as HTMLInputElement | null;
  const locAddrEl = document.getElementById('loc-draft-address');
  const locHoursEl = document.getElementById('loc-hours-input') as HTMLInputElement | null;
  const locWaEl = document.getElementById('loc-wa-input') as HTMLInputElement | null;
  const locSaveBtn = document.getElementById('loc-save-btn') as HTMLButtonElement | null;
  const locGeoBtn = document.getElementById('loc-geo-btn') as HTMLButtonElement | null;
  const locStatusEl = document.getElementById('loc-status');
  const savedListEl = document.getElementById('saved-locations-list');
  const activeCardEl = document.getElementById('active-location-card');
  const quotaBannerEl = document.getElementById('gmp-quota-banner');

  if (
    mapEl &&
    acHostEl &&
    locNameEl &&
    locAddrEl &&
    locHoursEl &&
    locSaveBtn &&
    locGeoBtn &&
    locStatusEl &&
    savedListEl &&
    activeCardEl &&
    quotaBannerEl
  ) {
    locationController = initRestaurantMap({
      mapEl,
      autocompleteHostEl: acHostEl,
      nameInputEl: locNameEl,
      addressDisplayEl: locAddrEl,
      hoursInputEl: locHoursEl,
      whatsappInputEl: locWaEl || undefined,
      saveBtnEl: locSaveBtn,
      geolocateBtnEl: locGeoBtn,
      statusEl: locStatusEl,
      savedListEl,
      activeCardEl,
      quotaBannerEl,
      initialLang: lang,
    });
    locationController.onLocationsChange(() => {
      if (fulfillment === 'pickup') renderPickupBox();
      syncWhatsAppCheckoutLink();
    });
  }

  applyLanguageToDOM();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initStorefront);
} else {
  initStorefront();
}
