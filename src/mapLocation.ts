import { DEFAULT_LANG, Lang, TRANSLATIONS } from './i18n';
import {
  RestaurantLocation,
  removeRestaurantLocationById,
  upsertRestaurantLocation,
} from './menuData';

const STORAGE_LOCATIONS_KEY = 'mone_burgers_locations_v1';
const STORAGE_ACTIVE_LOC_KEY = 'mone_burgers_active_location_v1';
const ATTRIBUTION_ID = 'gmp_mcp_codeassist_v1_aistudio';

// Centered on Morocco (Casablanca–Rabat–Marrakech axis)
const MOROCCO_DEFAULT_CENTER = { lat: 33.5731, lng: -7.5898 };

declare global {
  interface Window {
    gm_authFailure?: () => void;
    google?: any;
  }
}

// Tier 1 Demo Key Quota Defense: register auth failure & console tap at module root
let quotaTapInstalled = false;
export function installMapsQuotaDefense(): void {
  if (quotaTapInstalled || typeof window === 'undefined') return;
  quotaTapInstalled = true;

  window.gm_authFailure = () => {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
  };

  const origError = console.error;
  console.error = (...args: unknown[]) => {
    origError.apply(console, args);
    const msg = args.map((a) => String(a)).join(' ');
    if (msg.includes('OverQuotaMapError') || msg.includes('QuotaExceededError')) {
      window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    }
  };
}

installMapsQuotaDefense();

let loaderReadyPromise: Promise<void> | null = null;

function ensureMapsBootstrap(apiKey: string): Promise<void> {
  if (loaderReadyPromise) return loaderReadyPromise;

  loaderReadyPromise = new Promise<void>((resolve, reject) => {
    if (!apiKey) {
      reject(new Error('Missing Google Maps API key.'));
      return;
    }

    const w = window as any;
    w.google = w.google || {};
    w.google.maps = w.google.maps || {};
    const d = w.google.maps;

    if (typeof d.importLibrary === 'function') {
      resolve();
      return;
    }

    // Official dynamic library import bootstrap
    ((g: Record<string, string>) => {
      let h: Promise<void> | undefined;
      let a: HTMLScriptElement;
      const p = 'The Google Maps JavaScript API';
      const c = 'google';
      const l = 'importLibrary';
      const q = '__ib__';
      const m = document;
      const r = new Set<string>();
      const e = new URLSearchParams();
      const u = () =>
        h ||
        (h = new Promise<void>(async (f, n) => {
          a = m.createElement('script');
          e.set('libraries', [...r] + '');
          for (const k in g) {
            e.set(
              k.replace(/[A-Z]/g, (t) => '_' + t[0].toLowerCase()),
              g[k]
            );
          }
          e.set('callback', c + '.maps.' + q);
          a.src = `https://maps.${c}apis.com/maps/api/js?` + e;
          d[q] = f;
          a.onerror = () => n(new Error(p + ' could not load.'));
          a.nonce = (m.querySelector('script[nonce]') as HTMLScriptElement | null)?.nonce || '';
          m.head.append(a);
        }));
      d[l] = (f: string, ...n: unknown[]) => r.add(f) && u().then(() => d[l](f, ...n));
    })({
      key: apiKey,
      v: 'weekly',
      region: 'MA',
    });

    resolve();
  });

  return loaderReadyPromise;
}

export interface LocationController {
  getActiveLocation: () => RestaurantLocation | null;
  getSavedLocations: () => RestaurantLocation[];
  onLocationsChange: (cb: (locs: RestaurantLocation[], active: RestaurantLocation | null) => void) => void;
  focusLocation: (id: string) => void;
  setLanguage: (lang: Lang) => void;
}

