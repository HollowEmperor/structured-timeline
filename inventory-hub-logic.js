// ============================================================================
// UNIFIED INVENTORY HUB (FASHION · TOOLS · PERSONAL CARE & HEALTH · CART)
// Matte Theme Harmonized • Google Drive Photo Storage • Pure Logic + UI
// ============================================================================

export const INVENTORY_SECTIONS = ['fashion', 'tools', 'care', 'cart'];

export const TOOL_CATEGORIES = [
  'Hardware',
  'Tech & Cables',
  'Everyday Carry',
  'Kitchen & Home',
  'Studio',
  'Other',
];

export const TOOL_STATUSES = ['Ready', 'Needs Maintenance', 'Lent Out'];

export const CARE_CATEGORIES = [
  'Skincare',
  'Grooming',
  'Supplements',
  'Health & First Aid',
  'Oral Care',
  'Toiletries',
];

export const CARE_STOCK_LEVELS = ['In Stock', 'Running Low', 'Out'];

export const CARE_ROUTINE_TIMINGS = ['AM', 'PM', 'AM & PM', 'Daily', 'As Needed'];

export const CART_TARGET_SECTIONS = [
  { id: 'fashion', label: 'Fashion' },
  { id: 'tools', label: 'Tools' },
  { id: 'care', label: 'Personal Care & Health' },
  { id: 'other', label: 'Other' },
];

export const CART_PRIORITIES = ['Need Now', 'Soon', 'Wishlist'];

const FASHION_CATEGORIES = ['Tops', 'Bottoms', 'Outerwear', 'Dresses', 'Shoes', 'Accessories'];

export const STARTER_TOOLS = [
  {
    id: 'tool-starter-1',
    name: 'Precision Screwdriver Bit Kit',
    category: 'Hardware',
    location: 'Desk Drawer',
    status: 'Ready',
    brand: 'iFixit',
    quantity: 1,
    notes: 'Magnetic driver handle with 64 micro bits for electronics and glasses.',
    driveFileId: null,
    driveWebViewLink: '',
    createdAt: '2026-10-01T09:00:00.000Z',
    updatedAt: '2026-10-01T09:00:00.000Z',
  },
  {
    id: 'tool-starter-2',
    name: '100W GaN USB-C Charger',
    category: 'Tech & Cables',
    location: 'Tech Pouch',
    status: 'Ready',
    brand: 'Anker',
    quantity: 1,
    notes: '3-port fast charger for laptop, phone, and headphones.',
    driveFileId: null,
    driveWebViewLink: '',
    createdAt: '2026-10-03T09:00:00.000Z',
    updatedAt: '2026-10-03T09:00:00.000Z',
  },
  {
    id: 'tool-starter-3',
    name: 'Compact Tape Measure (5m)',
    category: 'Hardware',
    location: 'Utility Shelf',
    status: 'Ready',
    brand: '',
    quantity: 1,
    notes: 'Metric + imperial matte steel blade with auto-lock.',
    driveFileId: null,
    driveWebViewLink: '',
    createdAt: '2026-10-05T09:00:00.000Z',
    updatedAt: '2026-10-05T09:00:00.000Z',
  },
];

export const STARTER_CARE_ITEMS = [
  {
    id: 'care-starter-1',
    name: 'Mineral Daily Sunscreen SPF 50',
    category: 'Skincare',
    stockLevel: 'In Stock',
    routineTiming: 'AM',
    brand: '',
    expiryDate: '2027-08-01',
    notes: 'Lightweight matte finish, zero white cast.',
    driveFileId: null,
    driveWebViewLink: '',
    createdAt: '2026-10-02T08:00:00.000Z',
    updatedAt: '2026-10-02T08:00:00.000Z',
  },
  {
    id: 'care-starter-2',
    name: 'Vitamin D3 + Magnesium',
    category: 'Supplements',
    stockLevel: 'Running Low',
    routineTiming: 'Daily',
    brand: '',
    expiryDate: '2027-04-15',
    notes: 'Take with lunch — about a week left in the bottle.',
    driveFileId: null,
    driveWebViewLink: '',
    createdAt: '2026-10-04T08:00:00.000Z',
    updatedAt: '2026-10-04T08:00:00.000Z',
  },
  {
    id: 'care-starter-3',
    name: 'Gentle Hydrating Cleanser',
    category: 'Skincare',
    stockLevel: 'In Stock',
    routineTiming: 'AM & PM',
    brand: '',
    expiryDate: '2027-10-01',
    notes: 'Fragrance-free gel cleanser on bathroom sink.',
    driveFileId: null,
    driveWebViewLink: '',
    createdAt: '2026-10-06T08:00:00.000Z',
    updatedAt: '2026-10-06T08:00:00.000Z',
  },
];

export const STARTER_CART_ITEMS = [
  {
    id: 'cart-starter-1',
    name: 'Vitamin D3 + Magnesium Refill',
    targetSection: 'care',
    category: 'Supplements',
    quantity: 1,
    estimatedPrice: 18,
    store: 'Local Pharmacy',
    url: '',
    priority: 'Need Now',
    checked: false,
    notes: '90-count bottle',
    sourceItemId: 'care-starter-2',
    driveFileId: null,
    driveWebViewLink: '',
    createdAt: '2026-10-12T10:00:00.000Z',
  },
  {
    id: 'cart-starter-2',
    name: 'Braided USB-C 2m Cable',
    targetSection: 'tools',
    category: 'Tech & Cables',
    quantity: 1,
    estimatedPrice: 14,
    store: 'Tech Store',
    url: '',
    priority: 'Soon',
    checked: false,
    notes: '100W PD rated spare for desk setup',
    sourceItemId: null,
    driveFileId: null,
    driveWebViewLink: '',
    createdAt: '2026-10-13T10:00:00.000Z',
  },
];

// ============================================================================
// PURE STATE NORMALIZATION & DOMAIN LOGIC
// ============================================================================

export function createDefaultInventoryHubState() {
  return {
    activeSection: 'fashion',
    tools: STARTER_TOOLS.map((t) => ({ ...t })),
    care: STARTER_CARE_ITEMS.map((c) => ({ ...c })),
    cart: STARTER_CART_ITEMS.map((i) => ({ ...i })),
  };
}

export function sanitizeExternalUrl(rawUrl) {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href;
    }
  } catch (_) {
    // Allow users to type "example.com" and normalize safely to https://
    if (/^[a-z0-9.-]+\.[a-z]{2,}(\/.*)?$/i.test(trimmed)) {
      try {
        return new URL(`https://${trimmed}`).href;
      } catch (_) {
        return '';
      }
    }
  }
  return '';
}

export function normalizeDateIso(raw) {
  const s = String(raw || '').trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : '';
}

export function normalizeInventoryHubState(raw) {
  const fallback = createDefaultInventoryHubState();
  if (!raw || typeof raw !== 'object') return fallback;

  const activeSection = INVENTORY_SECTIONS.includes(raw.activeSection) ? raw.activeSection : 'fashion';

  const tools = Array.isArray(raw.tools)
    ? raw.tools
        .filter((it) => it && typeof it.name === 'string' && it.name.trim())
        .map((it) => ({
          id: String(it.id || `tool-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`),
          name: String(it.name).trim(),
          category: TOOL_CATEGORIES.includes(it.category) ? it.category : 'Hardware',
          location: String(it.location || '').trim(),
          status: TOOL_STATUSES.includes(it.status) ? it.status : 'Ready',
          brand: String(it.brand || '').trim(),
          quantity: Math.max(1, Math.round(Number(it.quantity) || 1)),
          notes: String(it.notes || '').trim(),
          driveFileId: it.driveFileId ? String(it.driveFileId) : null,
          driveWebViewLink: typeof it.driveWebViewLink === 'string' ? it.driveWebViewLink : '',
          createdAt: it.createdAt || new Date().toISOString(),
          updatedAt: it.updatedAt || it.createdAt || new Date().toISOString(),
        }))
    : fallback.tools;

  const care = Array.isArray(raw.care)
    ? raw.care
        .filter((it) => it && typeof it.name === 'string' && it.name.trim())
        .map((it) => ({
          id: String(it.id || `care-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`),
          name: String(it.name).trim(),
          category: CARE_CATEGORIES.includes(it.category) ? it.category : 'Skincare',
          stockLevel: CARE_STOCK_LEVELS.includes(it.stockLevel) ? it.stockLevel : 'In Stock',
          routineTiming: CARE_ROUTINE_TIMINGS.includes(it.routineTiming) ? it.routineTiming : 'Daily',
          brand: String(it.brand || '').trim(),
          expiryDate: normalizeDateIso(it.expiryDate),
          notes: String(it.notes || '').trim(),
          driveFileId: it.driveFileId ? String(it.driveFileId) : null,
          driveWebViewLink: typeof it.driveWebViewLink === 'string' ? it.driveWebViewLink : '',
          createdAt: it.createdAt || new Date().toISOString(),
          updatedAt: it.updatedAt || it.createdAt || new Date().toISOString(),
        }))
    : fallback.care;

  const validTargets = new Set(CART_TARGET_SECTIONS.map((t) => t.id));
  const cart = Array.isArray(raw.cart)
    ? raw.cart
        .filter((it) => it && typeof it.name === 'string' && it.name.trim())
        .map((it) => {
          const targetSection = validTargets.has(it.targetSection) ? it.targetSection : 'other';
          const rawPrice = Number(it.estimatedPrice);
          return {
            id: String(it.id || `cart-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`),
            name: String(it.name).trim(),
            targetSection,
            category: String(it.category || defaultCategoryForTarget(targetSection)).trim(),
            quantity: Math.max(1, Math.round(Number(it.quantity) || 1)),
            estimatedPrice: Number.isFinite(rawPrice) && rawPrice >= 0 ? Math.round(rawPrice * 100) / 100 : 0,
            store: String(it.store || '').trim(),
            url: sanitizeExternalUrl(it.url),
            priority: CART_PRIORITIES.includes(it.priority) ? it.priority : 'Soon',
            checked: Boolean(it.checked),
            notes: String(it.notes || '').trim(),
            sourceItemId: it.sourceItemId ? String(it.sourceItemId) : null,
            driveFileId: it.driveFileId ? String(it.driveFileId) : null,
            driveWebViewLink: typeof it.driveWebViewLink === 'string' ? it.driveWebViewLink : '',
            createdAt: it.createdAt || new Date().toISOString(),
          };
        })
    : fallback.cart;

  return { activeSection, tools, care, cart };
}

export function defaultCategoryForTarget(targetSection) {
  if (targetSection === 'fashion') return 'Tops';
  if (targetSection === 'tools') return 'Hardware';
  if (targetSection === 'care') return 'Skincare';
  return 'General';
}

export function getCategoriesForTarget(targetSection) {
  if (targetSection === 'fashion') return FASHION_CATEGORIES;
  if (targetSection === 'tools') return TOOL_CATEGORIES;
  if (targetSection === 'care') return CARE_CATEGORIES;
  return ['General', 'Home', 'Books & Media', 'Gifts'];
}

export function computeExpiryStatus(expiryDate, nowDate = new Date()) {
  const iso = normalizeDateIso(expiryDate);
  if (!iso) return { state: 'none', label: '', daysRemaining: null };
  const [y, m, d] = iso.split('-').map(Number);
  const expUtc = Date.UTC(y, m - 1, d);
  const todayUtc = Date.UTC(nowDate.getFullYear(), nowDate.getMonth(), nowDate.getDate());
  const days = Math.round((expUtc - todayUtc) / 86400000);
  if (days < 0) {
    return { state: 'expired', label: `Expired ${Math.abs(days)}d ago`, daysRemaining: days };
  }
  if (days === 0) {
    return { state: 'soon', label: 'Expires today', daysRemaining: 0 };
  }
  if (days <= 30) {
    return { state: 'soon', label: `Expires in ${days}d`, daysRemaining: days };
  }
  return { state: 'ok', label: `Exp ${iso}`, daysRemaining: days };
}