export function initRestaurantMap(options: {
  mapEl: HTMLElement;
  autocompleteHostEl: HTMLElement;
  nameInputEl: HTMLInputElement;
  addressDisplayEl: HTMLElement;
  hoursInputEl: HTMLInputElement;
  whatsappInputEl?: HTMLInputElement;
  saveBtnEl: HTMLButtonElement;
  geolocateBtnEl: HTMLButtonElement;
  statusEl: HTMLElement;
  savedListEl: HTMLElement;
  activeCardEl: HTMLElement;
  quotaBannerEl: HTMLElement;
  initialLang?: Lang;
}): LocationController {
  const apiKey = (import.meta as any).env?.VITE_GOOGLE_MAPS_API_KEY || '';
  let currentLang: Lang = options.initialLang || DEFAULT_LANG;

  let savedLocations: RestaurantLocation[] = [];
  try {
    const raw = localStorage.getItem(STORAGE_LOCATIONS_KEY);
    if (raw) savedLocations = JSON.parse(raw);
  } catch {
    savedLocations = [];
  }

  let activeId: string | null = null;
  try {
    activeId = localStorage.getItem(STORAGE_ACTIVE_LOC_KEY);
  } catch {
    activeId = null;
  }

  let draftLocation: {
    name: string;
    address: string;
    lat: number;
    lng: number;
    placeId?: string;
  } | null = null;

  let map: any = null;
  let infoWindow: any = null;
  let draftMarker: any = null;
  let autocompleteEl: any = null;
  let AdvancedMarkerCls: any = null;
  let PinElementCls: any = null;
  const savedMarkers = new Map<string, any>();
  const listeners: Array<(locs: RestaurantLocation[], active: RestaurantLocation | null) => void> = [];

  function copy() {
    return TRANSLATIONS[currentLang].location;
  }

  function showQuotaBanner() {
    options.quotaBannerEl.hidden = false;
  }

  window.addEventListener('gmp-quota-exceeded', showQuotaBanner);

  function getActiveLocation(): RestaurantLocation | null {
    if (!savedLocations.length) return null;
    return savedLocations.find((l) => l.id === activeId) || savedLocations[0];
  }

  function persistLocations() {
    try {
      localStorage.setItem(STORAGE_LOCATIONS_KEY, JSON.stringify(savedLocations));
      if (activeId) localStorage.setItem(STORAGE_ACTIVE_LOC_KEY, activeId);
      else localStorage.removeItem(STORAGE_ACTIVE_LOC_KEY);
    } catch {
      // Ignore storage quota errors
    }
  }

  function notifyChange() {
    const active = getActiveLocation();
    listeners.forEach((cb) => cb(savedLocations, active));
  }

  function setStatus(msg: string, isError = false) {
    options.statusEl.textContent = msg;
    options.statusEl.classList.toggle('is-error', isError);
  }

  function updateDraftUI() {
    const c = copy();
    if (!draftLocation) {
      options.addressDisplayEl.textContent = c.pinPrompt;
      options.saveBtnEl.disabled = true;
      return;
    }
    options.addressDisplayEl.textContent = `${draftLocation.address} (${draftLocation.lat.toFixed(5)}, ${draftLocation.lng.toFixed(5)})`;
    options.saveBtnEl.disabled = false;
  }

  function openInfoForLocation(loc: { name: string; address: string; lat: number; lng: number }, anchor: any) {
    if (!infoWindow || !map) return;
    const c = copy();
    const container = document.createElement('div');
    container.style.color = '#17130F';
    container.style.fontFamily = "'Jost', sans-serif";
    container.style.padding = '4px 2px';
    container.style.maxWidth = '240px';
    if (currentLang === 'ar') container.dir = 'rtl';

    const title = document.createElement('div');
    title.style.fontWeight = '700';
    title.style.fontSize = '14px';
    title.style.marginBottom = '4px';
    title.textContent = loc.name;

    const addr = document.createElement('div');
    addr.style.fontSize = '12px';
    addr.style.color = '#443C33';
    addr.style.marginBottom = '8px';
    addr.textContent = loc.address;

    const dirLink = document.createElement('a');
    dirLink.href = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
      `${loc.lat},${loc.lng}`
    )}`;
    dirLink.target = '_blank';
    dirLink.rel = 'noopener noreferrer';
    dirLink.textContent = `${c.getDirections} →`;
    dirLink.style.fontSize = '12px';
    dirLink.style.fontWeight = '600';
    dirLink.style.color = '#9B6E07';
    dirLink.style.textDecoration = 'underline';

    container.appendChild(title);
    container.appendChild(addr);
    container.appendChild(dirLink);

    infoWindow.setContent(container);
    infoWindow.open({ map, anchor, shouldFocus: false });
  }

  function renderActiveCard() {
    const c = copy();
    const active = getActiveLocation();
    options.activeCardEl.replaceChildren();

    if (!active) {
      const empty = document.createElement('p');
      empty.className = 'loc-empty-note';
      empty.textContent = c.emptyLocNote;
      options.activeCardEl.appendChild(empty);
      return;
    }

    const header = document.createElement('div');
    header.className = 'loc-active-head';
    const kicker = document.createElement('span');
    kicker.className = 'loc-kicker';
    kicker.textContent = c.activeKicker;
    header.appendChild(kicker);

    const nameEl = document.createElement('h3');
    nameEl.className = 'loc-active-name';
    nameEl.textContent = active.name;

    const addrEl = document.createElement('p');
    addrEl.className = 'loc-active-addr';
    addrEl.textContent = active.address;

    const metaEl = document.createElement('p');
    metaEl.className = 'loc-active-meta';
    metaEl.textContent = `${active.hours || c.hoursDefault} · ${active.lat.toFixed(4)}, ${active.lng.toFixed(4)}`;

    const actions = document.createElement('div');
    actions.className = 'loc-active-actions';

    const centerBtn = document.createElement('button');
    centerBtn.type = 'button';
    centerBtn.className = 'loc-action-btn';
    centerBtn.textContent = c.centerOnMap;
    centerBtn.addEventListener('click', () => focusLocation(active.id));

    const dirLink = document.createElement('a');
    dirLink.className = 'loc-action-btn is-primary';
    dirLink.href = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
      `${active.lat},${active.lng}`
    )}`;
    dirLink.target = '_blank';
    dirLink.rel = 'noopener noreferrer';
    dirLink.textContent = c.getDirections;

    actions.appendChild(centerBtn);
    actions.appendChild(dirLink);

    options.activeCardEl.appendChild(header);
    options.activeCardEl.appendChild(nameEl);
    options.activeCardEl.appendChild(addrEl);
    options.activeCardEl.appendChild(metaEl);
    options.activeCardEl.appendChild(actions);
  }

  function renderSavedList() {
    const c = copy();
    options.savedListEl.replaceChildren();
    if (!savedLocations.length) return;

    const active = getActiveLocation();
    savedLocations.forEach((loc) => {
      const item = document.createElement('div');
      item.className = 'saved-loc-item' + (active && active.id === loc.id ? ' is-active' : '');

      const info = document.createElement('div');
      info.className = 'saved-loc-info';

      const title = document.createElement('strong');
      title.textContent = loc.name;

      const sub = document.createElement('span');
      sub.textContent = loc.address;

      info.appendChild(title);
      info.appendChild(sub);

      const btns = document.createElement('div');
      btns.className = 'saved-loc-btns';

      const useBtn = document.createElement('button');
      useBtn.type = 'button';
      useBtn.className = 'saved-loc-use';
      useBtn.textContent = active && active.id === loc.id ? c.activeBtn : c.selectBtn;
      useBtn.setAttribute('aria-label', `${c.selectBtn} ${loc.name}`);
      useBtn.addEventListener('click', () => {
        activeId = loc.id;
        persistLocations();
        focusLocation(loc.id);
        renderActiveCard();
        renderSavedList();
        notifyChange();
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'saved-loc-del';
      delBtn.textContent = c.removeBtn;
      delBtn.setAttribute('aria-label', `${c.removeBtn} ${loc.name}`);
      delBtn.addEventListener('click', () => {
        savedLocations = removeRestaurantLocationById(savedLocations, loc.id);
        if (activeId === loc.id) {
          activeId = savedLocations[0]?.id || null;
        }
        const m = savedMarkers.get(loc.id);
        if (m) {
          m.map = null;
          savedMarkers.delete(loc.id);
        }
        persistLocations();
        renderActiveCard();
        renderSavedList();
        notifyChange();
      });

      btns.appendChild(useBtn);
      btns.appendChild(delBtn);

      item.appendChild(info);
      item.appendChild(btns);
      options.savedListEl.appendChild(item);
    });
  }

  function syncMarkers() {
    if (!map || !AdvancedMarkerCls || !PinElementCls) return;
    savedMarkers.forEach((m) => {
      m.map = null;
    });
    savedMarkers.clear();

    savedLocations.forEach((loc) => {
      const pin = new PinElementCls({
        background: '#E3B23C',
        borderColor: '#17130F',
        glyphColor: '#17130F',
        glyphText: 'M1',
      });
      const marker = new AdvancedMarkerCls({
        map,
        position: { lat: loc.lat, lng: loc.lng },
        title: loc.name,
        content: pin,
      });
      marker.addEventListener('gmp-click', () => {
        activeId = loc.id;
        persistLocations();
        renderActiveCard();
        renderSavedList();
        notifyChange();
        openInfoForLocation(loc, marker);
      });
      savedMarkers.set(loc.id, marker);
    });
  }

  function focusLocation(id: string) {
    const loc = savedLocations.find((l) => l.id === id);
    if (!loc || !map) return;
    map.panTo({ lat: loc.lat, lng: loc.lng });
    map.setZoom(15);
    const marker = savedMarkers.get(loc.id);
    if (marker) {
      openInfoForLocation(loc, marker);
    }
  }

  function setDraftPin(
    pos: { lat: number; lng: number },
    address: string,
    placeId?: string,
    suggestedName?: string
  ) {
    const c = copy();
    draftLocation = {
      name: suggestedName || options.nameInputEl.value.trim() || c.defaultBranchName,
      address,
      lat: pos.lat,
      lng: pos.lng,
      placeId,
    };
    if (suggestedName && !options.nameInputEl.value.trim()) {
      options.nameInputEl.value = suggestedName;
    }
    updateDraftUI();

    if (map && AdvancedMarkerCls && PinElementCls) {
      if (!draftMarker) {
        const pin = new PinElementCls({
          background: '#F6EEDC',
          borderColor: '#17130F',
          glyphColor: '#17130F',
          glyphText: '+',
        });
        draftMarker = new AdvancedMarkerCls({
          map,
          position: pos,
          title: 'New restaurant pin',
          content: pin,
        });
      } else {
        draftMarker.position = pos;
        draftMarker.map = map;
      }
      map.panTo(pos);
      if ((map.getZoom() || 0) < 13) map.setZoom(14);
    }
  }

  options.saveBtnEl.addEventListener('click', () => {
    const c = copy();
    if (!draftLocation) {
      setStatus(c.statusSelectFirst, true);
      return;
    }
    const branchName = options.nameInputEl.value.trim() || c.defaultBranchName;
    const hours = options.hoursInputEl.value.trim() || c.hoursDefault;
    const whatsappPhone = options.whatsappInputEl?.value.trim() || undefined;
    const newLoc: RestaurantLocation = {
      id: 'loc-' + Date.now(),
      name: branchName,
      address: draftLocation.address,
      lat: draftLocation.lat,
      lng: draftLocation.lng,
      placeId: draftLocation.placeId,
      hours,
      whatsappPhone,
    };
    savedLocations = upsertRestaurantLocation(savedLocations, newLoc);
    activeId = newLoc.id;
    persistLocations();

    if (draftMarker) {
      draftMarker.map = null;
    }
    draftLocation = null;
    options.nameInputEl.value = '';
    if (options.whatsappInputEl) options.whatsappInputEl.value = '';
    updateDraftUI();
    syncMarkers();
    renderActiveCard();
    renderSavedList();
    notifyChange();
    focusLocation(newLoc.id);
    setStatus(c.statusSaved(newLoc.name));
  });

  options.geolocateBtnEl.addEventListener('click', () => {
    const c = copy();
    if (!navigator.geolocation) {
      setStatus(c.statusGeoUnsupported, true);
      return;
    }
    setStatus(c.statusLocating);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const pos = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setDraftPin(
          pos,
          c.currentCoords(pos.lat.toFixed(4), pos.lng.toFixed(4)),
          undefined,
          c.defaultBranchName
        );
        setStatus(c.statusGeoPinned);
      },
      () => {
        setStatus(c.statusGeoErr, true);
      },
      { timeout: 8000 }
    );
  });

  // Initialize Map & Places Autocomplete scoped to Morocco
  async function initMapAsync() {
    try {
      await ensureMapsBootstrap(apiKey);
      const [{ Map, InfoWindow }, { AdvancedMarkerElement, PinElement }, { PlaceAutocompleteElement }] =
        await Promise.all([
          window.google.maps.importLibrary('maps'),
          window.google.maps.importLibrary('marker'),
          window.google.maps.importLibrary('places'),
        ]);

      AdvancedMarkerCls = AdvancedMarkerElement;
      PinElementCls = PinElement;
      infoWindow = new InfoWindow();

      const active = getActiveLocation();
      const initialCenter = active
        ? { lat: active.lat, lng: active.lng }
        : MOROCCO_DEFAULT_CENTER;

      map = new Map(options.mapEl, {
        center: initialCenter,
        zoom: active ? 15 : 11,
        mapId: 'DEMO_MAP_ID',
        gestureHandling: 'cooperative',
        mapTypeControl: false,
        streetViewControl: false,
        internalUsageAttributionIds: [ATTRIBUTION_ID],
      });

      // Add PlaceAutocompleteElement (Places API New) restricted to Morocco ('ma')
      autocompleteEl = new PlaceAutocompleteElement({
        includedRegionCodes: ['ma'],
      });
      autocompleteEl.setAttribute('internal-usage-attribution-ids', ATTRIBUTION_ID);
      autocompleteEl.placeholder = copy().acPlaceholder;
      options.autocompleteHostEl.replaceChildren(autocompleteEl);

      let lastFetchedPlaceId: string | null = null;
      autocompleteEl.addEventListener('gmp-select', async (event: any) => {
        const c = copy();
        const placePrediction = event?.placePrediction;
        if (!placePrediction) return;
        const place = placePrediction.toPlace();
        if (place.id && place.id === lastFetchedPlaceId) return;

        try {
          await place.fetchFields({
            fields: ['displayName', 'formattedAddress', 'location', 'viewport'],
          });
          lastFetchedPlaceId = place.id || null;
          if (!place.location) {
            setStatus(c.statusNoCoords, true);
            return;
          }
          const lat = typeof place.location.lat === 'function' ? place.location.lat() : place.location.lat;
          const lng = typeof place.location.lng === 'function' ? place.location.lng() : place.location.lng;

          if (place.viewport) {
            map.fitBounds(place.viewport);
          } else {
            map.setCenter({ lat, lng });
            map.setZoom(16);
          }

          const displayLabel = place.displayName ? `M-One Burgers — ${place.displayName}` : c.defaultBranchName;
          setDraftPin(
            { lat, lng },
            place.formattedAddress || place.displayName || `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
            place.id,
            displayLabel
          );
          setStatus(c.statusFound);
        } catch (err: any) {
          lastFetchedPlaceId = place.id || null;
          const errStr = String(err?.message || err || '');
          if (errStr.includes('429') || errStr.includes('RESOURCE_EXHAUSTED') || errStr.includes('OVER_QUERY_LIMIT')) {
            showQuotaBanner();
          }
          setStatus(c.statusPlaceErr, true);
        }
      });

      map.addListener('click', (event: any) => {
        const c = copy();
        if (!event?.latLng) return;
        const pos = event.latLng.toJSON();
        setDraftPin(
          pos,
          c.pinnedCoords(pos.lat.toFixed(5), pos.lng.toFixed(5)),
          undefined,
          options.nameInputEl.value.trim() || c.defaultBranchName
        );
        setStatus(c.statusMapPinned);
      });

      syncMarkers();
      if (active) {
        const marker = savedMarkers.get(active.id);
        if (marker) openInfoForLocation(active, marker);
      }
    } catch {
      setStatus(copy().statusMapUnavailable, true);
    }
  }

  updateDraftUI();
  renderActiveCard();
  renderSavedList();
  void initMapAsync();

  return {
    getActiveLocation,
    getSavedLocations: () => savedLocations,
    onLocationsChange: (cb) => {
      listeners.push(cb);
    },
    focusLocation,
    setLanguage: (lang: Lang) => {
      currentLang = lang;
      if (autocompleteEl) {
        autocompleteEl.placeholder = copy().acPlaceholder;
      }
      updateDraftUI();
      renderActiveCard();
      renderSavedList();
    },
  };
}