export function computeCartSummary(cartItems) {
  const list = Array.isArray(cartItems) ? cartItems : [];
  let totalUnits = 0;
  let totalEstimated = 0;
  let checkedCount = 0;
  for (const item of list) {
    const qty = Math.max(1, Number(item.quantity) || 1);
    const price = Math.max(0, Number(item.estimatedPrice) || 0);
    totalUnits += qty;
    totalEstimated += qty * price;
    if (item.checked) checkedCount += 1;
  }
  return {
    lineCount: list.length,
    totalUnits,
    totalEstimated: Math.round(totalEstimated * 100) / 100,
    checkedCount,
  };
}

export function filterTools(items, { category = 'All', status = 'All', query = '' } = {}) {
  const q = String(query || '').trim().toLowerCase();
  return (Array.isArray(items) ? items : []).filter((it) => {
    if (category && category !== 'All' && it.category !== category) return false;
    if (status && status !== 'All' && it.status !== status) return false;
    if (q) {
      const hay = `${it.name} ${it.category} ${it.location} ${it.brand} ${it.status} ${it.notes}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function filterCareItems(items, { category = 'All', stockFilter = 'All', query = '' } = {}) {
  const q = String(query || '').trim().toLowerCase();
  return (Array.isArray(items) ? items : []).filter((it) => {
    if (category && category !== 'All' && it.category !== category) return false;
    if (stockFilter === 'LowOrOut') {
      if (it.stockLevel !== 'Running Low' && it.stockLevel !== 'Out') return false;
    } else if (stockFilter && stockFilter !== 'All' && it.stockLevel !== stockFilter) {
      return false;
    }
    if (q) {
      const hay = `${it.name} ${it.category} ${it.brand} ${it.routineTiming} ${it.stockLevel} ${it.notes}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function filterCartItems(items, { targetFilter = 'All', query = '' } = {}) {
  const q = String(query || '').trim().toLowerCase();
  const priorityRank = { 'Need Now': 0, Soon: 1, Wishlist: 2 };
  return (Array.isArray(items) ? items : [])
    .filter((it) => {
      if (targetFilter && targetFilter !== 'All' && it.targetSection !== targetFilter) return false;
      if (q) {
        const hay = `${it.name} ${it.category} ${it.store} ${it.priority} ${it.notes}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (a.checked !== b.checked) return a.checked ? 1 : -1;
      const pa = priorityRank[a.priority] ?? 1;
      const pb = priorityRank[b.priority] ?? 1;
      if (pa !== pb) return pa - pb;
      return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
    });
}

/**
 * Adds a restock/replacement request from Care & Health or Tools into Shopping Cart.
 * Deduplicates by sourceItemId (increments quantity instead of creating duplicates).
 */
export function enqueueRestockToCart(hubState, { targetSection, sourceItem }) {
  const next = normalizeInventoryHubState(hubState);
  if (!sourceItem || !sourceItem.name) return { state: next, added: false, incremented: false, cartItem: null };

  const existing = next.cart.find(
    (c) => c.sourceItemId && String(c.sourceItemId) === String(sourceItem.id) && c.targetSection === targetSection
  );
  if (existing) {
    existing.quantity = Math.max(1, (Number(existing.quantity) || 1) + 1);
    existing.checked = false;
    existing.priority = 'Need Now';
    return { state: next, added: false, incremented: true, cartItem: existing };
  }

  const cartItem = {
    id: `cart-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
    name: sourceItem.name,
    targetSection,
    category: sourceItem.category || defaultCategoryForTarget(targetSection),
    quantity: 1,
    estimatedPrice: 0,
    store: '',
    url: '',
    priority: sourceItem.stockLevel === 'Out' || sourceItem.status === 'Needs Maintenance' ? 'Need Now' : 'Soon',
    checked: false,
    notes: sourceItem.brand ? `Brand: ${sourceItem.brand}` : '',
    sourceItemId: String(sourceItem.id),
    driveFileId: sourceItem.driveFileId || null,
    driveWebViewLink: sourceItem.driveWebViewLink || '',
    createdAt: new Date().toISOString(),
  };
  next.cart.unshift(cartItem);
  return { state: next, added: true, incremented: false, cartItem };
}

/**
 * Transfers a purchased Shopping Cart item into its destination inventory section.
 * Returns { hubState, closetItemToAdd, destination, actionLabel }.
 */
export function purchaseCartItemToInventory(hubState, cartItemId) {
  const next = normalizeInventoryHubState(hubState);
  const idx = next.cart.findIndex((c) => String(c.id) === String(cartItemId));
  if (idx === -1) {
    return { hubState: next, closetItemToAdd: null, destination: null, actionLabel: '' };
  }

  const [item] = next.cart.splice(idx, 1);
  const nowIso = new Date().toISOString();

  if (item.targetSection === 'fashion') {
    const garment = {
      id: `closet-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
      name: item.name,
      category: FASHION_CATEGORIES.includes(item.category) ? item.category : 'Tops',
      color: 'Neutral',
      season: 'All',
      occasion: 'Everyday',
      material: '',
      notes: [item.store ? `Store: ${item.store}` : '', item.notes].filter(Boolean).join(' · '),
      wearCount: 0,
      lastWornAt: null,
      createdAt: nowIso,
      imageSource: item.driveFileId ? 'drive' : 'drive',
      assetUrl: '',
      driveFileId: item.driveFileId || null,
      driveWebViewLink: item.driveWebViewLink || '',
      hasStudioCutout: false,
    };
    return {
      hubState: next,
      closetItemToAdd: garment,
      destination: 'fashion',
      actionLabel: `Moved "${item.name}" to Fashion Closet`,
    };
  }

  if (item.targetSection === 'tools') {
    const existingTool = item.sourceItemId
      ? next.tools.find((t) => String(t.id) === String(item.sourceItemId))
      : null;
    if (existingTool) {
      existingTool.quantity = Math.max(1, (Number(existingTool.quantity) || 1) + Math.max(1, Number(item.quantity) || 1));
      existingTool.status = 'Ready';
      existingTool.updatedAt = nowIso;
      if (item.driveFileId && !existingTool.driveFileId) {
        existingTool.driveFileId = item.driveFileId;
        existingTool.driveWebViewLink = item.driveWebViewLink || '';
      }
      return {
        hubState: next,
        closetItemToAdd: null,
        destination: 'tools',
        actionLabel: `Updated "${existingTool.name}" in Tools`,
      };
    }

    next.tools.unshift({
      id: `tool-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
      name: item.name,
      category: TOOL_CATEGORIES.includes(item.category) ? item.category : 'Hardware',
      location: '',
      status: 'Ready',
      brand: item.store || '',
      quantity: Math.max(1, Number(item.quantity) || 1),
      notes: item.notes || '',
      driveFileId: item.driveFileId || null,
      driveWebViewLink: item.driveWebViewLink || '',
      createdAt: nowIso,
      updatedAt: nowIso,
    });
    return {
      hubState: next,
      closetItemToAdd: null,
      destination: 'tools',
      actionLabel: `Moved "${item.name}" to Tools`,
    };
  }

  if (item.targetSection === 'care') {
    const existingCare = item.sourceItemId
      ? next.care.find((c) => String(c.id) === String(item.sourceItemId))
      : null;
    if (existingCare) {
      existingCare.stockLevel = 'In Stock';
      existingCare.updatedAt = nowIso;
      if (item.driveFileId && !existingCare.driveFileId) {
        existingCare.driveFileId = item.driveFileId;
        existingCare.driveWebViewLink = item.driveWebViewLink || '';
      }
      return {
        hubState: next,
        closetItemToAdd: null,
        destination: 'care',
        actionLabel: `Restocked "${existingCare.name}" in Personal Care & Health`,
      };
    }

    next.care.unshift({
      id: `care-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
      name: item.name,
      category: CARE_CATEGORIES.includes(item.category) ? item.category : 'Skincare',
      stockLevel: 'In Stock',
      routineTiming: 'Daily',
      brand: item.store || '',
      expiryDate: '',
      notes: item.notes || '',
      driveFileId: item.driveFileId || null,
      driveWebViewLink: item.driveWebViewLink || '',
      createdAt: nowIso,
      updatedAt: nowIso,
    });
    return {
      hubState: next,
      closetItemToAdd: null,
      destination: 'care',
      actionLabel: `Moved "${item.name}" to Personal Care & Health`,
    };
  }

  return {
    hubState: next,
    closetItemToAdd: null,
    destination: 'cart',
    actionLabel: `Marked "${item.name}" purchased`,
  };
}

export function getTotalInventoryCount(hubState, closetState) {
  const hub = normalizeInventoryHubState(hubState);
  const fashionCount = Array.isArray(closetState?.items) ? closetState.items.length : 0;
  return fashionCount + hub.tools.length + hub.care.length + hub.cart.length;
}

// ============================================================================
// RUNTIME UI CONTROLLER
// ============================================================================

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatPrice(val) {
  const num = Number(val);
  if (!Number.isFinite(num) || num <= 0) return '';
  return `$${num.toFixed(2)}`;
}

const hubUi = {
  // Filters
  toolCategory: 'All',
  toolStatus: 'All',
  toolQuery: '',
  careCategory: 'All',
  careStock: 'All',
  careQuery: '',
  cartTarget: 'All',
  cartQuery: '',

  // Add / Edit modal state
  modal: {
    open: false,
    section: 'tools', // 'tools' | 'care' | 'cart'
    editingId: null,
    draft: null, // mutable form snapshot
    photoPreviewUrl: '',
    photoPendingBlob: null,
    photoPendingFilename: '',
    driveFileId: null,
    driveWebViewLink: '',
    isSaving: false,
    statusText: '',
    statusTone: 'info',
  },
};

const driveThumbCache = new Map();
const driveThumbPending = new Set();

function getHost() {
  return typeof window !== 'undefined' ? window.__StructuredInventoryHost || null : null;
}

function getClosetHost() {
  return typeof window !== 'undefined' ? window.__StructuredClosetHost || null : null;
}

function getHubData() {
  const host = getHost();
  if (host && typeof host.getHubState === 'function') {
    return normalizeInventoryHubState(host.getHubState());
  }
  return createDefaultInventoryHubState();
}

function commitHubData(next) {
  const host = getHost();
  if (host && typeof host.setHubState === 'function') {
    host.setHubState(next);
  }
  if (host && typeof host.saveAndSync === 'function') {
    host.saveAndSync();
  }
}

function notifyToast(msg, tone = 'coral', actionConfig = null) {
  const host = getHost();
  if (host && typeof host.showToast === 'function') {
    host.showToast(msg, tone, actionConfig);
  } else if (typeof window !== 'undefined' && typeof window.showPlannerToast === 'function') {
    window.showPlannerToast(msg, tone, actionConfig);
  }
}

function playHubSfx(name) {
  const host = getHost();
  if (host && typeof host.playSfx === 'function') {
    host.playSfx(name);
  }
}

function isDriveConnected() {
  return Boolean(
    typeof window !== 'undefined' &&
      window.GoogleIntegrations &&
      typeof window.GoogleIntegrations.isDriveConnected === 'function' &&
      window.GoogleIntegrations.isDriveConnected()
  );
}

async function ensureDriveSignedIn() {
  if (isDriveConnected()) return true;
  if (!window.GoogleIntegrations?.signInWithGoogleForDrive) {
    notifyToast('Google Drive integration is still loading.', 'warn');
    return false;
  }
  await window.GoogleIntegrations.signInWithGoogleForDrive();
  return isDriveConnected();
}

function resolveDriveThumbUrl(fileId) {
  if (!fileId) return '';
  if (driveThumbCache.has(fileId)) return driveThumbCache.get(fileId);
  if (isDriveConnected() && !driveThumbPending.has(fileId)) {
    void hydrateDriveThumb(fileId);
  }
  return '';
}

async function hydrateDriveThumb(fileId) {
  if (!fileId || !isDriveConnected() || driveThumbCache.has(fileId) || driveThumbPending.has(fileId)) return;
  driveThumbPending.add(fileId);
  try {
    const url = await window.GoogleIntegrations.getClosetDriveImageUrl(fileId);
    if (url) {
      driveThumbCache.set(fileId, url);
      renderInventoryHub();
    }
  } catch (err) {
    console.warn('Could not hydrate Inventory Drive image:', fileId, err?.message || err);
  } finally {
    driveThumbPending.delete(fileId);
  }
}

async function compressFileToJpegBlob(file, maxSide = 1024, quality = 0.86) {
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not read selected file.'));
    reader.readAsDataURL(file);
  });
  const img = await new Promise((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Could not decode image.'));
    el.src = dataUrl;
  });
  const ratio = Math.min(1, maxSide / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
  const w = Math.max(1, Math.round((img.naturalWidth || 1) * ratio));
  const h = Math.max(1, Math.round((img.naturalHeight || 1) * ratio));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  canvas.getContext('2d').drawImage(img, 0, 0, w, h);
  const blob = await new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Image encode failed.'))), 'image/jpeg', quality);
  });
  return { blob, previewUrl: canvas.toDataURL('image/jpeg', quality) };
}

function sectionIconSvg(kind) {
  if (kind === 'tools') {
    return `<svg class="w-5 h-5 text-secondarytext" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M11.42 15.17L17.25 21A2.652 2.652 0 0021 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 11-3.586-3.586l6.837-5.63m5.108-.233c.55-.164 1.163-.188 1.743-.14a4.5 4.5 0 004.486-6.336l-3.276 3.277a3.004 3.004 0 01-2.25-2.25l3.276-3.276a4.5 4.5 0 00-6.336 4.486c.091 1.076-.071 2.264-.904 2.95l-.102.085"/></svg>`;
  }
  if (kind === 'care') {
    return `<svg class="w-5 h-5 text-secondarytext" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"/></svg>`;
  }
  return `<svg class="w-5 h-5 text-secondarytext" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z"/></svg>`;
}

function renderItemThumbnailHtml(item, kind) {
  const driveUrl = item.driveFileId ? resolveDriveThumbUrl(item.driveFileId) : '';
  if (driveUrl) {
    return `
      <div class="w-14 h-14 rounded-xl bg-pillbg border border-borderline/70 overflow-hidden flex-shrink-0 flex items-center justify-center">
        <img src="${escapeHtml(driveUrl)}" alt="${escapeHtml(item.name)}" referrerpolicy="no-referrer" class="w-full h-full object-cover" onerror="this.style.display='none'" />
      </div>
    `;
  }
  if (item.driveFileId) {
    return `
      <div class="w-14 h-14 rounded-xl bg-pillbg border border-borderline/70 flex-shrink-0 flex flex-col items-center justify-center text-[10px] text-secondarytext text-center px-1" title="Photo stored in Google Drive">
        ${sectionIconSvg(kind)}
        <span class="mt-0.5 leading-none">Drive</span>
      </div>
    `;
  }
  return `
    <div class="w-14 h-14 rounded-xl bg-pillbg border border-borderline/60 flex-shrink-0 flex items-center justify-center">
      ${sectionIconSvg(kind)}
    </div>
  `;
}

// ============================================================================
// TOP-LEVEL HEADER & SECTION SWITCHING
// ============================================================================

export function syncHeaderSummary() {
  const hub = getHubData();
  const closet = getClosetHost()?.getClosetState?.();
  const fashionCount = Array.isArray(closet?.items) ? closet.items.length : 0;
  const outfitsCount = Array.isArray(closet?.outfits) ? closet.outfits.length : 0;
  const summaryEl = document.getElementById('ai-closet-header-summary');
  const titleEl = document.getElementById('inventory-header-title');

  if (titleEl) {
    titleEl.textContent = 'Inventory';
  }

  if (summaryEl) {
    if (hub.activeSection === 'fashion') {
      summaryEl.textContent = `${fashionCount} pieces · ${outfitsCount} outfits`;
    } else if (hub.activeSection === 'tools') {
      const attention = hub.tools.filter((t) => t.status !== 'Ready').length;
      summaryEl.textContent = attention > 0 ? `${hub.tools.length} tools · ${attention} need attention` : `${hub.tools.length} tools · all ready`;
    } else if (hub.activeSection === 'care') {
      const low = hub.care.filter((c) => c.stockLevel !== 'In Stock').length;
      summaryEl.textContent = low > 0 ? `${hub.care.length} items · ${low} low or out` : `${hub.care.length} items · stocked`;
    } else {
      const cartStats = computeCartSummary(hub.cart);
      const est = cartStats.totalEstimated > 0 ? ` · Est. $${cartStats.totalEstimated.toFixed(2)}` : '';
      summaryEl.textContent = `${cartStats.lineCount} in cart${est}`;
    }
  }

  // Update Cart tab label with live count
  const cartTabBtn = document.getElementById('inventory-sec-cart');
  if (cartTabBtn) {
    cartTabBtn.textContent = hub.cart.length > 0 ? `Cart · ${hub.cart.length}` : 'Cart';
  }
}

export function setInventorySection(sectionId) {
  if (!INVENTORY_SECTIONS.includes(sectionId)) return;
  const hub = getHubData();
  if (hub.activeSection !== sectionId) {
    hub.activeSection = sectionId;
    commitHubData(hub);
    playHubSfx('tick');
  }
  renderInventoryHub();
}

export function getActiveInventorySection() {
  return getHubData().activeSection;
}

export function renderInventoryHub() {
  const hub = getHubData();
  const fashionPane = document.getElementById('inventory-fashion-pane');
  const hubWorkspace = document.getElementById('inventory-hub-workspace');

  // Sync top 4-section switcher styles
  INVENTORY_SECTIONS.forEach((sec) => {
    const btn = document.getElementById(`inventory-sec-${sec}`);
    if (!btn) return;
    const active = hub.activeSection === sec;
    btn.className = `tactile-btn min-h-[40px] py-2 px-2 rounded-xl text-xs whitespace-nowrap shrink-0 transition ${
      active
        ? 'bg-coral text-onaccent font-semibold'
        : 'text-secondarytext hover:text-primarytext font-medium'
    }`;
  });

  syncHeaderSummary();

  // Sync Drive header button even when Fashion pane is hidden
  syncDriveHeaderButtonFallback();

  if (hub.activeSection === 'fashion') {
    fashionPane?.classList.remove('hidden');
    hubWorkspace?.classList.add('hidden');
    window.AICloset?.render?.();
  } else {
    fashionPane?.classList.add('hidden');
    hubWorkspace?.classList.remove('hidden');
    if (hubWorkspace) {
      if (hub.activeSection === 'tools') {
        hubWorkspace.innerHTML = renderToolsSectionHtml(hub);
        bindToolsSectionEvents();
      } else if (hub.activeSection === 'care') {
        hubWorkspace.innerHTML = renderCareSectionHtml(hub);
        bindCareSectionEvents();
      } else {
        hubWorkspace.innerHTML = renderCartSectionHtml(hub);
        bindCartSectionEvents();
      }
    }
  }

  if (hubUi.modal.open) {
    renderHubModal();
  }
}

function syncDriveHeaderButtonFallback() {
  const driveActionBtn = document.getElementById('ai-closet-drive-header-btn');
  if (!driveActionBtn) return;
  const connected = isDriveConnected();
  if (connected) {
    const user = window.GoogleIntegrations?.getDriveUserInfo?.();
    driveActionBtn.innerHTML = `
      <svg class="w-3.5 h-3.5 text-lime flex-shrink-0" fill="none" stroke="currentColor" stroke-width="2.1" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5"/></svg>
      <span class="truncate max-w-[110px]">Drive Linked</span>
    `;
    driveActionBtn.title = `Connected: ${user?.email || 'Google Drive'}`;
  } else {
    driveActionBtn.innerHTML = `
      <svg class="w-4 h-4 flex-shrink-0" viewBox="0 0 48 48" aria-hidden="true">
        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
      </svg>
      <span>Connect Drive</span>
    `;
    driveActionBtn.title = 'Sign in with Google to store Inventory photos in Google Drive';
  }
}

// ============================================================================
// TOOLS SECTION RENDERER & EVENTS
// ============================================================================

function toolStatusToneClass(status) {
  if (status === 'Needs Maintenance') return 'text-amber';
  if (status === 'Lent Out') return 'text-coral';
  return 'text-lime';
}

function renderToolsSectionHtml(hub) {
  const filtered = filterTools(hub.tools, {
    category: hubUi.toolCategory,
    status: hubUi.toolStatus,
    query: hubUi.toolQuery,
  });
  const readyCount = hub.tools.filter((t) => t.status === 'Ready').length;
  const maintenanceCount = hub.tools.filter((t) => t.status === 'Needs Maintenance').length;
  const lentCount = hub.tools.filter((t) => t.status === 'Lent Out').length;

  const categoryButtons = ['All', ...TOOL_CATEGORIES]
    .map((cat) => {
      const active = hubUi.toolCategory === cat;
      return `
        <button
          type="button"
          data-tool-cat="${escapeHtml(cat)}"
          class="tactile-btn min-h-[36px] px-3 py-1.5 rounded-xl text-xs whitespace-nowrap shrink-0 transition border ${
            active
              ? 'bg-coral text-onaccent border-coral font-semibold'
              : 'bg-cardbg border-borderline text-secondarytext hover:text-primarytext font-medium'
          }"
        >${escapeHtml(cat)}</button>
      `;
    })
    .join('');

  const statusButtons = ['All', ...TOOL_STATUSES]
    .map((st) => {
      const active = hubUi.toolStatus === st;
      return `
        <button
          type="button"
          data-tool-status-filter="${escapeHtml(st)}"
          class="tactile-btn min-h-[34px] px-2.5 py-1 rounded-lg text-[11px] whitespace-nowrap shrink-0 transition ${
            active
              ? 'bg-pillbg text-primarytext font-semibold border border-borderline'
              : 'text-secondarytext hover:text-primarytext font-medium border border-transparent'
          }"
        >${escapeHtml(st)}</button>
      `;
    })
    .join('');

  const cardsHtml =
    filtered.length === 0
      ? `
        <div class="bg-cardbg border border-borderline rounded-2xl p-6 text-center space-y-2">
          <p class="font-display text-sm font-bold text-primarytext">No tools match this view</p>
          <p class="text-xs text-secondarytext">Add hardware, tech gear, or everyday tools with the + button below.</p>
          <button type="button" id="tools-empty-add-btn" class="tactile-btn mt-1 min-h-[40px] px-4 py-2 rounded-xl bg-coral text-onaccent text-xs font-semibold whitespace-nowrap">Add Tool</button>
        </div>
      `
      : `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          ${filtered
            .map((tool) => {
              const metaParts = [
                tool.category,
                tool.location || null,
                tool.brand || null,
                tool.quantity > 1 ? `Qty ${tool.quantity}` : null,
              ].filter(Boolean);
              return `
                <article class="bg-cardbg border border-borderline rounded-2xl p-3.5 flex flex-col gap-3">
                  <div class="flex items-start gap-3 min-w-0">
                    <button type="button" data-tool-edit="${escapeHtml(tool.id)}" class="flex-shrink-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral rounded-xl" title="Edit ${escapeHtml(tool.name)}">
                      ${renderItemThumbnailHtml(tool, 'tools')}
                    </button>
                    <div class="min-w-0 flex-1 space-y-1">
                      <button type="button" data-tool-edit="${escapeHtml(tool.id)}" class="block w-full text-left font-display text-sm font-bold text-primarytext hover:text-coral transition truncate">
                        ${escapeHtml(tool.name)}
                      </button>
                      <p class="text-xs text-secondarytext truncate tabular-nums">
                        ${metaParts.map((m) => escapeHtml(m)).join(' · ')}
                      </p>
                      <p class="text-xs font-medium ${toolStatusToneClass(tool.status)}">
                        ${escapeHtml(tool.status)}
                      </p>
                      ${tool.notes ? `<p class="text-xs text-mutedtext line-clamp-2 pt-0.5">${escapeHtml(tool.notes)}</p>` : ''}
                    </div>
                  </div>
                  <div class="flex items-center justify-between gap-2 pt-2 border-t border-borderline/60">
                    <button
                      type="button"
                      data-tool-cycle-status="${escapeHtml(tool.id)}"
                      class="tactile-btn min-h-[36px] px-3 py-1.5 rounded-xl bg-pillbg border border-borderline hover:border-coral text-xs font-medium text-primarytext whitespace-nowrap"
                    >Cycle Status</button>
                    <div class="flex items-center gap-1.5">
                      <button
                        type="button"
                        data-tool-to-cart="${escapeHtml(tool.id)}"
                        class="tactile-btn min-h-[36px] px-3 py-1.5 rounded-xl bg-pillbg border border-borderline hover:border-coral text-xs font-medium text-secondarytext hover:text-primarytext whitespace-nowrap"
                      >Add to Cart</button>
                      <button
                        type="button"
                        data-tool-edit="${escapeHtml(tool.id)}"
                        class="tactile-btn min-h-[36px] px-3 py-1.5 rounded-xl bg-pillbg border border-borderline hover:border-coral text-xs font-medium text-primarytext whitespace-nowrap"
                      >Edit</button>
                    </div>
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>
      `;

  return `
    <div class="space-y-3.5">
      <div class="flex items-center justify-between gap-2 text-xs text-secondarytext tabular-nums px-0.5">
        <span>${readyCount} Ready · ${maintenanceCount} Maintenance · ${lentCount} Lent Out</span>
        <button type="button" id="tools-quick-add-btn" class="tactile-btn min-h-[34px] px-3 py-1 rounded-xl bg-cardbg border border-borderline hover:border-coral text-xs font-semibold text-primarytext whitespace-nowrap">+ Tool</button>
      </div>

      <div class="space-y-2">
        <input
          id="tools-search-input"
          type="search"
          value="${escapeHtml(hubUi.toolQuery)}"
          placeholder="Search tools, locations, or brands..."
          class="w-full min-h-[42px] bg-cardbg border border-borderline focus:border-coral rounded-xl px-3.5 py-2 text-xs text-primarytext placeholder-mutedtext focus:outline-none"
        />
        <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          ${categoryButtons}
        </div>
        <div class="flex items-center gap-1 overflow-x-auto no-scrollbar">
          ${statusButtons}
        </div>
      </div>

      ${cardsHtml}
    </div>
  `;
}

function bindToolsSectionEvents() {
  const root = document.getElementById('inventory-hub-workspace');
  if (!root) return;

  const search = document.getElementById('tools-search-input');
  search?.addEventListener('input', (e) => {
    hubUi.toolQuery = e.target.value;
    const pos = e.target.selectionStart;
    renderInventoryHub();
    const nextInput = document.getElementById('tools-search-input');
    if (nextInput) {
      nextInput.focus();
      if (typeof pos === 'number') nextInput.setSelectionRange(pos, pos);
    }
  });

  document.getElementById('tools-quick-add-btn')?.addEventListener('click', () => openHubAddModal('tools'));
  document.getElementById('tools-empty-add-btn')?.addEventListener('click', () => openHubAddModal('tools'));

  root.querySelectorAll('[data-tool-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      hubUi.toolCategory = btn.getAttribute('data-tool-cat') || 'All';
      playHubSfx('tick');
      renderInventoryHub();
    });
  });

  root.querySelectorAll('[data-tool-status-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      hubUi.toolStatus = btn.getAttribute('data-tool-status-filter') || 'All';
      playHubSfx('tick');
      renderInventoryHub();
    });
  });

  root.querySelectorAll('[data-tool-edit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openHubEditModal('tools', btn.getAttribute('data-tool-edit'));
    });
  });

  root.querySelectorAll('[data-tool-cycle-status]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-tool-cycle-status');
      const hub = getHubData();
      const target = hub.tools.find((t) => String(t.id) === String(id));
      if (!target) return;
      const idx = TOOL_STATUSES.indexOf(target.status);
      target.status = TOOL_STATUSES[(idx + 1) % TOOL_STATUSES.length];
      target.updatedAt = new Date().toISOString();
      commitHubData(hub);
      playHubSfx('tick');
      renderInventoryHub();
    });
  });

  root.querySelectorAll('[data-tool-to-cart]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-tool-to-cart');
      const hub = getHubData();
      const tool = hub.tools.find((t) => String(t.id) === String(id));
      if (!tool) return;
      const res = enqueueRestockToCart(hub, { targetSection: 'tools', sourceItem: tool });
      commitHubData(res.state);
      playHubSfx('complete');
      notifyToast(
        res.incremented ? `Increased "${tool.name}" quantity in Cart` : `Added "${tool.name}" to Shopping Cart`,
        'ok',
        { label: 'View Cart', onClick: () => setInventorySection('cart') }
      );
      renderInventoryHub();
    });
  });
}

// ============================================================================
// PERSONAL CARE & HEALTH SECTION RENDERER & EVENTS
// ============================================================================

function careStockToneClass(stockLevel) {
  if (stockLevel === 'Out') return 'text-coral';
  if (stockLevel === 'Running Low') return 'text-amber';
  return 'text-lime';
}

function renderCareSectionHtml(hub) {
  const filtered = filterCareItems(hub.care, {
    category: hubUi.careCategory,
    stockFilter: hubUi.careStock,
    query: hubUi.careQuery,
  });
  const inStockCount = hub.care.filter((c) => c.stockLevel === 'In Stock').length;
  const lowCount = hub.care.filter((c) => c.stockLevel === 'Running Low').length;
  const outCount = hub.care.filter((c) => c.stockLevel === 'Out').length;

  const categoryButtons = ['All', ...CARE_CATEGORIES]
    .map((cat) => {
      const active = hubUi.careCategory === cat;
      return `
        <button
          type="button"
          data-care-cat="${escapeHtml(cat)}"
          class="tactile-btn min-h-[36px] px-3 py-1.5 rounded-xl text-xs whitespace-nowrap shrink-0 transition border ${
            active
              ? 'bg-coral text-onaccent border-coral font-semibold'
              : 'bg-cardbg border-borderline text-secondarytext hover:text-primarytext font-medium'
          }"
        >${escapeHtml(cat)}</button>
      `;
    })
    .join('');

  const stockFilters = [
    { id: 'All', label: 'All Stock' },
    { id: 'LowOrOut', label: 'Needs Restock' },
    { id: 'In Stock', label: 'In Stock' },
  ]
    .map((f) => {
      const active = hubUi.careStock === f.id;
      return `
        <button
          type="button"
          data-care-stock-filter="${escapeHtml(f.id)}"
          class="tactile-btn min-h-[34px] px-2.5 py-1 rounded-lg text-[11px] whitespace-nowrap shrink-0 transition ${
            active
              ? 'bg-pillbg text-primarytext font-semibold border border-borderline'
              : 'text-secondarytext hover:text-primarytext font-medium border border-transparent'
          }"
        >${escapeHtml(f.label)}</button>
      `;
    })
    .join('');

  const cardsHtml =
    filtered.length === 0
      ? `
        <div class="bg-cardbg border border-borderline rounded-2xl p-6 text-center space-y-2">
          <p class="font-display text-sm font-bold text-primarytext">No Personal Care & Health items here</p>
          <p class="text-xs text-secondarytext">Track skincare, supplements, grooming, and health essentials with stock alerts.</p>
          <button type="button" id="care-empty-add-btn" class="tactile-btn mt-1 min-h-[40px] px-4 py-2 rounded-xl bg-coral text-onaccent text-xs font-semibold whitespace-nowrap">Add Item</button>
        </div>
      `
      : `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          ${filtered
            .map((item) => {
              const exp = computeExpiryStatus(item.expiryDate);
              const inCartAlready = hub.cart.some(
                (c) => c.sourceItemId && String(c.sourceItemId) === String(item.id)
              );
              const needsRestock = item.stockLevel === 'Running Low' || item.stockLevel === 'Out';
              const metaParts = [item.category, item.routineTiming, item.brand || null].filter(Boolean);
              const expColor =
                exp.state === 'expired' ? 'text-coral font-medium' : exp.state === 'soon' ? 'text-amber font-medium' : 'text-mutedtext';
              return `
                <article class="bg-cardbg border border-borderline rounded-2xl p-3.5 flex flex-col gap-3">
                  <div class="flex items-start gap-3 min-w-0">
                    <button type="button" data-care-edit="${escapeHtml(item.id)}" class="flex-shrink-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral rounded-xl" title="Edit ${escapeHtml(item.name)}">
                      ${renderItemThumbnailHtml(item, 'care')}
                    </button>
                    <div class="min-w-0 flex-1 space-y-1">
                      <button type="button" data-care-edit="${escapeHtml(item.id)}" class="block w-full text-left font-display text-sm font-bold text-primarytext hover:text-coral transition truncate">
                        ${escapeHtml(item.name)}
                      </button>
                      <p class="text-xs text-secondarytext truncate">
                        ${metaParts.map((m) => escapeHtml(m)).join(' · ')}
                      </p>
                      <div class="flex items-center flex-wrap gap-x-2 gap-y-0.5 text-xs tabular-nums">
                        <span class="font-medium ${careStockToneClass(item.stockLevel)}">${escapeHtml(item.stockLevel)}</span>
                        ${exp.label ? `<span class="text-mutedtext" aria-hidden="true">·</span><span class="${expColor}">${escapeHtml(exp.label)}</span>` : ''}
                      </div>
                      ${item.notes ? `<p class="text-xs text-mutedtext line-clamp-2 pt-0.5">${escapeHtml(item.notes)}</p>` : ''}
                    </div>
                  </div>
                  <div class="flex items-center justify-between gap-2 pt-2 border-t border-borderline/60">
                    <button
                      type="button"
                      data-care-cycle-stock="${escapeHtml(item.id)}"
                      class="tactile-btn min-h-[36px] px-3 py-1.5 rounded-xl bg-pillbg border border-borderline hover:border-coral text-xs font-medium text-primarytext whitespace-nowrap"
                    >Update Stock</button>
                    <div class="flex items-center gap-1.5">
                      <button
                        type="button"
                        data-care-to-cart="${escapeHtml(item.id)}"
                        class="tactile-btn min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                          needsRestock && !inCartAlready
                            ? 'bg-coral text-onaccent'
                            : 'bg-pillbg border border-borderline hover:border-coral text-primarytext'
                        }"
                      >${inCartAlready ? 'In Cart +1' : 'Add to Cart'}</button>
                      <button
                        type="button"
                        data-care-edit="${escapeHtml(item.id)}"
                        class="tactile-btn min-h-[36px] px-3 py-1.5 rounded-xl bg-pillbg border border-borderline hover:border-coral text-xs font-medium text-primarytext whitespace-nowrap"
                      >Edit</button>
                    </div>
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>
      `;

  return `
    <div class="space-y-3.5">
      <div class="flex items-center justify-between gap-2 text-xs text-secondarytext tabular-nums px-0.5">
        <span>${inStockCount} In Stock · ${lowCount} Low · ${outCount} Out</span>
        <button type="button" id="care-quick-add-btn" class="tactile-btn min-h-[34px] px-3 py-1 rounded-xl bg-cardbg border border-borderline hover:border-coral text-xs font-semibold text-primarytext whitespace-nowrap">+ Care Item</button>
      </div>

      <div class="space-y-2">
        <input
          id="care-search-input"
          type="search"
          value="${escapeHtml(hubUi.careQuery)}"
          placeholder="Search skincare, supplements, grooming..."
          class="w-full min-h-[42px] bg-cardbg border border-borderline focus:border-coral rounded-xl px-3.5 py-2 text-xs text-primarytext placeholder-mutedtext focus:outline-none"
        />
        <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          ${categoryButtons}
        </div>
        <div class="flex items-center gap-1 overflow-x-auto no-scrollbar">
          ${stockFilters}
        </div>
      </div>

      ${cardsHtml}
    </div>
  `;
}

function bindCareSectionEvents() {
  const root = document.getElementById('inventory-hub-workspace');
  if (!root) return;

  const search = document.getElementById('care-search-input');
  search?.addEventListener('input', (e) => {
    hubUi.careQuery = e.target.value;
    const pos = e.target.selectionStart;
    renderInventoryHub();
    const nextInput = document.getElementById('care-search-input');
    if (nextInput) {
      nextInput.focus();
      if (typeof pos === 'number') nextInput.setSelectionRange(pos, pos);
    }
  });

  document.getElementById('care-quick-add-btn')?.addEventListener('click', () => openHubAddModal('care'));
  document.getElementById('care-empty-add-btn')?.addEventListener('click', () => openHubAddModal('care'));

  root.querySelectorAll('[data-care-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      hubUi.careCategory = btn.getAttribute('data-care-cat') || 'All';
      playHubSfx('tick');
      renderInventoryHub();
    });
  });

  root.querySelectorAll('[data-care-stock-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      hubUi.careStock = btn.getAttribute('data-care-stock-filter') || 'All';
      playHubSfx('tick');
      renderInventoryHub();
    });
  });

  root.querySelectorAll('[data-care-edit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openHubEditModal('care', btn.getAttribute('data-care-edit'));
    });
  });

  root.querySelectorAll('[data-care-cycle-stock]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-care-cycle-stock');
      const hub = getHubData();
      const target = hub.care.find((c) => String(c.id) === String(id));
      if (!target) return;
      const idx = CARE_STOCK_LEVELS.indexOf(target.stockLevel);
      target.stockLevel = CARE_STOCK_LEVELS[(idx + 1) % CARE_STOCK_LEVELS.length];
      target.updatedAt = new Date().toISOString();
      commitHubData(hub);
      playHubSfx('tick');
      renderInventoryHub();
    });
  });

  root.querySelectorAll('[data-care-to-cart]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-care-to-cart');
      const hub = getHubData();
      const careItem = hub.care.find((c) => String(c.id) === String(id));
      if (!careItem) return;
      const res = enqueueRestockToCart(hub, { targetSection: 'care', sourceItem: careItem });
      commitHubData(res.state);
      playHubSfx('complete');
      notifyToast(
        res.incremented ? `Increased "${careItem.name}" quantity in Cart` : `Added "${careItem.name}" to Shopping Cart`,
        'ok',
        { label: 'View Cart', onClick: () => setInventorySection('cart') }
      );
      renderInventoryHub();
    });
  });
}

// ============================================================================
// SHOPPING CART SECTION RENDERER & EVENTS
// ============================================================================

function targetSectionLabel(targetId) {
  return CART_TARGET_SECTIONS.find((t) => t.id === targetId)?.label || 'Other';
}

function priorityToneClass(priority) {
  if (priority === 'Need Now') return 'text-coral';
  if (priority === 'Soon') return 'text-amber';
  return 'text-secondarytext';
}

function renderCartSectionHtml(hub) {
  const stats = computeCartSummary(hub.cart);
  const filtered = filterCartItems(hub.cart, {
    targetFilter: hubUi.cartTarget,
    query: hubUi.cartQuery,
  });

  const targetFilters = [{ id: 'All', label: 'All' }, ...CART_TARGET_SECTIONS]
    .map((sec) => {
      const active = hubUi.cartTarget === sec.id;
      return `
        <button
          type="button"
          data-cart-target-filter="${escapeHtml(sec.id)}"
          class="tactile-btn min-h-[36px] px-3 py-1.5 rounded-xl text-xs whitespace-nowrap shrink-0 transition border ${
            active
              ? 'bg-coral text-onaccent border-coral font-semibold'
              : 'bg-cardbg border-borderline text-secondarytext hover:text-primarytext font-medium'
          }"
        >${escapeHtml(sec.label)}</button>
      `;
    })
    .join('');

  const checkedBannerHtml =
    stats.checkedCount > 0
      ? `
        <div class="bg-cardbg border border-borderline rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2">
          <span class="text-xs font-medium text-primarytext tabular-nums">${stats.checkedCount} checked item${stats.checkedCount > 1 ? 's' : ''} ready</span>
          <button type="button" id="cart-move-checked-btn" class="tactile-btn min-h-[38px] px-3.5 py-1.5 rounded-xl bg-coral text-onaccent text-xs font-semibold whitespace-nowrap">
            Move Checked to Inventory
          </button>
        </div>
      `
      : '';

  const listHtml =
    filtered.length === 0
      ? `
        <div class="bg-cardbg border border-borderline rounded-2xl p-6 text-center space-y-2">
          <p class="font-display text-sm font-bold text-primarytext">Shopping Cart is clear</p>
          <p class="text-xs text-secondarytext">Add items to buy here, or tap "Add to Cart" on any Tool or Personal Care item.</p>
          <button type="button" id="cart-empty-add-btn" class="tactile-btn mt-1 min-h-[40px] px-4 py-2 rounded-xl bg-coral text-onaccent text-xs font-semibold whitespace-nowrap">Add to Cart</button>
        </div>
      `
      : `
        <div class="space-y-2.5">
          ${filtered
            .map((item) => {
              const lineTotal = item.estimatedPrice > 0 ? formatPrice(item.estimatedPrice * item.quantity) : '';
              const metaParts = [
                targetSectionLabel(item.targetSection),
                item.category || null,
                item.store || null,
              ].filter(Boolean);
              const moveLabel =
                item.targetSection === 'other'
                  ? 'Mark Bought'
                  : `Bought → ${item.targetSection === 'care' ? 'Care' : targetSectionLabel(item.targetSection)}`;
              return `
                <article class="bg-cardbg border border-borderline rounded-2xl p-3.5 space-y-3 ${item.checked ? 'opacity-80' : ''}">
                  <div class="flex items-start gap-3 min-w-0">
                    <button
                      type="button"
                      data-cart-toggle-check="${escapeHtml(item.id)}"
                      aria-label="${item.checked ? 'Uncheck' : 'Check'} ${escapeHtml(item.name)}"
                      class="tactile-btn w-6 h-6 mt-0.5 rounded-lg border flex items-center justify-center flex-shrink-0 transition ${
                        item.checked
                          ? 'bg-coral border-coral text-onaccent'
                          : 'bg-pillbg border-borderline hover:border-coral text-transparent'
                      }"
                    >
                      <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2.6" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5"/></svg>
                    </button>

                    ${item.driveFileId ? renderItemThumbnailHtml(item, 'cart') : ''}

                    <div class="min-w-0 flex-1 space-y-1">
                      <div class="flex items-start justify-between gap-2">
                        <button type="button" data-cart-edit="${escapeHtml(item.id)}" class="text-left font-display text-sm font-bold text-primarytext hover:text-coral transition truncate ${item.checked ? 'line-through text-secondarytext' : ''}">
                          ${escapeHtml(item.name)}
                        </button>
                        ${lineTotal ? `<span class="text-xs font-semibold text-primarytext tabular-nums flex-shrink-0">${escapeHtml(lineTotal)}</span>` : ''}
                      </div>
                      <p class="text-xs text-secondarytext truncate">
                        ${metaParts.map((m) => escapeHtml(m)).join(' · ')}
                      </p>
                      <div class="flex items-center flex-wrap gap-x-2 gap-y-0.5 text-xs">
                        <span class="font-medium ${priorityToneClass(item.priority)}">${escapeHtml(item.priority)}</span>
                        ${item.url ? `<span class="text-mutedtext" aria-hidden="true">·</span><a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer" class="text-coral hover:underline">Open Link</a>` : ''}
                      </div>
                      ${item.notes ? `<p class="text-xs text-mutedtext line-clamp-2 pt-0.5">${escapeHtml(item.notes)}</p>` : ''}
                    </div>
                  </div>

                  <div class="flex items-center justify-between gap-2 pt-2 border-t border-borderline/60 flex-wrap">
                    <div class="inline-flex items-center gap-1 bg-pillbg border border-borderline rounded-xl p-0.5">
                      <button type="button" data-cart-qty-dec="${escapeHtml(item.id)}" aria-label="Decrease quantity" class="tactile-btn w-8 h-8 rounded-lg hover:bg-cardbg text-sm font-semibold text-primarytext flex items-center justify-center">−</button>
                      <span class="min-w-[26px] text-center text-xs font-semibold text-primarytext tabular-nums">${item.quantity}</span>
                      <button type="button" data-cart-qty-inc="${escapeHtml(item.id)}" aria-label="Increase quantity" class="tactile-btn w-8 h-8 rounded-lg hover:bg-cardbg text-sm font-semibold text-primarytext flex items-center justify-center">+</button>
                    </div>
                    <div class="flex items-center gap-1.5">
                      <button
                        type="button"
                        data-cart-purchase="${escapeHtml(item.id)}"
                        class="tactile-btn min-h-[36px] px-3 py-1.5 rounded-xl bg-coral text-onaccent text-xs font-semibold whitespace-nowrap"
                      >${escapeHtml(moveLabel)}</button>
                      <button
                        type="button"
                        data-cart-edit="${escapeHtml(item.id)}"
                        class="tactile-btn min-h-[36px] px-3 py-1.5 rounded-xl bg-pillbg border border-borderline hover:border-coral text-xs font-medium text-primarytext whitespace-nowrap"
                      >Edit</button>
                    </div>
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>
      `;

  return `
    <div class="space-y-3.5">
      <div class="flex items-center justify-between gap-2 text-xs text-secondarytext tabular-nums px-0.5">
        <span>${stats.totalUnits} unit${stats.totalUnits === 1 ? '' : 's'} · Est. $${stats.totalEstimated.toFixed(2)}</span>
        <button type="button" id="cart-quick-add-btn" class="tactile-btn min-h-[34px] px-3 py-1 rounded-xl bg-cardbg border border-borderline hover:border-coral text-xs font-semibold text-primarytext whitespace-nowrap">+ Cart Item</button>
      </div>

      ${checkedBannerHtml}

      <div class="space-y-2">
        <input
          id="cart-search-input"
          type="search"
          value="${escapeHtml(hubUi.cartQuery)}"
          placeholder="Search shopping cart or store..."
          class="w-full min-h-[42px] bg-cardbg border border-borderline focus:border-coral rounded-xl px-3.5 py-2 text-xs text-primarytext placeholder-mutedtext focus:outline-none"
        />
        <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          ${targetFilters}
        </div>
      </div>

      ${listHtml}
    </div>
  `;
}

function executeCartPurchase(cartItemId) {
  const hub = getHubData();
  const res = purchaseCartItemToInventory(hub, cartItemId);
  if (!res.destination) return;

  if (res.closetItemToAdd) {
    const closetHost = getClosetHost();
    if (closetHost && typeof closetHost.getClosetState === 'function') {
      const closet = closetHost.getClosetState();
      closet.items.unshift(res.closetItemToAdd);
      closetHost.setClosetState(closet);
    }
  }

  commitHubData(res.hubState);
  playHubSfx('complete');
  const jumpAction =
    res.destination && res.destination !== 'cart'
      ? { label: 'Open', onClick: () => setInventorySection(res.destination) }
      : null;
  notifyToast(res.actionLabel, 'ok', jumpAction);
  renderInventoryHub();
}

function bindCartSectionEvents() {
  const root = document.getElementById('inventory-hub-workspace');
  if (!root) return;

  const search = document.getElementById('cart-search-input');
  search?.addEventListener('input', (e) => {
    hubUi.cartQuery = e.target.value;
    const pos = e.target.selectionStart;
    renderInventoryHub();
    const nextInput = document.getElementById('cart-search-input');
    if (nextInput) {
      nextInput.focus();
      if (typeof pos === 'number') nextInput.setSelectionRange(pos, pos);
    }
  });

  document.getElementById('cart-quick-add-btn')?.addEventListener('click', () => openHubAddModal('cart'));
  document.getElementById('cart-empty-add-btn')?.addEventListener('click', () => openHubAddModal('cart'));

  document.getElementById('cart-move-checked-btn')?.addEventListener('click', () => {
    let hub = getHubData();
    const checkedIds = hub.cart.filter((c) => c.checked).map((c) => c.id);
    if (checkedIds.length === 0) return;

    const closetHost = getClosetHost();
    const closet = closetHost?.getClosetState?.();
    let closetChanged = false;
    let movedCount = 0;

    for (const id of checkedIds) {
      const res = purchaseCartItemToInventory(hub, id);
      hub = res.hubState;
      if (res.destination) movedCount += 1;
      if (res.closetItemToAdd && closet) {
        closet.items.unshift(res.closetItemToAdd);
        closetChanged = true;
      }
    }

    if (closetChanged && closetHost) {
      closetHost.setClosetState(closet);
    }
    commitHubData(hub);
    playHubSfx('complete');
    notifyToast(`Moved ${movedCount} purchased item${movedCount === 1 ? '' : 's'} into Inventory`, 'ok');
    renderInventoryHub();
  });

  root.querySelectorAll('[data-cart-target-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      hubUi.cartTarget = btn.getAttribute('data-cart-target-filter') || 'All';
      playHubSfx('tick');
      renderInventoryHub();
    });
  });

  root.querySelectorAll('[data-cart-toggle-check]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-cart-toggle-check');
      const hub = getHubData();
      const item = hub.cart.find((c) => String(c.id) === String(id));
      if (!item) return;
      item.checked = !item.checked;
      commitHubData(hub);
      playHubSfx('tick');
      renderInventoryHub();
    });
  });

  root.querySelectorAll('[data-cart-qty-inc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-cart-qty-inc');
      const hub = getHubData();
      const item = hub.cart.find((c) => String(c.id) === String(id));
      if (!item) return;
      item.quantity = Math.max(1, (Number(item.quantity) || 1) + 1);
      commitHubData(hub);
      playHubSfx('tick');
      renderInventoryHub();
    });
  });

  root.querySelectorAll('[data-cart-qty-dec]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-cart-qty-dec');
      const hub = getHubData();
      const item = hub.cart.find((c) => String(c.id) === String(id));
      if (!item) return;
      item.quantity = Math.max(1, (Number(item.quantity) || 1) - 1);
      commitHubData(hub);
      playHubSfx('tick');
      renderInventoryHub();
    });
  });

  root.querySelectorAll('[data-cart-purchase]').forEach((btn) => {
    btn.addEventListener('click', () => {
      executeCartPurchase(btn.getAttribute('data-cart-purchase'));
    });
  });

  root.querySelectorAll('[data-cart-edit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openHubEditModal('cart', btn.getAttribute('data-cart-edit'));
    });
  });
}

// ============================================================================
// ADD / EDIT MODAL (TOOLS · PERSONAL CARE & HEALTH · SHOPPING CART)
// ============================================================================

function makeBlankDraft(section) {
  if (section === 'tools') {
    return {
      name: '',
      category: TOOL_CATEGORIES[0],
      location: '',
      status: 'Ready',
      brand: '',
      quantity: 1,
      notes: '',
    };
  }
  if (section === 'care') {
    return {
      name: '',
      category: CARE_CATEGORIES[0],
      stockLevel: 'In Stock',
      routineTiming: 'Daily',
      brand: '',
      expiryDate: '',
      notes: '',
    };
  }
  return {
    name: '',
    targetSection: 'care',
    category: defaultCategoryForTarget('care'),
    quantity: 1,
    estimatedPrice: '',
    store: '',
    url: '',
    priority: 'Soon',
    notes: '',
    sourceItemId: null,
  };
}

export function openHubAddModal(section) {
  const sec = section === 'tools' || section === 'care' || section === 'cart' ? section : 'tools';
  hubUi.modal = {
    open: true,
    section: sec,
    editingId: null,
    draft: makeBlankDraft(sec),
    photoPreviewUrl: '',
    photoPendingBlob: null,
    photoPendingFilename: '',
    driveFileId: null,
    driveWebViewLink: '',
    isSaving: false,
    statusText: '',
    statusTone: 'info',
  };
  renderHubModal();
}

export function openHubEditModal(section, itemId) {
  const hub = getHubData();
  const list = section === 'tools' ? hub.tools : section === 'care' ? hub.care : hub.cart;
  const existing = list.find((it) => String(it.id) === String(itemId));
  if (!existing) return;

  hubUi.modal = {
    open: true,
    section,
    editingId: existing.id,
    draft: {
      ...existing,
      estimatedPrice: existing.estimatedPrice > 0 ? String(existing.estimatedPrice) : '',
    },
    photoPreviewUrl: existing.driveFileId ? resolveDriveThumbUrl(existing.driveFileId) : '',
    photoPendingBlob: null,
    photoPendingFilename: '',
    driveFileId: existing.driveFileId || null,
    driveWebViewLink: existing.driveWebViewLink || '',
    isSaving: false,
    statusText: '',
    statusTone: 'info',
  };
  renderHubModal();
}

export function closeHubModal() {
  hubUi.modal.open = false;
  hubUi.modal.isSaving = false;
  document.getElementById('inventory-hub-modal')?.classList.add('hidden');
}

function captureHubModalDraft() {
  const m = hubUi.modal;
  if (!m.draft) return;
  const val = (id) => document.getElementById(id)?.value;

  if (val('hub-field-name') !== undefined) m.draft.name = val('hub-field-name');
  if (val('hub-field-notes') !== undefined) m.draft.notes = val('hub-field-notes');

  if (m.section === 'tools') {
    if (val('hub-field-category') !== undefined) m.draft.category = val('hub-field-category');
    if (val('hub-field-location') !== undefined) m.draft.location = val('hub-field-location');
    if (val('hub-field-status') !== undefined) m.draft.status = val('hub-field-status');
    if (val('hub-field-brand') !== undefined) m.draft.brand = val('hub-field-brand');
    if (val('hub-field-qty') !== undefined) m.draft.quantity = Math.max(1, Math.round(Number(val('hub-field-qty')) || 1));
  } else if (m.section === 'care') {
    if (val('hub-field-category') !== undefined) m.draft.category = val('hub-field-category');
    if (val('hub-field-stock') !== undefined) m.draft.stockLevel = val('hub-field-stock');
    if (val('hub-field-timing') !== undefined) m.draft.routineTiming = val('hub-field-timing');
    if (val('hub-field-brand') !== undefined) m.draft.brand = val('hub-field-brand');
    if (val('hub-field-expiry') !== undefined) m.draft.expiryDate = val('hub-field-expiry');
  } else {
    if (val('hub-field-target') !== undefined) m.draft.targetSection = val('hub-field-target');
    if (val('hub-field-category') !== undefined) m.draft.category = val('hub-field-category');
    if (val('hub-field-qty') !== undefined) m.draft.quantity = Math.max(1, Math.round(Number(val('hub-field-qty')) || 1));
    if (val('hub-field-price') !== undefined) m.draft.estimatedPrice = val('hub-field-price');
    if (val('hub-field-store') !== undefined) m.draft.store = val('hub-field-store');
    if (val('hub-field-url') !== undefined) m.draft.url = val('hub-field-url');
    if (val('hub-field-priority') !== undefined) m.draft.priority = val('hub-field-priority');
  }
}

function renderHubModal() {
  const modal = document.getElementById('inventory-hub-modal');
  const titleEl = document.getElementById('inventory-hub-modal-title');
  const subEl = document.getElementById('inventory-hub-modal-subtitle');
  const bodyEl = document.getElementById('inventory-hub-modal-body');
  if (!modal || !bodyEl) return;

  const m = hubUi.modal;
  modal.classList.toggle('hidden', !m.open);
  if (!m.open || !m.draft) return;

  const labels = {
    tools: { add: 'Add Tool', edit: 'Edit Tool', sub: 'Hardware, tech gear & everyday tools · photos stay in Google Drive' },
    care: { add: 'Add Personal Care & Health', edit: 'Edit Care & Health Item', sub: 'Skincare, supplements, toiletries & stock tracking' },
    cart: { add: 'Add to Shopping Cart', edit: 'Edit Cart Item', sub: 'Buy list · move directly into Inventory once purchased' },
  };
  const copy = labels[m.section] || labels.tools;
  if (titleEl) titleEl.textContent = m.editingId ? copy.edit : copy.add;
  if (subEl) subEl.textContent = copy.sub;

  const d = m.draft;
  const resolvedPreview = m.photoPreviewUrl || (m.driveFileId ? resolveDriveThumbUrl(m.driveFileId) : '');

  const photoBlockHtml = `
    <div class="bg-cardbg border border-borderline rounded-2xl p-3 space-y-2.5">
      <div class="flex items-center gap-3">
        <div class="w-16 h-16 rounded-xl bg-pillbg border border-borderline/80 overflow-hidden flex items-center justify-center flex-shrink-0">
          ${
            resolvedPreview
              ? `<img src="${escapeHtml(resolvedPreview)}" alt="Item preview" referrerpolicy="no-referrer" class="w-full h-full object-cover" />`
              : m.driveFileId
                ? `<span class="text-[10px] text-secondarytext text-center px-1">Drive Photo Linked</span>`
                : sectionIconSvg(m.section)
          }
        </div>
        <div class="min-w-0 flex-1 space-y-1.5">
          <p class="text-xs font-semibold text-primarytext">Photo (Google Drive)</p>
          <div class="flex flex-wrap items-center gap-1.5">
            <label class="tactile-btn cursor-pointer min-h-[34px] px-3 py-1 rounded-xl bg-pillbg border border-borderline hover:border-coral text-xs font-medium text-primarytext inline-flex items-center whitespace-nowrap">
              Upload Photo
              <input id="hub-photo-upload-input" type="file" accept="image/*" class="hidden" />
            </label>
            <button type="button" id="hub-photo-drive-pick-btn" class="tactile-btn min-h-[34px] px-3 py-1 rounded-xl bg-pillbg border border-borderline hover:border-coral text-xs font-medium text-primarytext whitespace-nowrap">Pick from Drive</button>
            ${
              resolvedPreview || m.driveFileId
                ? `<button type="button" id="hub-photo-clear-btn" class="tactile-btn min-h-[34px] px-2.5 py-1 rounded-xl text-xs font-medium text-secondarytext hover:text-coral whitespace-nowrap">Remove</button>`
                : ''
            }
          </div>
        </div>
      </div>
      ${
        m.statusText
          ? `<p class="text-[11px] ${m.statusTone === 'error' ? 'text-coral' : m.statusTone === 'ok' ? 'text-lime' : 'text-secondarytext'}">${escapeHtml(m.statusText)}</p>`
          : ''
      }
    </div>
  `;

  let fieldsHtml = '';
  if (m.section === 'tools') {
    fieldsHtml = `
      <div class="space-y-3">
        <div>
          <label for="hub-field-name" class="block text-xs font-medium text-secondarytext mb-1">Tool Name</label>
          <input id="hub-field-name" type="text" value="${escapeHtml(d.name)}" placeholder="e.g., Cordless Drill, USB-C Hub, Pocket Knife" class="w-full min-h-[42px] bg-cardbg border border-borderline focus:border-coral rounded-xl px-3.5 py-2 text-sm text-primarytext placeholder-mutedtext focus:outline-none" />
        </div>
        <div class="grid grid-cols-2 gap-2.5">
          <div>
            <label for="hub-field-category" class="block text-xs font-medium text-secondarytext mb-1">Category</label>
            <select id="hub-field-category" class="w-full min-h-[42px] bg-cardbg border border-borderline focus:border-coral rounded-xl px-3 py-2 text-xs text-primarytext focus:outline-none">
              ${TOOL_CATEGORIES.map((c) => `<option value="${escapeHtml(c)}" ${d.category === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label for="hub-field-status" class="block text-xs font-medium text-secondarytext mb-1">Status</label>
            <select id="hub-field-status" class="w-full min-h-[42px] bg-cardbg border border-borderline focus:border-coral rounded-xl px-3 py-2 text-xs text-primarytext focus:outline-none">
              ${TOOL_STATUSES.map((s) => `<option value="${escapeHtml(s)}" ${d.status === s ? 'selected' : ''}>${escapeHtml(s)}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-2.5">
          <div>
            <label for="hub-field-location" class="block text-xs font-medium text-secondarytext mb-1">Storage Location</label>
            <input id="hub-field-location" type="text" value="${escapeHtml(d.location || '')}" placeholder="Desk Drawer, Toolbox..." class="w-full min-h-[42px] bg-cardbg border border-borderline focus:border-coral rounded-xl px-3 py-2 text-xs text-primarytext placeholder-mutedtext focus:outline-none" />
          </div>
          <div>
            <label for="hub-field-qty" class="block text-xs font-medium text-secondarytext mb-1">Quantity</label>
            <input id="hub-field-qty" type="number" min="1" value="${escapeHtml(d.quantity || 1)}" class="w-full min-h-[42px] bg-cardbg border border-borderline focus:border-coral rounded-xl px-3 py-2 text-xs text-primarytext tabular-nums focus:outline-none" />
          </div>
        </div>
        <div>
          <label for="hub-field-brand" class="block text-xs font-medium text-secondarytext mb-1">Brand / Model (Optional)</label>
          <input id="hub-field-brand" type="text" value="${escapeHtml(d.brand || '')}" placeholder="e.g., Anker, Makita, Leatherman" class="w-full min-h-[42px] bg-cardbg border border-borderline focus:border-coral rounded-xl px-3 py-2 text-xs text-primarytext placeholder-mutedtext focus:outline-none" />
        </div>
      </div>
    `;
  } else if (m.section === 'care') {
    fieldsHtml = `
      <div class="space-y-3">
        <div>
          <label for="hub-field-name" class="block text-xs font-medium text-secondarytext mb-1">Item Name</label>
          <input id="hub-field-name" type="text" value="${escapeHtml(d.name)}" placeholder="e.g., Retinol Serum, Omega-3, Electric Toothbrush Heads" class="w-full min-h-[42px] bg-cardbg border border-borderline focus:border-coral rounded-xl px-3.5 py-2 text-sm text-primarytext placeholder-mutedtext focus:outline-none" />
        </div>
        <div class="grid grid-cols-2 gap-2.5">
          <div>
            <label for="hub-field-category" class="block text-xs font-medium text-secondarytext mb-1">Category</label>
            <select id="hub-field-category" class="w-full min-h-[42px] bg-cardbg border border-borderline focus:border-coral rounded-xl px-3 py-2 text-xs text-primarytext focus:outline-none">
              ${CARE_CATEGORIES.map((c) => `<option value="${escapeHtml(c)}" ${d.category === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label for="hub-field-stock" class="block text-xs font-medium text-secondarytext mb-1">Stock Status</label>
            <select id="hub-field-stock" class="w-full min-h-[42px] bg-cardbg border border-borderline focus:border-coral rounded-xl px-3 py-2 text-xs text-primarytext focus:outline-none">
              ${CARE_STOCK_LEVELS.map((s) => `<option value="${escapeHtml(s)}" ${d.stockLevel === s ? 'selected' : ''}>${escapeHtml(s)}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-2.5">
          <div>
            <label for="hub-field-timing" class="block text-xs font-medium text-secondarytext mb-1">Routine Timing</label>
            <select id="hub-field-timing" class="w-full min-h-[42px] bg-cardbg border border-borderline focus:border-coral rounded-xl px-3 py-2 text-xs text-primarytext focus:outline-none">
              ${CARE_ROUTINE_TIMINGS.map((t) => `<option value="${escapeHtml(t)}" ${d.routineTiming === t ? 'selected' : ''}>${escapeHtml(t)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label for="hub-field-expiry" class="block text-xs font-medium text-secondarytext mb-1">Expiry / Restock Date</label>
            <input id="hub-field-expiry" type="date" value="${escapeHtml(d.expiryDate || '')}" class="w-full min-h-[42px] bg-cardbg border border-borderline focus:border-coral rounded-xl px-3 py-2 text-xs text-primarytext tabular-nums focus:outline-none" />
          </div>
        </div>
        <div>
          <label for="hub-field-brand" class="block text-xs font-medium text-secondarytext mb-1">Brand (Optional)</label>
          <input id="hub-field-brand" type="text" value="${escapeHtml(d.brand || '')}" placeholder="e.g., CeraVe, La Roche-Posay" class="w-full min-h-[42px] bg-cardbg border border-borderline focus:border-coral rounded-xl px-3 py-2 text-xs text-primarytext placeholder-mutedtext focus:outline-none" />
        </div>
      </div>
    `;
  } else {
    const catChoices = getCategoriesForTarget(d.targetSection);
    const activeCat = catChoices.includes(d.category) ? d.category : catChoices[0];
    fieldsHtml = `
      <div class="space-y-3">
        <div>
          <label for="hub-field-name" class="block text-xs font-medium text-secondarytext mb-1">Item to Buy</label>
          <input id="hub-field-name" type="text" value="${escapeHtml(d.name)}" placeholder="e.g., Linen Overshirt, Hex Key Set, Lip Balm" class="w-full min-h-[42px] bg-cardbg border border-borderline focus:border-coral rounded-xl px-3.5 py-2 text-sm text-primarytext placeholder-mutedtext focus:outline-none" />
        </div>
        <div class="grid grid-cols-2 gap-2.5">
          <div>
            <label for="hub-field-target" class="block text-xs font-medium text-secondarytext mb-1">Destination Section</label>
            <select id="hub-field-target" class="w-full min-h-[42px] bg-cardbg border border-borderline focus:border-coral rounded-xl px-3 py-2 text-xs text-primarytext focus:outline-none">
              ${CART_TARGET_SECTIONS.map((s) => `<option value="${escapeHtml(s.id)}" ${d.targetSection === s.id ? 'selected' : ''}>${escapeHtml(s.label)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label for="hub-field-category" class="block text-xs font-medium text-secondarytext mb-1">Category</label>
            <select id="hub-field-category" class="w-full min-h-[42px] bg-cardbg border border-borderline focus:border-coral rounded-xl px-3 py-2 text-xs text-primarytext focus:outline-none">
              ${catChoices.map((c) => `<option value="${escapeHtml(c)}" ${activeCat === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="grid grid-cols-3 gap-2">
          <div>
            <label for="hub-field-qty" class="block text-xs font-medium text-secondarytext mb-1">Qty</label>
            <input id="hub-field-qty" type="number" min="1" value="${escapeHtml(d.quantity || 1)}" class="w-full min-h-[42px] bg-cardbg border border-borderline focus:border-coral rounded-xl px-3 py-2 text-xs text-primarytext tabular-nums focus:outline-none" />
          </div>
          <div>
            <label for="hub-field-price" class="block text-xs font-medium text-secondarytext mb-1">Est. Price ($)</label>
            <input id="hub-field-price" type="number" min="0" step="0.01" value="${escapeHtml(d.estimatedPrice ?? '')}" placeholder="0.00" class="w-full min-h-[42px] bg-cardbg border border-borderline focus:border-coral rounded-xl px-3 py-2 text-xs text-primarytext tabular-nums placeholder-mutedtext focus:outline-none" />
          </div>
          <div>
            <label for="hub-field-priority" class="block text-xs font-medium text-secondarytext mb-1">Priority</label>
            <select id="hub-field-priority" class="w-full min-h-[42px] bg-cardbg border border-borderline focus:border-coral rounded-xl px-2.5 py-2 text-xs text-primarytext focus:outline-none">
              ${CART_PRIORITIES.map((p) => `<option value="${escapeHtml(p)}" ${d.priority === p ? 'selected' : ''}>${escapeHtml(p)}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-2.5">
          <div>
            <label for="hub-field-store" class="block text-xs font-medium text-secondarytext mb-1">Store (Optional)</label>
            <input id="hub-field-store" type="text" value="${escapeHtml(d.store || '')}" placeholder="Pharmacy, Uniqlo..." class="w-full min-h-[42px] bg-cardbg border border-borderline focus:border-coral rounded-xl px-3 py-2 text-xs text-primarytext placeholder-mutedtext focus:outline-none" />
          </div>
          <div>
            <label for="hub-field-url" class="block text-xs font-medium text-secondarytext mb-1">Product Link</label>
            <input id="hub-field-url" type="url" value="${escapeHtml(d.url || '')}" placeholder="https://..." class="w-full min-h-[42px] bg-cardbg border border-borderline focus:border-coral rounded-xl px-3 py-2 text-xs text-primarytext placeholder-mutedtext focus:outline-none" />
          </div>
        </div>
      </div>
    `;
  }

  bodyEl.innerHTML = `
    <form id="inventory-hub-form" class="space-y-3.5">
      ${photoBlockHtml}
      ${fieldsHtml}
      <div>
        <label for="hub-field-notes" class="block text-xs font-medium text-secondarytext mb-1">Notes</label>
        <textarea id="hub-field-notes" rows="2" placeholder="Specs, dosage, sizing, or reminders..." class="w-full bg-cardbg border border-borderline focus:border-coral rounded-xl px-3.5 py-2 text-xs text-primarytext placeholder-mutedtext focus:outline-none resize-none">${escapeHtml(d.notes || '')}</textarea>
      </div>
      <div class="flex items-center justify-between gap-2 pt-1">
        ${
          m.editingId
            ? `<button type="button" id="hub-delete-item-btn" class="tactile-btn min-h-[42px] px-3.5 py-2 rounded-xl bg-pillbg border border-borderline hover:border-red-500/70 text-xs font-semibold text-red-400 whitespace-nowrap">Delete</button>`
            : '<span></span>'
        }
        <div class="flex items-center gap-2">
          <button type="button" id="hub-cancel-btn" class="tactile-btn min-h-[42px] px-4 py-2 rounded-xl bg-pillbg border border-borderline text-xs font-semibold text-secondarytext hover:text-primarytext whitespace-nowrap">Cancel</button>
          <button type="submit" id="hub-save-btn" ${m.isSaving ? 'disabled' : ''} class="tactile-btn min-h-[42px] px-5 py-2 rounded-xl bg-coral text-onaccent text-xs font-semibold whitespace-nowrap disabled:opacity-60">
            ${m.isSaving ? 'Saving...' : m.editingId ? 'Save Changes' : 'Save Item'}
          </button>
        </div>
      </div>
    </form>
  `;

  bindHubModalEvents();
}

function bindHubModalEvents() {
  const m = hubUi.modal;

  document.getElementById('hub-cancel-btn')?.addEventListener('click', closeHubModal);

  document.getElementById('hub-field-target')?.addEventListener('change', (e) => {
    captureHubModalDraft();
    const targetSec = e.target.value;
    m.draft.targetSection = targetSec;
    m.draft.category = defaultCategoryForTarget(targetSec);
    renderHubModal();
  });

  document.getElementById('hub-photo-upload-input')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    captureHubModalDraft();
    try {
      const { blob, previewUrl } = await compressFileToJpegBlob(file, 1024, 0.86);
      m.photoPendingBlob = blob;
      m.photoPendingFilename = file.name || `inventory_${m.section}_${Date.now()}.jpg`;
      m.photoPreviewUrl = previewUrl;
      m.statusText = isDriveConnected()
        ? 'Photo ready · will upload to your Google Drive folder when you save.'
        : 'Photo ready · you will be prompted to connect Google Drive when saving.';
      m.statusTone = 'ok';
      renderHubModal();
    } catch (err) {
      m.statusText = err?.message || 'Could not process image.';
      m.statusTone = 'error';
      renderHubModal();
    }
  });

  document.getElementById('hub-photo-drive-pick-btn')?.addEventListener('click', async () => {
    captureHubModalDraft();
    if (!window.AICloset?.openDriveImagePicker) {
      notifyToast('Drive image picker is still loading.', 'warn');
      return;
    }
    await window.AICloset.openDriveImagePicker('custom', async (file) => {
      m.driveFileId = file.id;
      m.driveWebViewLink = file.webViewLink || `https://drive.google.com/file/d/${encodeURIComponent(file.id)}/view`;
      m.photoPendingBlob = null;
      m.photoPendingFilename = '';
      m.statusText = `Linked "${file.name}" from Google Drive.`;
      m.statusTone = 'ok';
      try {
        const url = await window.GoogleIntegrations.getClosetDriveImageUrl(file.id);
        if (url) {
          driveThumbCache.set(file.id, url);
          m.photoPreviewUrl = url;
        }
      } catch (_) {}
      renderHubModal();
    });
  });

  document.getElementById('hub-photo-clear-btn')?.addEventListener('click', () => {
    captureHubModalDraft();
    m.photoPreviewUrl = '';
    m.photoPendingBlob = null;
    m.photoPendingFilename = '';
    m.driveFileId = null;
    m.driveWebViewLink = '';
    m.statusText = 'Photo detached from item (existing Drive file kept intact).';
    m.statusTone = 'info';
    renderHubModal();
  });

  document.getElementById('hub-delete-item-btn')?.addEventListener('click', () => {
    if (!m.editingId) return;
    const hub = getHubData();
    const listKey = m.section === 'tools' ? 'tools' : m.section === 'care' ? 'care' : 'cart';
    const existing = hub[listKey].find((it) => String(it.id) === String(m.editingId));
    if (!existing) return;

    const removeLocal = () => {
      const fresh = getHubData();
      fresh[listKey] = fresh[listKey].filter((it) => String(it.id) !== String(m.editingId));
      commitHubData(fresh);
      playHubSfx('delete');
      closeHubModal();
      renderInventoryHub();
      notifyToast(`Removed "${existing.name}"`, 'coral');
    };

    // If a Drive photo is linked and Drive is connected, offer Drive-safe confirmation modal when deleting
    if (existing.driveFileId && isDriveConnected() && window.GoogleIntegrations?.requestDeleteClosetDriveFile) {
      window.GoogleIntegrations.requestDeleteClosetDriveFile({
        fileId: existing.driveFileId,
        label: existing.name,
        onConfirmed: () => {
          driveThumbCache.delete(existing.driveFileId);
          removeLocal();
        },
        onError: (err) => {
          notifyToast(`Drive delete failed: ${err?.message || 'Error'}`, 'error');
        },
      });
    } else {
      removeLocal();
    }
  });

  document.getElementById('inventory-hub-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (m.isSaving) return;
    captureHubModalDraft();
    const name = String(m.draft.name || '').trim();
    if (!name) {
      m.statusText = 'Please enter an item name.';
      m.statusTone = 'error';
      renderHubModal();
      document.getElementById('hub-field-name')?.focus();
      return;
    }

    m.isSaving = true;
    m.statusText = m.photoPendingBlob ? 'Uploading photo to Google Drive...' : '';
    m.statusTone = 'info';
    renderHubModal();

    try {
      if (m.photoPendingBlob) {
        const ok = await ensureDriveSignedIn();
        if (!ok) {
          m.isSaving = false;
          m.statusText = 'Connect Google Drive to store the uploaded photo in your Drive folder.';
          m.statusTone = 'error';
          renderHubModal();
          return;
        }
        const safeBase = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'item';
        const uploaded = await window.GoogleIntegrations.uploadClosetImageToDrive({
          blob: m.photoPendingBlob,
          filename: `inventory-${m.section}-${safeBase}-${Date.now()}.jpg`,
          mimeType: 'image/jpeg',
          description: `Structured Inventory (${m.section}): ${name}`,
        });
        m.driveFileId = uploaded.id;
        m.driveWebViewLink = uploaded.webViewLink || `https://drive.google.com/file/d/${encodeURIComponent(uploaded.id)}/view`;
        if (m.photoPreviewUrl) {
          driveThumbCache.set(uploaded.id, m.photoPreviewUrl);
        }
        m.photoPendingBlob = null;
      }

      const hub = getHubData();
      const nowIso = new Date().toISOString();

      if (m.section === 'tools') {
        const record = {
          id: m.editingId || `tool-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
          name,
          category: TOOL_CATEGORIES.includes(m.draft.category) ? m.draft.category : 'Hardware',
          location: String(m.draft.location || '').trim(),
          status: TOOL_STATUSES.includes(m.draft.status) ? m.draft.status : 'Ready',
          brand: String(m.draft.brand || '').trim(),
          quantity: Math.max(1, Math.round(Number(m.draft.quantity) || 1)),
          notes: String(m.draft.notes || '').trim(),
          driveFileId: m.driveFileId || null,
          driveWebViewLink: m.driveWebViewLink || '',
          createdAt: m.draft.createdAt || nowIso,
          updatedAt: nowIso,
        };
        if (m.editingId) {
          hub.tools = hub.tools.map((t) => (String(t.id) === String(m.editingId) ? record : t));
        } else {
          hub.tools.unshift(record);
        }
      } else if (m.section === 'care') {
        const record = {
          id: m.editingId || `care-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
          name,
          category: CARE_CATEGORIES.includes(m.draft.category) ? m.draft.category : 'Skincare',
          stockLevel: CARE_STOCK_LEVELS.includes(m.draft.stockLevel) ? m.draft.stockLevel : 'In Stock',
          routineTiming: CARE_ROUTINE_TIMINGS.includes(m.draft.routineTiming) ? m.draft.routineTiming : 'Daily',
          brand: String(m.draft.brand || '').trim(),
          expiryDate: normalizeDateIso(m.draft.expiryDate),
          notes: String(m.draft.notes || '').trim(),
          driveFileId: m.driveFileId || null,
          driveWebViewLink: m.driveWebViewLink || '',
          createdAt: m.draft.createdAt || nowIso,
          updatedAt: nowIso,
        };
        if (m.editingId) {
          hub.care = hub.care.map((c) => (String(c.id) === String(m.editingId) ? record : c));
        } else {
          hub.care.unshift(record);
        }
      } else {
        const priceNum = Number(m.draft.estimatedPrice);
        const record = {
          id: m.editingId || `cart-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
          name,
          targetSection: CART_TARGET_SECTIONS.some((s) => s.id === m.draft.targetSection) ? m.draft.targetSection : 'other',
          category: String(m.draft.category || defaultCategoryForTarget(m.draft.targetSection)).trim(),
          quantity: Math.max(1, Math.round(Number(m.draft.quantity) || 1)),
          estimatedPrice: Number.isFinite(priceNum) && priceNum >= 0 ? Math.round(priceNum * 100) / 100 : 0,
          store: String(m.draft.store || '').trim(),
          url: sanitizeExternalUrl(m.draft.url),
          priority: CART_PRIORITIES.includes(m.draft.priority) ? m.draft.priority : 'Soon',
          checked: Boolean(m.draft.checked),
          notes: String(m.draft.notes || '').trim(),
          sourceItemId: m.draft.sourceItemId || null,
          driveFileId: m.driveFileId || null,
          driveWebViewLink: m.driveWebViewLink || '',
          createdAt: m.draft.createdAt || nowIso,
        };
        if (m.editingId) {
          hub.cart = hub.cart.map((c) => (String(c.id) === String(m.editingId) ? record : c));
        } else {
          hub.cart.unshift(record);
        }
      }

      commitHubData(hub);
      playHubSfx('complete');
      closeHubModal();
      renderInventoryHub();
      notifyToast(m.editingId ? `Updated "${name}"` : `Saved "${name}"`, 'ok');
    } catch (err) {
      m.isSaving = false;
      m.statusText = err?.message || 'Save failed.';
      m.statusTone = 'error';
      renderHubModal();
    }
  });
}

// ============================================================================
// CONTEXT-AWARE FAB & GLOBAL WIRING
// ============================================================================

export function openAddForActiveSection() {
  const sec = getActiveInventorySection();
  if (sec === 'fashion') {
    window.AICloset?.openAddPieceModal?.();
    return;
  }
  openHubAddModal(sec);
}

function wireInventoryHubShell() {
  INVENTORY_SECTIONS.forEach((sec) => {
    document.getElementById(`inventory-sec-${sec}`)?.addEventListener('click', () => {
      setInventorySection(sec);
    });
  });

  document.getElementById('inventory-hub-modal-close-btn')?.addEventListener('click', closeHubModal);
  document.getElementById('inventory-hub-modal')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeHubModal();
  });

  window.addEventListener('structured-drive-auth-changed', (ev) => {
    if (!ev?.detail?.connected) {
      driveThumbCache.clear();
      driveThumbPending.clear();
    }
    renderInventoryHub();
  });

  // Sync initial Profile badge count & header summary once module loads
  const host = getHost();
  if (host && typeof host.getHubState === 'function') {
    host.getHubState();
    syncHeaderSummary();
    if (typeof window.syncProfileActionCounts === 'function') {
      window.syncProfileActionCounts();
    }
  }
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', wireInventoryHubShell);
  } else {
    wireInventoryHubShell();
  }
}

if (typeof window !== 'undefined') {
  window.InventoryHub = {
    createDefaultInventoryHubState,
    normalizeInventoryHubState,
    getTotalInventoryCount,
    setSection: setInventorySection,
    getActiveSection: getActiveInventorySection,
    render: renderInventoryHub,
    syncHeaderSummary,
    openAddForActiveSection,
    openAddModal: openHubAddModal,
    closeModal: closeHubModal,
  };
}
