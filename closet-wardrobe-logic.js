// AI Closet Wardrobe Module for Profile -> Inventory
// Features: Wardrobe Digitization + Client-Side Studio Cutout + Gemini Auto-Tagging (gemini-4-hydrogen)
// Freeform Outfit Whiteboard Canvas + AI Stylist + Interactive Virtual Try-On + Google Drive Photo Vault

const CLOSET_CATEGORIES = ['Tops', 'Bottoms', 'Outerwear', 'Shoes', 'Accessories', 'Full Body'];
const CLOSET_SEASONS = ['Spring', 'Summer', 'Fall', 'Winter'];
const CLOSET_OCCASIONS = ['Everyday', 'Work', 'Smart', 'Active', 'Evening', 'Travel'];

const DEFAULT_CLOSET_ITEMS = [
  {
    id: 'closet-chore-jacket',
    name: 'Waxed Canvas Chore Jacket',
    category: 'Outerwear',
    colorName: 'Olive Charcoal',
    colorHex: '#4E5346',
    accentColorKey: 'secondary1',
    seasons: ['Spring', 'Fall', 'Winter'],
    occasions: ['Everyday', 'Work', 'Travel'],
    material: 'Heavyweight waxed cotton canvas',
    fitNotes: 'Relaxed boxy utilitarian cut',
    stylingNote: 'Layers cleanly over cream merino knitwear and pleated wool trousers.',
    localAssetUrl: '/src/assets/images/closet_chore_jacket_1795860467040.jpg',
    driveFileId: null,
    driveFileName: null,
    driveWebViewLink: null,
    wearCount: 9,
    createdAt: '2026-09-12T10:00:00.000Z',
  },
  {
    id: 'closet-knit-crewneck',
    name: 'Ribbed Merino Crewneck',
    category: 'Tops',
    colorName: 'Ivory Cream',
    colorHex: '#E8E3D9',
    accentColorKey: 'secondary2',
    seasons: ['Fall', 'Winter', 'Spring'],
    occasions: ['Everyday', 'Smart', 'Work'],
    material: 'Fine-gauge ribbed merino wool',
    fitNotes: 'Soft structured shoulder, slight drape',
    stylingNote: 'Brightens dark tailored trousers or anchors tonal outerwear.',
    localAssetUrl: '/src/assets/images/closet_knit_crewneck_1795860467838.jpg',
    driveFileId: null,
    driveFileName: null,
    driveWebViewLink: null,
    wearCount: 14,
    createdAt: '2026-09-10T10:00:00.000Z',
  },
  {
    id: 'closet-oxford-shirt',
    name: 'Washed Oxford Button-Down',
    category: 'Tops',
    colorName: 'Slate Blue',
    colorHex: '#6F88A1',
    accentColorKey: 'secondary3',
    seasons: ['Spring', 'Summer', 'Fall'],
    occasions: ['Work', 'Smart', 'Everyday'],
    material: 'Brushed organic cotton oxford',
    fitNotes: 'Tailored modern ease',
    stylingNote: 'Works tucked under knitwear or worn open over a minimal tee.',
    localAssetUrl: '/src/assets/images/closet_oxford_shirt_1795860470369.jpg',
    driveFileId: null,
    driveFileName: null,
    driveWebViewLink: null,
    wearCount: 11,
    createdAt: '2026-09-08T10:00:00.000Z',
  },
  {
    id: 'closet-pleated-trousers',
    name: 'Wide-Leg Pleated Trousers',
    category: 'Bottoms',
    colorName: 'Deep Charcoal',
    colorHex: '#313338',
    accentColorKey: 'secondary1',
    seasons: ['Spring', 'Fall', 'Winter'],
    occasions: ['Work', 'Smart', 'Evening'],
    material: 'High-twist virgin wool twill',
    fitNotes: 'Double-pleat high waist, full fluid leg',
    stylingNote: 'Pairs effortlessly with off-white leather sneakers for sharp studio ease.',
    localAssetUrl: '/src/assets/images/closet_pleated_trousers_1795860469059.jpg',
    driveFileId: null,
    driveFileName: null,
    driveWebViewLink: null,
    wearCount: 16,
    createdAt: '2026-09-06T10:00:00.000Z',
  },
  {
    id: 'closet-leather-sneakers',
    name: 'Minimalist Suede Sneakers',
    category: 'Shoes',
    colorName: 'Chalk & Taupe',
    colorHex: '#D8D3C8',
    accentColorKey: 'secondary2',
    seasons: ['Spring', 'Summer', 'Fall'],
    occasions: ['Everyday', 'Travel', 'Smart'],
    material: 'Full-grain leather & suede trim',
    fitNotes: 'Low-profile cupsole silhouette',
    stylingNote: 'Keeps tailored trousers relaxed and travel-ready.',
    localAssetUrl: '/src/assets/images/closet_leather_sneakers_1795860471319.jpg',
    driveFileId: null,
    driveFileName: null,
    driveWebViewLink: null,
    wearCount: 22,
    createdAt: '2026-09-04T10:00:00.000Z',
  },
  {
    id: 'closet-canvas-tote',
    name: 'Structured Studio Canvas Tote',
    category: 'Accessories',
    colorName: 'Natural Ecru',
    colorHex: '#DED6C6',
    accentColorKey: 'secondary3',
    seasons: ['Spring', 'Summer', 'Fall', 'Winter'],
    occasions: ['Work', 'Everyday', 'Travel'],
    material: 'Heavy ecru duck canvas & espresso leather',
    fitNotes: '16-inch laptop friendly upright carry',
    stylingNote: 'Ties warm ivory knits and dark charcoal layers together.',
    localAssetUrl: '/src/assets/images/closet_canvas_tote_1795860470196.jpg',
    driveFileId: null,
    driveFileName: null,
    driveWebViewLink: null,
    wearCount: 19,
    createdAt: '2026-09-02T10:00:00.000Z',
  },
];

const DEFAULT_CLOSET_OUTFITS = [
  {
    id: 'outfit-studio-layering',
    title: 'Studio Morning Uniform',
    occasion: 'Work',
    season: 'Fall',
    wearCount: 5,
    note: 'Crisp cream knit beneath waxed canvas with fluid charcoal trousers.',
    createdAt: '2026-09-14T09:00:00.000Z',
    layers: [
      { itemId: 'closet-knit-crewneck', x: 30, y: 26, scale: 0.96, rotation: -3, z: 2 },
      { itemId: 'closet-chore-jacket', x: 64, y: 27, scale: 1.02, rotation: 3, z: 3 },
      { itemId: 'closet-pleated-trousers', x: 46, y: 66, scale: 1.05, rotation: 0, z: 1 },
      { itemId: 'closet-leather-sneakers', x: 74, y: 80, scale: 0.72, rotation: -5, z: 4 },
      { itemId: 'closet-canvas-tote', x: 20, y: 74, scale: 0.76, rotation: 4, z: 5 },
    ],
  },
  {
    id: 'outfit-gallery-smart',
    title: 'Slate & Tailored Easy',
    occasion: 'Smart',
    season: 'Spring',
    wearCount: 3,
    note: 'Washed slate oxford paired with wide trousers and chalk sneakers.',
    createdAt: '2026-09-15T11:30:00.000Z',
    layers: [
      { itemId: 'closet-oxford-shirt', x: 48, y: 26, scale: 1.0, rotation: -2, z: 2 },
      { itemId: 'closet-pleated-trousers', x: 48, y: 64, scale: 1.04, rotation: 1, z: 1 },
      { itemId: 'closet-leather-sneakers', x: 75, y: 78, scale: 0.74, rotation: -4, z: 3 },
      { itemId: 'closet-canvas-tote', x: 21, y: 60, scale: 0.78, rotation: 5, z: 4 },
    ],
  },
];

// In-memory transient stores (never bloat localStorage with raw image bytes)
const pendingLocalUploads = new Map(); // entityId -> { dataUrl, filename }
const hydratedDriveUrls = new Map(); // driveFileId -> objectUrl
const inFlightDriveFetches = new Set();

const runtimeUi = {
  // Add/Edit modal state
  editingItemId: null,
  modalName: '',
  modalCategory: 'Tops',
  modalColorName: '',
  modalColorHex: '#8E8E93',
  modalAccentColorKey: 'secondary1',
  modalSeasons: ['Spring', 'Fall'],
  modalOccasions: ['Everyday'],
  modalMaterial: '',
  modalFitNotes: '',
  modalStylingNote: '',
  modalRawDataUrl: '',
  modalProcessedDataUrl: '',
  modalCutoutEnabled: false,
  modalCutoutTolerance: 28,
  modalDriveFileId: null,
  modalDriveFileName: null,
  modalDriveWebViewLink: null,
  modalLocalAssetUrl: null,
  modalAnalyzing: false,
  modalSaving: false,
  modalError: '',
  modalDrivePickerOpen: false,
  modalDrivePickerTarget: 'garment', // 'garment' | 'portrait'
  modalDrivePickerLoading: false,
  modalDrivePickerQuery: '',
  modalDrivePickerOnlyCloset: false,
  modalDrivePickerFiles: [],

  // Detail modal state
  detailItemId: null,

  // Outfit canvas state
  selectedCanvasLayerId: null,
  stylistPrompt: '',
  stylistOccasion: 'Everyday',
  stylistSeason: 'Fall',
  stylistLoading: false,
  stylistResult: null,
  stylistError: '',

  // Try-On studio state
  selectedTryOnLayerId: null,
  tryOnSavingLook: false,
  tryOnUploadingPortrait: false,
  tryOnFeedbackLoading: false,
  tryOnFeedback: null,
  tryOnFeedbackError: '',
  tryOnNote: '',

  // Drive sync state
  syncingPendingToDrive: false,
};

function getAppState() {
  return window.state || null;
}

function getDriveBridge() {
  return window.GoogleIntegrations || null;
}

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function playAppSfx(kind) {
  try {
    if (typeof window.playSfx === 'function') window.playSfx(kind);
  } catch (_) {}
}

function showToast(msg, tone = 'coral') {
  if (typeof window.showPlannerToast === 'function') {
    window.showPlannerToast(msg, tone);
  }
}

function persistAppState() {
  if (typeof window.saveState === 'function') window.saveState();
  if (typeof window.syncProfileActionCounts === 'function') window.syncProfileActionCounts();
}

function pickRandomHarmonyKey() {
  if (typeof window.pickRandomSecondaryColorKey === 'function') {
    return window.pickRandomSecondaryColorKey();
  }
  const keys = ['secondary1', 'secondary2', 'secondary3'];
  return keys[Math.floor(Math.random() * keys.length)];
}

function resolvePaletteHex(colorKey) {
  if (typeof window.CAPSULE_COLORS !== 'undefined' && window.CAPSULE_COLORS?.[colorKey]?.hex) {
    return window.CAPSULE_COLORS[colorKey].hex;
  }
  const map = {
    secondary1: 'rgb(var(--color-secondary-1))',
    secondary2: 'rgb(var(--color-secondary-2))',
    secondary3: 'rgb(var(--color-secondary-3))',
    coral: 'rgb(var(--color-accent))',
  };
  return map[colorKey] || 'rgb(var(--color-secondary-1))';
}

function createDefaultClosetState() {
  return {
    activeTab: 'closet', // 'closet' | 'outfits' | 'tryon'
    categoryFilter: 'All',
    seasonFilter: 'All',
    searchQuery: '',
    items: DEFAULT_CLOSET_ITEMS.map((item) => ({
      ...item,
      seasons: [...item.seasons],
      occasions: [...item.occasions],
    })),
    outfits: DEFAULT_CLOSET_OUTFITS.map((o) => ({
      ...o,
      layers: o.layers.map((l) => ({ ...l })),
    })),
    canvasDraft: {
      editingOutfitId: null,
      title: 'Weekend Layering',
      occasion: 'Everyday',
      season: 'Fall',
      layers: [
        { itemId: 'closet-knit-crewneck', x: 34, y: 26, scale: 0.96, rotation: -3, z: 2 },
        { itemId: 'closet-chore-jacket', x: 65, y: 28, scale: 1.0, rotation: 3, z: 3 },
        { itemId: 'closet-pleated-trousers', x: 48, y: 66, scale: 1.04, rotation: 0, z: 1 },
      ],
    },
    tryOnPortrait: null, // { driveFileId, driveFileName, driveWebViewLink, updatedAt }
    tryOnDraft: {
      activeOutfitId: 'outfit-studio-layering',
      layers: [
        { itemId: 'closet-knit-crewneck', x: 50, y: 36, scale: 0.92, rotation: 0, opacity: 0.94, z: 2 },
        { itemId: 'closet-pleated-trousers', x: 50, y: 69, scale: 1.02, rotation: 0, opacity: 0.94, z: 1 },
        { itemId: 'closet-leather-sneakers', x: 50, y: 89, scale: 0.68, rotation: 0, opacity: 0.96, z: 3 },
      ],
    },
    tryOnLooks: [], // [{ id, title, createdAt, driveFileId, driveFileName, driveWebViewLink, itemIds }]
  };
}

function ensureClosetState(rawCloset) {
  const defaults = createDefaultClosetState();
  if (!rawCloset || typeof rawCloset !== 'object') {
    return defaults;
  }

  const items = Array.isArray(rawCloset.items) && rawCloset.items.length > 0
    ? rawCloset.items
        .filter((it) => it && typeof it === 'object' && it.id)
        .map((it) => ({
          id: String(it.id),
          name: String(it.name || 'Untitled Piece'),
          category: CLOSET_CATEGORIES.includes(it.category) ? it.category : 'Tops',
          colorName: String(it.colorName || 'Neutral'),
          colorHex: typeof it.colorHex === 'string' && it.colorHex.startsWith('#') ? it.colorHex : '#8E8E93',
          accentColorKey: typeof it.accentColorKey === 'string' ? it.accentColorKey : pickRandomHarmonyKey(),
          seasons: Array.isArray(it.seasons) && it.seasons.length > 0 ? it.seasons : ['Spring', 'Fall'],
          occasions: Array.isArray(it.occasions) && it.occasions.length > 0 ? it.occasions : ['Everyday'],
          material: String(it.material || ''),
          fitNotes: String(it.fitNotes || ''),
          stylingNote: String(it.stylingNote || ''),
          localAssetUrl: typeof it.localAssetUrl === 'string' ? it.localAssetUrl : null,
          driveFileId: it.driveFileId ? String(it.driveFileId) : null,
          driveFileName: it.driveFileName ? String(it.driveFileName) : null,
          driveWebViewLink: it.driveWebViewLink ? String(it.driveWebViewLink) : null,
          wearCount: Number.isFinite(Number(it.wearCount)) ? Math.max(0, Number(it.wearCount)) : 0,
          createdAt: it.createdAt || new Date().toISOString(),
        }))
    : defaults.items;

  const validItemIds = new Set(items.map((i) => i.id));
  const cleanLayers = (layers, includeOpacity = false) =>
    Array.isArray(layers)
      ? layers
          .filter((l) => l && validItemIds.has(String(l.itemId)))
          .map((l, idx) => ({
            itemId: String(l.itemId),
            x: clamp(Number(l.x) || 50, 8, 92),
            y: clamp(Number(l.y) || 50, 8, 92),
            scale: clamp(Number(l.scale) || 0.9, 0.35, 1.8),
            rotation: clamp(Number(l.rotation) || 0, -45, 45),
            ...(includeOpacity ? { opacity: clamp(Number(l.opacity ?? 0.94), 0.35, 1) } : {}),
            z: Number.isFinite(Number(l.z)) ? Number(l.z) : idx + 1,
          }))
      : [];

  const outfits = Array.isArray(rawCloset.outfits)
    ? rawCloset.outfits
        .filter((o) => o && typeof o === 'object' && o.id)
        .map((o) => ({
          id: String(o.id),
          title: String(o.title || 'Untitled Outfit'),
          occasion: String(o.occasion || 'Everyday'),
          season: String(o.season || 'Fall'),
          wearCount: Number.isFinite(Number(o.wearCount)) ? Math.max(0, Number(o.wearCount)) : 0,
          note: String(o.note || ''),
          createdAt: o.createdAt || new Date().toISOString(),
          layers: cleanLayers(o.layers, false),
        }))
    : defaults.outfits;

  const canvasDraft = rawCloset.canvasDraft && typeof rawCloset.canvasDraft === 'object'
    ? {
        editingOutfitId: rawCloset.canvasDraft.editingOutfitId || null,
        title: String(rawCloset.canvasDraft.title || 'New Outfit'),
        occasion: String(rawCloset.canvasDraft.occasion || 'Everyday'),
        season: String(rawCloset.canvasDraft.season || 'Fall'),
        layers: cleanLayers(rawCloset.canvasDraft.layers, false),
      }
    : defaults.canvasDraft;

  const tryOnPortrait =
    rawCloset.tryOnPortrait && typeof rawCloset.tryOnPortrait === 'object'
      ? {
          driveFileId: rawCloset.tryOnPortrait.driveFileId || null,
          driveFileName: rawCloset.tryOnPortrait.driveFileName || null,
          driveWebViewLink: rawCloset.tryOnPortrait.driveWebViewLink || null,
          updatedAt: rawCloset.tryOnPortrait.updatedAt || new Date().toISOString(),
        }
      : null;

  const tryOnDraft = rawCloset.tryOnDraft && typeof rawCloset.tryOnDraft === 'object'
    ? {
        activeOutfitId: rawCloset.tryOnDraft.activeOutfitId || null,
        layers: cleanLayers(rawCloset.tryOnDraft.layers, true),
      }
    : defaults.tryOnDraft;

  const tryOnLooks = Array.isArray(rawCloset.tryOnLooks)
    ? rawCloset.tryOnLooks
        .filter((l) => l && typeof l === 'object' && l.id)
        .map((l) => ({
          id: String(l.id),
          title: String(l.title || 'Saved Try-On'),
          createdAt: l.createdAt || new Date().toISOString(),
          driveFileId: l.driveFileId || null,
          driveFileName: l.driveFileName || null,
          driveWebViewLink: l.driveWebViewLink || null,
          itemIds: Array.isArray(l.itemIds) ? l.itemIds.map(String) : [],
        }))
    : [];

  return {
    activeTab: ['closet', 'outfits', 'tryon'].includes(rawCloset.activeTab) ? rawCloset.activeTab : 'closet',
    categoryFilter: rawCloset.categoryFilter || 'All',
    seasonFilter: rawCloset.seasonFilter || 'All',
    searchQuery: String(rawCloset.searchQuery || ''),
    items,
    outfits,
    canvasDraft,
    tryOnPortrait,
    tryOnDraft,
    tryOnLooks,
  };
}

function getCloset() {
  const s = getAppState();
  if (!s) return createDefaultClosetState();
  if (!s.closet || !Array.isArray(s.closet.items)) {
    s.closet = ensureClosetState(s.closet);
  }
  return s.closet;
}

// Keep localStorage clean & lightweight: NEVER store multi-MB base64 strings
function sanitizeClosetForStorage(closetInput) {
  const closet = ensureClosetState(closetInput);
  return {
    activeTab: closet.activeTab,
    categoryFilter: closet.categoryFilter,
    seasonFilter: closet.seasonFilter,
    searchQuery: closet.searchQuery,
    items: closet.items.map((it) => ({
      id: it.id,
      name: it.name,
      category: it.category,
      colorName: it.colorName,
      colorHex: it.colorHex,
      accentColorKey: it.accentColorKey,
      seasons: it.seasons,
      occasions: it.occasions,
      material: it.material,
      fitNotes: it.fitNotes,
      stylingNote: it.stylingNote,
      localAssetUrl: it.localAssetUrl && !it.localAssetUrl.startsWith('data:') ? it.localAssetUrl : null,
      driveFileId: it.driveFileId || null,
      driveFileName: it.driveFileName || null,
      driveWebViewLink: it.driveWebViewLink || null,
      wearCount: it.wearCount || 0,
      createdAt: it.createdAt,
    })),
    outfits: closet.outfits,
    canvasDraft: closet.canvasDraft,
    tryOnPortrait: closet.tryOnPortrait
      ? {
          driveFileId: closet.tryOnPortrait.driveFileId || null,
          driveFileName: closet.tryOnPortrait.driveFileName || null,
          driveWebViewLink: closet.tryOnPortrait.driveWebViewLink || null,
          updatedAt: closet.tryOnPortrait.updatedAt,
        }
      : null,
    tryOnDraft: closet.tryOnDraft,
    tryOnLooks: closet.tryOnLooks.map((l) => ({
      id: l.id,
      title: l.title,
      createdAt: l.createdAt,
      driveFileId: l.driveFileId || null,
      driveFileName: l.driveFileName || null,
      driveWebViewLink: l.driveWebViewLink || null,
      itemIds: l.itemIds || [],
    })),
  };
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

// ============================================================================
// IMAGE PROCESSING & CLIENT-SIDE STUDIO BACKGROUND CUTOUT
// ============================================================================
function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Unable to read image file.'));
    reader.readAsDataURL(file);
  });
}

function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Image failed to decode.'));
    img.src = src;
  });
}

async function normalizeUploadedImage(dataUrl, maxDim = 960, mimeType = 'image/jpeg', quality = 0.88) {
  const img = await loadImageElement(dataUrl);
  let w = img.naturalWidth || img.width || 600;
  let h = img.naturalHeight || img.height || 600;
  if (w > maxDim || h > maxDim) {
    const ratio = Math.min(maxDim / w, maxDim / h);
    w = Math.max(1, Math.round(w * ratio));
    h = Math.max(1, Math.round(h * ratio));
  }
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0, w, h);
  return canvas.toDataURL(mimeType, quality);
}

// Edge-sampled BFS background flood-fill with soft alpha feathering (outputs transparent PNG)
async function removeStudioBackground(dataUrl, tolerance = 28) {
  const img = await loadImageElement(dataUrl);
  const maxDim = 760;
  let w = img.naturalWidth || img.width || 512;
  let h = img.naturalHeight || img.height || 512;
  if (w > maxDim || h > maxDim) {
    const ratio = Math.min(maxDim / w, maxDim / h);
    w = Math.max(1, Math.round(w * ratio));
    h = Math.max(1, Math.round(h * ratio));
  }

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, w, h);
  const imageData = ctx.getImageData(0, 0, w, h);
  const data = imageData.data;

  // Sample border corners & mid-edges to identify dominant backdrop color
  const sampleCoords = [
    [2, 2],
    [w - 3, 2],
    [2, h - 3],
    [w - 3, h - 3],
    [Math.floor(w / 2), 2],
    [2, Math.floor(h / 2)],
    [w - 3, Math.floor(h / 2)],
  ];
  let sr = 0;
  let sg = 0;
  let sb = 0;
  let count = 0;
  sampleCoords.forEach(([sx, sy]) => {
    const x = clamp(sx, 0, w - 1);
    const y = clamp(sy, 0, h - 1);
    const idx = (y * w + x) * 4;
    if (data[idx + 3] > 20) {
      sr += data[idx];
      sg += data[idx + 1];
      sb += data[idx + 2];
      count += 1;
    }
  });
  if (count === 0) return canvas.toDataURL('image/png');
  const bgR = sr / count;
  const bgG = sg / count;
  const bgB = sb / count;

  const thresh = Math.max(6, Number(tolerance) || 28) * 1.95;
  const featherSpan = 22;
  const visited = new Uint8Array(w * h);
  const bgMask = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const colorDist = (pixelIndex) => {
    const idx = pixelIndex * 4;
    const dr = data[idx] - bgR;
    const dg = data[idx + 1] - bgG;
    const db = data[idx + 2] - bgB;
    return Math.sqrt(dr * dr + dg * dg + db * db);
  };

  const enqueueIfBg = (x, y) => {
    const p = y * w + x;
    if (visited[p]) return;
    visited[p] = 1;
    if (data[p * 4 + 3] < 16 || colorDist(p) <= thresh) {
      bgMask[p] = 1;
      queue[tail++] = p;
    }
  };

  for (let x = 0; x < w; x += 1) {
    enqueueIfBg(x, 0);
    enqueueIfBg(x, h - 1);
  }
  for (let y = 0; y < h; y += 1) {
    enqueueIfBg(0, y);
    enqueueIfBg(w - 1, y);
  }

  while (head < tail) {
    const p = queue[head++];
    const x = p % w;
    const y = (p - x) / w;

    if (x > 0) enqueueIfBg(x - 1, y);
    if (x < w - 1) enqueueIfBg(x + 1, y);
    if (y > 0) enqueueIfBg(x, y - 1);
    if (y < h - 1) enqueueIfBg(x, y + 1);
  }

  for (let p = 0; p < w * h; p += 1) {
    const idx = p * 4;
    if (bgMask[p]) {
      data[idx + 3] = 0;
    } else {
      // Softly feather pixels bordering the background cutout
      const x = p % w;
      const y = (p - x) / w;
      const touchesBg =
        (x > 0 && bgMask[p - 1]) ||
        (x < w - 1 && bgMask[p + 1]) ||
        (y > 0 && bgMask[p - w]) ||
        (y < h - 1 && bgMask[p + w]);
      if (touchesBg) {
        const d = colorDist(p);
        if (d < thresh + featherSpan) {
          const factor = clamp((d - thresh * 0.65) / featherSpan, 0.15, 1);
          data[idx + 3] = Math.round(data[idx + 3] * factor);
        }
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL('image/png');
}

// ============================================================================
// PHOTO RESOLUTION & GOOGLE DRIVE HYDRATION
// ============================================================================
function getItemDisplaySrc(item) {
  if (!item) return '';
  if (item.driveFileId && hydratedDriveUrls.has(item.driveFileId)) {
    return hydratedDriveUrls.get(item.driveFileId);
  }
  const pending = pendingLocalUploads.get(item.id);
  if (pending?.dataUrl) return pending.dataUrl;
  if (item.localAssetUrl) return item.localAssetUrl;
  return '';
}

function getPortraitDisplaySrc(portrait) {
  if (!portrait) return '';
  if (portrait.driveFileId && hydratedDriveUrls.has(portrait.driveFileId)) {
    return hydratedDriveUrls.get(portrait.driveFileId);
  }
  const pending = pendingLocalUploads.get('tryon-portrait');
  if (pending?.dataUrl) return pending.dataUrl;
  return '';
}

function getLookDisplaySrc(look) {
  if (!look) return '';
  if (look.driveFileId && hydratedDriveUrls.has(look.driveFileId)) {
    return hydratedDriveUrls.get(look.driveFileId);
  }
  const pending = pendingLocalUploads.get(look.id);
  if (pending?.dataUrl) return pending.dataUrl;
  return '';
}

async function resolveItemDataUrlForCanvasOrAi(item) {
  if (!item) return '';
  const pending = pendingLocalUploads.get(item.id);
  if (pending?.dataUrl) return pending.dataUrl;

  const drive = getDriveBridge();
  if (item.driveFileId && drive?.isDriveConnected?.()) {
    const dataUrl = await drive.fetchDriveImageDataUrl(item.driveFileId);
    if (dataUrl) return dataUrl;
  }

  if (item.localAssetUrl) {
    const img = await loadImageElement(item.localAssetUrl);
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth || 512;
    canvas.height = img.naturalHeight || 512;
    canvas.getContext('2d').drawImage(img, 0, 0);
    return canvas.toDataURL('image/jpeg', 0.9);
  }
  return '';
}

async function resolvePortraitDataUrl(portrait) {
  const pending = pendingLocalUploads.get('tryon-portrait');
  if (pending?.dataUrl) return pending.dataUrl;
  const drive = getDriveBridge();
  if (portrait?.driveFileId && drive?.isDriveConnected?.()) {
    return (await drive.fetchDriveImageDataUrl(portrait.driveFileId)) || '';
  }
  return '';
}

function countPendingUploads() {
  const closet = getCloset();
  let count = 0;
  closet.items.forEach((it) => {
    if (!it.driveFileId && pendingLocalUploads.has(it.id)) count += 1;
  });
  if (closet.tryOnPortrait && !closet.tryOnPortrait.driveFileId && pendingLocalUploads.has('tryon-portrait')) {
    count += 1;
  }
  closet.tryOnLooks.forEach((lk) => {
    if (!lk.driveFileId && pendingLocalUploads.has(lk.id)) count += 1;
  });
  return count;
}

function hydrateVisibleDriveImages() {
  const drive = getDriveBridge();
  if (!drive?.isDriveConnected?.()) return;

  const imgs = document.querySelectorAll('img[data-closet-drive-id]');
  imgs.forEach((imgEl) => {
    const fileId = imgEl.getAttribute('data-closet-drive-id');
    if (!fileId) return;
    const cached = hydratedDriveUrls.get(fileId);
    if (cached) {
      if (imgEl.getAttribute('src') !== cached) {
        imgEl.setAttribute('src', cached);
        imgEl.classList.remove('opacity-0');
      }
      const fallback = imgEl.parentElement?.querySelector('[data-closet-drive-fallback]');
      if (fallback) fallback.classList.add('hidden');
      return;
    }

    if (inFlightDriveFetches.has(fileId)) return;
    inFlightDriveFetches.add(fileId);

    drive
      .fetchDriveImageObjectUrl(fileId)
      .then((objectUrl) => {
        if (!objectUrl) return;
        hydratedDriveUrls.set(fileId, objectUrl);
        document.querySelectorAll(`img[data-closet-drive-id="${CSS.escape(fileId)}"]`).forEach((el) => {
          el.setAttribute('src', objectUrl);
          el.classList.remove('opacity-0');
          const fb = el.parentElement?.querySelector('[data-closet-drive-fallback]');
          if (fb) fb.classList.add('hidden');
        });
      })
      .catch((err) => {
        console.warn('Closet Drive image hydration skipped:', err?.message || err);
      })
      .finally(() => {
        inFlightDriveFetches.delete(fileId);
      });
  });
}

async function syncPendingUploadsToDrive() {
  const drive = getDriveBridge();
  if (!drive?.isDriveConnected?.()) {
    showToast('Sign in with Google Drive first to upload pending photos.', 'warn');
    return;
  }
  if (runtimeUi.syncingPendingToDrive) return;
  runtimeUi.syncingPendingToDrive = true;
  renderClosetWorkspace();

  let uploaded = 0;
  try {
    const closet = getCloset();
    for (const item of closet.items) {
      if (!item.driveFileId && pendingLocalUploads.has(item.id)) {
        const entry = pendingLocalUploads.get(item.id);
        const saved = await drive.uploadClosetPhotoToDrive({
          dataUrl: entry.dataUrl,
          filename: entry.filename || `${slugify(item.name)}.png`,
        });
        item.driveFileId = saved.id;
        item.driveFileName = saved.name;
        item.driveWebViewLink = saved.webViewLink;
        if (saved.objectUrl) hydratedDriveUrls.set(saved.id, saved.objectUrl);
        pendingLocalUploads.delete(item.id);
        uploaded += 1;
      }
    }

    if (closet.tryOnPortrait && !closet.tryOnPortrait.driveFileId && pendingLocalUploads.has('tryon-portrait')) {
      const entry = pendingLocalUploads.get('tryon-portrait');
      const saved = await drive.uploadClosetPhotoToDrive({
        dataUrl: entry.dataUrl,
        filename: entry.filename || 'tryon-portrait.jpg',
      });
      closet.tryOnPortrait.driveFileId = saved.id;
      closet.tryOnPortrait.driveFileName = saved.name;
      closet.tryOnPortrait.driveWebViewLink = saved.webViewLink;
      if (saved.objectUrl) hydratedDriveUrls.set(saved.id, saved.objectUrl);
      pendingLocalUploads.delete('tryon-portrait');
      uploaded += 1;
    }

    for (const look of closet.tryOnLooks) {
      if (!look.driveFileId && pendingLocalUploads.has(look.id)) {
        const entry = pendingLocalUploads.get(look.id);
        const saved = await drive.uploadClosetPhotoToDrive({
          dataUrl: entry.dataUrl,
          filename: entry.filename || `${slugify(look.title)}-tryon.png`,
        });
        look.driveFileId = saved.id;
        look.driveFileName = saved.name;
        look.driveWebViewLink = saved.webViewLink;
        if (saved.objectUrl) hydratedDriveUrls.set(saved.id, saved.objectUrl);
        pendingLocalUploads.delete(look.id);
        uploaded += 1;
      }
    }

    persistAppState();
    showToast(
      uploaded > 0
        ? `Synced ${uploaded} photo${uploaded === 1 ? '' : 's'} to Google Drive (AI Closet Photos).`
        : 'All closet photos are already backed up in Google Drive.',
      'ok'
    );
  } catch (err) {
    console.error('Sync pending uploads error:', err);
    showToast(`Drive sync failed: ${err?.message || 'Please try again.'}`, 'error');
  } finally {
    runtimeUi.syncingPendingToDrive = false;
    renderClosetWorkspace();
  }
}

function slugify(text) {
  return String(text || 'garment')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'garment';
}

// ============================================================================
// GOOGLE SIGN-IN BUTTON (OFFICIAL GSI STYLING) & DRIVE VAULT HEADER
// ============================================================================
function renderDriveVaultBannerHtml() {
  const drive = getDriveBridge();
  const acct = drive?.getDriveAccountInfo ? drive.getDriveAccountInfo() : { connected: false, email: '' };
  const closet = getCloset();
  const driveStoredCount =
    closet.items.filter((i) => i.driveFileId).length +
    (closet.tryOnPortrait?.driveFileId ? 1 : 0) +
    closet.tryOnLooks.filter((l) => l.driveFileId).length;
  const pendingCount = countPendingUploads();

  if (!acct.connected) {
    return `
      <div class="bg-cardbg border border-borderline rounded-2xl px-3.5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="flex items-start gap-2.5 min-w-0">
          <div class="w-8 h-8 rounded-xl bg-pillbg border border-borderline flex items-center justify-center flex-shrink-0 mt-0.5" style="color: rgb(var(--color-secondary-2));">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 15a4.5 4.5 0 004.5 4.5H18a3.75 3.75 0 001.332-7.257 3 3 0 00-3.758-3.848 5.25 5.25 0 00-10.233 2.33A4.502 4.502 0 002.25 15z"/>
            </svg>
          </div>
          <div class="min-w-0">
            <p class="text-xs font-semibold text-primarytext">Google Drive Photo Vault</p>
            <p class="text-[11px] text-secondarytext leading-snug mt-0.5">
              Connect Drive so garment photos, portraits, and saved try-on looks stay stored in your <span class="text-primarytext font-medium">AI Closet Photos</span> folder${pendingCount > 0 ? ` · ${pendingCount} waiting to upload` : ''}.
            </p>
          </div>
        </div>
        <button
          type="button"
          onclick="window.ClosetWardrobe.connectDrive()"
          class="tactile-btn flex items-center justify-center gap-2.5 px-3.5 py-2 rounded-xl bg-white text-[#1F1F1F] border border-[#747775]/40 text-xs font-semibold flex-shrink-0 shadow-sm hover:brightness-95 transition"
        >
          <svg class="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          <span>Sign in with Google</span>
        </button>
      </div>
    `;
  }

  return `
    <div class="bg-cardbg border border-borderline rounded-2xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
      <div class="flex items-center gap-2.5 min-w-0">
        <span class="w-2 h-2 rounded-full flex-shrink-0" style="background-color: rgb(var(--color-secondary-1));"></span>
        <div class="min-w-0">
          <p class="text-[11.5px] font-semibold text-primarytext truncate">Drive Vault · AI Closet Photos</p>
          <p class="text-[10.5px] text-secondarytext truncate">
            ${esc(acct.email || acct.name || 'Google Drive')} · <span class="tabular-nums">${driveStoredCount}</span> in Drive${pendingCount > 0 ? ` · <span class="text-coral font-medium">${pendingCount} unsynced</span>` : ''}
          </p>
        </div>
      </div>
      <div class="flex items-center gap-1.5 flex-shrink-0">
        ${
          pendingCount > 0
            ? `<button type="button" onclick="window.ClosetWardrobe.syncPendingUploadsToDrive()" ${runtimeUi.syncingPendingToDrive ? 'disabled' : ''} class="tactile-btn px-2.5 py-1.5 rounded-xl bg-coral text-onaccent text-[11px] font-semibold">
                ${runtimeUi.syncingPendingToDrive ? 'Syncing…' : `Sync ${pendingCount} to Drive`}
              </button>`
            : ''
        }
        <button
          type="button"
          onclick="window.ClosetWardrobe.openAddGarmentModal(null, { openDrivePicker: true })"
          class="tactile-btn px-2.5 py-1.5 rounded-xl bg-pillbg border border-borderline hover:border-coral text-[11px] font-semibold text-primarytext"
        >
          Import from Drive
        </button>
      </div>
    </div>
  `;
}

// ============================================================================
// SHARED IMAGE RENDERER (WITH DRIVE HYDRATION & CLEAN FALLBACK)
// ============================================================================
function renderClosetPhotoImgHtml({ src, driveFileId, alt, className = 'w-full h-full object-contain', fallbackLabel = 'Photo' }) {
  const driveConnected = Boolean(getDriveBridge()?.isDriveConnected?.());
  const hasSrc = Boolean(src);
  const driveAttr = driveFileId ? `data-closet-drive-id="${esc(driveFileId)}"` : '';
  const needsSignIn = Boolean(driveFileId && !hasSrc && !driveConnected);

  return `
    ${
      hasSrc || driveFileId
        ? `<img
            src="${hasSrc ? esc(src) : ''}"
            ${driveAttr}
            alt="${esc(alt)}"
            referrerpolicy="no-referrer"
            class="${className} ${hasSrc ? '' : 'opacity-0'} transition-opacity duration-200 select-none"
            draggable="false"
            onerror="this.classList.add('opacity-0'); const fb = this.parentElement?.querySelector('[data-closet-drive-fallback]'); if (fb) fb.classList.remove('hidden');"
          />`
        : ''
    }
    <div
      data-closet-drive-fallback
      class="${hasSrc ? 'hidden' : 'flex'} absolute inset-0 flex-col items-center justify-center gap-1.5 px-3 text-center text-secondarytext pointer-events-none"
    >
      <svg class="w-6 h-6 opacity-60" fill="none" stroke="currentColor" stroke-width="1.6" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 19.5h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5z"/>
      </svg>
      <span class="text-[10px] font-medium leading-tight">${needsSignIn ? 'Sign in to Drive' : esc(fallbackLabel)}</span>
    </div>
  `;
}

// ============================================================================
// MAIN WORKSPACE RENDERER (#profile-inventory-list)
// ============================================================================
function renderClosetWorkspace() {
  const root = document.getElementById('profile-inventory-list');
  if (!root) return;

  const closet = getCloset();
  const activeTab = closet.activeTab || 'closet';

  const tabBtn = (id, label, count) => {
    const active = activeTab === id;
    return `
      <button
        type="button"
        onclick="window.ClosetWardrobe.setTab('${id}')"
        class="tactile-btn py-2 px-2 rounded-xl text-xs transition flex items-center justify-center gap-1.5 ${
          active
            ? 'bg-coral text-onaccent font-bold'
            : 'text-secondarytext hover:text-primarytext font-medium'
        }"
      >
        <span>${label}</span>
        <span class="text-[10.5px] tabular-nums ${active ? 'opacity-85' : 'text-mutedtext'}">${count}</span>
      </button>
    `;
  };

  let bodyHtml = '';
  if (activeTab === 'closet') {
    bodyHtml = renderClosetTabHtml(closet);
  } else if (activeTab === 'outfits') {
    bodyHtml = renderOutfitsTabHtml(closet);
  } else {
    bodyHtml = renderTryOnTabHtml(closet);
  }

  root.innerHTML = `
    <div class="space-y-3.5">
      ${renderDriveVaultBannerHtml()}

      <!-- Segmented Mode Switcher: Closet | Outfits | Try-On -->
      <div class="bg-cardbg border border-borderline rounded-2xl p-1 grid grid-cols-3 gap-1">
        ${tabBtn('closet', 'Closet', closet.items.length)}
        ${tabBtn('outfits', 'Outfits', closet.outfits.length)}
        ${tabBtn('tryon', 'Try-On', closet.tryOnLooks.length)}
      </div>

      ${bodyHtml}
    </div>
  `;

  hydrateVisibleDriveImages();
  if (activeTab === 'outfits') {
    wireCanvasDragInteractions('outfit');
  } else if (activeTab === 'tryon') {
    wireCanvasDragInteractions('tryon');
  }
}

// ============================================================================
// TAB 1: CLOSET (WARDROBE GRID + FILTERS + WEAR LOGGING)
// ============================================================================
function renderClosetTabHtml(closet) {
  const query = (closet.searchQuery || '').trim().toLowerCase();
  const filtered = closet.items.filter((item) => {
    if (closet.categoryFilter !== 'All' && item.category !== closet.categoryFilter) return false;
    if (closet.seasonFilter !== 'All' && !(item.seasons || []).includes(closet.seasonFilter)) return false;
    if (query) {
      const hay = `${item.name} ${item.category} ${item.colorName} ${item.material} ${(item.occasions || []).join(' ')}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  const catButtons = ['All', ...CLOSET_CATEGORIES]
    .map((cat) => {
      const active = closet.categoryFilter === cat;
      return `
        <button
          type="button"
          onclick="window.ClosetWardrobe.setCategoryFilter('${esc(cat)}')"
          class="tactile-btn px-3 py-1.5 rounded-xl text-[11px] whitespace-nowrap border transition ${
            active
              ? 'bg-coral text-onaccent border-coral font-semibold'
              : 'bg-cardbg border-borderline text-secondarytext hover:text-primarytext font-medium'
          }"
        >${esc(cat)}</button>
      `;
    })
    .join('');

  const seasonButtons = ['All', ...CLOSET_SEASONS]
    .map((s) => {
      const active = closet.seasonFilter === s;
      return `
        <button
          type="button"
          onclick="window.ClosetWardrobe.setSeasonFilter('${esc(s)}')"
          class="tactile-btn px-2.5 py-1 rounded-lg text-[10.5px] whitespace-nowrap transition ${
            active
              ? 'text-primarytext font-bold bg-pillbg border border-borderline'
              : 'text-secondarytext hover:text-primarytext font-medium'
          }"
        >${s === 'All' ? 'All Seasons' : esc(s)}</button>
      `;
    })
    .join('');

  const gridHtml =
    filtered.length === 0
      ? `
        <div class="bg-cardbg border border-borderline rounded-2xl px-4 py-8 text-center space-y-2.5">
          <p class="font-display text-sm font-bold text-primarytext">No garments match this filter</p>
          <p class="text-xs text-secondarytext">Clear filters or add a new clothing photo to your Drive-backed closet.</p>
          <div class="flex items-center justify-center gap-2 pt-1">
            <button type="button" onclick="window.ClosetWardrobe.resetFilters()" class="tactile-btn px-3 py-1.5 rounded-xl bg-pillbg border border-borderline text-xs font-semibold text-primarytext">Reset Filters</button>
            <button type="button" onclick="window.ClosetWardrobe.openAddGarmentModal()" class="tactile-btn px-3 py-1.5 rounded-xl bg-coral text-onaccent text-xs font-semibold">Add Piece</button>
          </div>
        </div>
      `
      : `
        <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
          ${filtered
            .map((item) => {
              const src = getItemDisplaySrc(item);
              const isPending = !item.driveFileId && pendingLocalUploads.has(item.id);
              const harmonyAccent = resolvePaletteHex(item.accentColorKey);
              return `
                <article class="bg-cardbg border border-borderline hover:border-coral/70 rounded-2xl overflow-hidden flex flex-col transition group">
                  <button
                    type="button"
                    onclick="window.ClosetWardrobe.openDetailModal('${esc(item.id)}')"
                    class="relative aspect-[4/5] w-full bg-pillbg/75 overflow-hidden flex items-center justify-center p-2.5 text-left"
                  >
                    ${renderClosetPhotoImgHtml({
                      src,
                      driveFileId: item.driveFileId,
                      alt: item.name,
                      className: 'w-full h-full object-contain rounded-lg group-hover:scale-[1.03] transition-transform duration-300',
                      fallbackLabel: item.category,
                    })}
                    <span
                      class="absolute top-2 left-2 w-2.5 h-2.5 rounded-full ring-2 ring-cardbg"
                      style="background-color: ${esc(item.colorHex || harmonyAccent)};"
                      title="${esc(item.colorName)}"
                    ></span>
                    ${
                      item.driveFileId
                        ? `<span class="absolute top-2 right-2 w-6 h-6 rounded-full bg-sheetbg/85 border border-borderline flex items-center justify-center text-secondarytext" title="Stored in Google Drive">
                            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 15a4.5 4.5 0 004.5 4.5H18a3.75 3.75 0 001.332-7.257 3 3 0 00-3.758-3.848 5.25 5.25 0 00-10.233 2.33A4.502 4.502 0 002.25 15z"/></svg>
                          </span>`
                        : isPending
                          ? `<span class="absolute top-2 right-2 px-1.5 py-0.5 rounded-md bg-sheetbg/90 border border-borderline text-[9.5px] font-semibold text-coral">Unsynced</span>`
                          : ''
                    }
                  </button>
                  <div class="px-3 py-2.5 flex-1 flex flex-col justify-between gap-2">
                    <button
                      type="button"
                      onclick="window.ClosetWardrobe.openDetailModal('${esc(item.id)}')"
                      class="text-left min-w-0"
                    >
                      <p class="text-xs font-semibold text-primarytext truncate">${esc(item.name)}</p>
                      <p class="text-[10.5px] text-secondarytext truncate mt-0.5">
                        ${esc(item.category)} · ${esc(item.colorName)}
                      </p>
                    </button>
                    <div class="flex items-center justify-between gap-1.5 pt-1 border-t border-borderline/50">
                      <span class="text-[10.5px] text-mutedtext tabular-nums">${item.wearCount || 0} wears</span>
                      <div class="flex items-center gap-1">
                        <button
                          type="button"
                          onclick="window.ClosetWardrobe.incrementWear('${esc(item.id)}')"
                          class="tactile-btn px-2 py-0.5 rounded-lg bg-pillbg hover:text-coral text-[10.5px] font-semibold text-secondarytext transition"
                          title="Log a wear"
                        >+1</button>
                        <button
                          type="button"
                          onclick="window.ClosetWardrobe.addItemToOutfitCanvas('${esc(item.id)}', true)"
                          class="tactile-btn p-1 rounded-lg bg-pillbg hover:text-coral text-secondarytext transition"
                          title="Style on Outfit Canvas"
                        >
                          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z"/></svg>
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>
      `;

  return `
    <div class="space-y-3">
      <!-- Search + Quick Add Bar -->
      <div class="flex items-center gap-2">
        <div class="relative flex-1">
          <svg class="w-4 h-4 text-mutedtext absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"/>
          </svg>
          <input
            type="text"
            value="${esc(closet.searchQuery || '')}"
            oninput="window.ClosetWardrobe.setSearchQuery(this.value)"
            placeholder="Search pieces, colors, materials…"
            class="w-full bg-cardbg border border-borderline focus:border-coral focus:outline-none rounded-xl pl-9 pr-3 py-2 text-xs text-primarytext placeholder-mutedtext"
          />
        </div>
        <button
          type="button"
          onclick="window.ClosetWardrobe.openAddGarmentModal()"
          class="tactile-btn px-3.5 py-2 rounded-xl bg-coral text-onaccent text-xs font-semibold whitespace-nowrap flex items-center gap-1.5"
        >
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15"/></svg>
          <span>Add Piece</span>
        </button>
      </div>

      <!-- Category & Season Filters -->
      <div class="space-y-2">
        <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          ${catButtons}
        </div>
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-1 overflow-x-auto no-scrollbar">
            ${seasonButtons}
          </div>
          <span class="text-[11px] text-mutedtext tabular-nums whitespace-nowrap">${filtered.length} of ${closet.items.length}</span>
        </div>
      </div>

      ${gridHtml}
    </div>
  `;
}

// ============================================================================
// TAB 2: OUTFITS (FREEFORM WHITEBOARD CANVAS + AI STYLIST + LOOKBOOK)
// ============================================================================
function renderOutfitsTabHtml(closet) {
  const draft = closet.canvasDraft;
  const itemById = new Map(closet.items.map((i) => [i.id, i]));
  const onCanvasIds = new Set(draft.layers.map((l) => l.itemId));
  const selectedLayer = draft.layers.find((l) => l.itemId === runtimeUi.selectedCanvasLayerId) || null;
  const selectedItem = selectedLayer ? itemById.get(selectedLayer.itemId) : null;

  const layersHtml = [...draft.layers]
    .sort((a, b) => (a.z || 0) - (b.z || 0))
    .map((layer) => {
      const item = itemById.get(layer.itemId);
      if (!item) return '';
      const src = getItemDisplaySrc(item);
      const isSelected = runtimeUi.selectedCanvasLayerId === layer.itemId;
      const sizePx = Math.round(132 * (layer.scale || 1));
      return `
        <div
          data-canvas-layer="${esc(layer.itemId)}"
          style="left:${layer.x}%; top:${layer.y}%; width:${sizePx}px; height:${sizePx}px; z-index:${layer.z || 1}; transform: translate(-50%, -50%) rotate(${layer.rotation || 0}deg);"
          class="absolute touch-none cursor-grab active:cursor-grabbing rounded-xl p-1 transition-shadow ${
            isSelected ? 'ring-2 ring-coral bg-cardbg/40 shadow-lg' : 'hover:ring-1 hover:ring-borderline'
          }"
        >
          <div class="relative w-full h-full flex items-center justify-center pointer-events-none">
            ${renderClosetPhotoImgHtml({
              src,
              driveFileId: item.driveFileId,
              alt: item.name,
              className: 'w-full h-full object-contain drop-shadow-md',
              fallbackLabel: item.name,
            })}
          </div>
        </div>
      `;
    })
    .join('');

  const trayHtml = closet.items
    .map((item) => {
      const active = onCanvasIds.has(item.id);
      const src = getItemDisplaySrc(item);
      return `
        <button
          type="button"
          onclick="window.ClosetWardrobe.toggleCanvasItem('${esc(item.id)}')"
          class="tactile-btn flex-shrink-0 w-[72px] rounded-xl p-1.5 border text-left transition ${
            active ? 'bg-pillbg border-coral' : 'bg-cardbg border-borderline hover:border-coral/60'
          }"
        >
          <div class="relative aspect-square w-full rounded-lg bg-appbg/50 overflow-hidden flex items-center justify-center p-1">
            ${renderClosetPhotoImgHtml({
              src,
              driveFileId: item.driveFileId,
              alt: item.name,
              className: 'w-full h-full object-contain',
              fallbackLabel: '',
            })}
            ${
              active
                ? `<span class="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-coral text-onaccent flex items-center justify-center text-[9px] font-bold">✓</span>`
                : ''
            }
          </div>
          <p class="text-[10px] font-medium text-primarytext truncate mt-1">${esc(item.name)}</p>
        </button>
      `;
    })
    .join('');

  const lookbookHtml =
    closet.outfits.length === 0
      ? `<p class="text-xs text-mutedtext text-center py-5">Save your first outfit collage from the canvas above.</p>`
      : `
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          ${closet.outfits
            .map((outfit) => {
              const outfitItems = outfit.layers.map((l) => itemById.get(l.itemId)).filter(Boolean);
              return `
                <div class="bg-cardbg border border-borderline rounded-2xl p-3 space-y-2.5 flex flex-col justify-between">
                  <div class="space-y-2">
                    <div class="relative h-36 rounded-xl bg-pillbg/75 border border-borderline/60 overflow-hidden">
                      ${outfit.layers
                        .slice(0, 6)
                        .map((layer) => {
                          const it = itemById.get(layer.itemId);
                          if (!it) return '';
                          const src = getItemDisplaySrc(it);
                          const sz = Math.round(58 * clamp(layer.scale || 1, 0.6, 1.25));
                          return `
                            <div
                              style="left:${layer.x}%; top:${layer.y}%; width:${sz}px; height:${sz}px; z-index:${layer.z || 1}; transform: translate(-50%, -50%) rotate(${layer.rotation || 0}deg);"
                              class="absolute pointer-events-none"
                            >
                              ${renderClosetPhotoImgHtml({
                                src,
                                driveFileId: it.driveFileId,
                                alt: it.name,
                                className: 'w-full h-full object-contain drop-shadow-sm',
                                fallbackLabel: '',
                              })}
                            </div>
                          `;
                        })
                        .join('')}
                    </div>
                    <div>
                      <p class="font-display text-sm font-bold text-primarytext truncate">${esc(outfit.title)}</p>
                      <p class="text-[11px] text-secondarytext mt-0.5">
                        ${esc(outfit.occasion)} · ${esc(outfit.season)} · <span class="tabular-nums">${outfitItems.length} pieces</span> · <span class="tabular-nums">${outfit.wearCount || 0} wears</span>
                      </p>
                      ${outfit.note ? `<p class="text-[11px] text-mutedtext line-clamp-2 mt-1">${esc(outfit.note)}</p>` : ''}
                    </div>
                  </div>
                  <div class="flex items-center justify-between gap-1.5 pt-2 border-t border-borderline/50">
                    <div class="flex items-center gap-1.5">
                      <button type="button" onclick="window.ClosetWardrobe.loadOutfitToCanvas('${esc(outfit.id)}')" class="tactile-btn px-2.5 py-1 rounded-lg bg-pillbg border border-borderline hover:border-coral text-[11px] font-semibold text-primarytext">Edit</button>
                      <button type="button" onclick="window.ClosetWardrobe.sendOutfitToTryOn('${esc(outfit.id)}')" class="tactile-btn px-2.5 py-1 rounded-lg bg-coral text-onaccent text-[11px] font-semibold">Try On</button>
                    </div>
                    <div class="flex items-center gap-1">
                      <button type="button" onclick="window.ClosetWardrobe.logOutfitWear('${esc(outfit.id)}')" class="tactile-btn px-2 py-1 rounded-lg bg-pillbg text-[11px] font-semibold text-secondarytext hover:text-coral" title="Log outfit wear">+1</button>
                      <button type="button" onclick="window.ClosetWardrobe.deleteOutfit('${esc(outfit.id)}')" class="tactile-btn p-1 rounded-lg text-secondarytext hover:text-coral" title="Delete outfit">
                        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
                      </button>
                    </div>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      `;

  return `
    <div class="space-y-4">
      <!-- AI Outfit Stylist Card -->
      <div class="bg-cardbg border border-borderline rounded-2xl p-3.5 space-y-2.5">
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="w-2 h-2 rounded-full" style="background-color: rgb(var(--color-secondary-3));"></span>
            <p class="text-xs font-semibold text-primarytext">AI Stylist</p>
          </div>
          <span class="text-[10.5px] text-secondarytext">Builds from your real pieces</span>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-[1fr_auto_auto] gap-2">
          <input
            type="text"
            value="${esc(runtimeUi.stylistPrompt)}"
            oninput="window.ClosetWardrobe.setStylistField('prompt', this.value)"
            placeholder="e.g. Cool rainy studio day, sharp coffee meeting…"
            class="bg-appbg border border-borderline focus:border-coral focus:outline-none rounded-xl px-3 py-2 text-xs text-primarytext placeholder-mutedtext"
          />
          <select
            onchange="window.ClosetWardrobe.setStylistField('occasion', this.value)"
            class="bg-appbg border border-borderline focus:border-coral focus:outline-none rounded-xl px-2.5 py-2 text-xs text-primarytext"
          >
            ${CLOSET_OCCASIONS.map((o) => `<option value="${esc(o)}" ${runtimeUi.stylistOccasion === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}
          </select>
          <button
            type="button"
            onclick="window.ClosetWardrobe.runAiStylist()"
            ${runtimeUi.stylistLoading ? 'disabled' : ''}
            class="tactile-btn px-3.5 py-2 rounded-xl bg-coral text-onaccent text-xs font-semibold whitespace-nowrap disabled:opacity-60"
          >
            ${runtimeUi.stylistLoading ? 'Styling…' : 'AI Suggest'}
          </button>
        </div>
        ${runtimeUi.stylistError ? `<p class="text-[11px] text-coral">${esc(runtimeUi.stylistError)}</p>` : ''}
        ${
          runtimeUi.stylistResult
            ? `<div class="bg-pillbg/75 border border-borderline rounded-xl px-3 py-2.5 space-y-1">
                <p class="text-xs font-semibold text-primarytext">${esc(runtimeUi.stylistResult.title)} · ${esc(runtimeUi.stylistResult.occasion)}</p>
                <p class="text-[11px] text-secondarytext leading-relaxed">${esc(runtimeUi.stylistResult.stylingRationale)}</p>
                ${runtimeUi.stylistResult.wearTip ? `<p class="text-[10.5px] text-mutedtext">Tip: ${esc(runtimeUi.stylistResult.wearTip)}</p>` : ''}
              </div>`
            : ''
        }
      </div>

      <!-- Freeform Outfit Whiteboard Canvas -->
      <div class="bg-cardbg border border-borderline rounded-2xl p-3.5 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p class="font-display text-sm font-bold text-primarytext">Outfit Canvas</p>
            <p class="text-[11px] text-secondarytext">Drag, resize, and rotate pieces freely to compose a look</p>
          </div>
          <div class="flex items-center gap-1.5">
            <button type="button" onclick="window.ClosetWardrobe.autoLayoutOutfitCanvas()" class="tactile-btn px-2.5 py-1 rounded-lg bg-pillbg border border-borderline hover:border-coral text-[11px] font-semibold text-primarytext">Auto Layout</button>
            <button type="button" onclick="window.ClosetWardrobe.clearOutfitCanvas()" class="tactile-btn px-2.5 py-1 rounded-lg bg-pillbg border border-borderline hover:border-coral text-[11px] font-medium text-secondarytext">Clear</button>
          </div>
        </div>

        <div
          id="closet-outfit-canvas"
          class="relative w-full h-[340px] sm:h-[380px] rounded-2xl bg-appbg border border-borderline overflow-hidden select-none"
          style="background-image: radial-gradient(rgb(var(--color-borderline) / 0.65) 1px, transparent 1px); background-size: 20px 20px;"
          onclick="if (event.target === this) window.ClosetWardrobe.selectCanvasLayer(null)"
        >
          ${
            draft.layers.length === 0
              ? `<div class="absolute inset-0 flex flex-col items-center justify-center text-center px-6 pointer-events-none">
                  <p class="text-xs font-semibold text-secondarytext">Tap any garment below or click AI Suggest</p>
                  <p class="text-[11px] text-mutedtext mt-1">Pieces land here ready to drag and layer.</p>
                </div>`
              : layersHtml
          }
        </div>

        ${
          selectedLayer && selectedItem
            ? `
              <div class="bg-pillbg/80 border border-borderline rounded-xl px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                <span class="text-[11px] font-semibold text-primarytext truncate max-w-[160px]">${esc(selectedItem.name)}</span>
                <div class="flex items-center gap-1 flex-wrap">
                  <button type="button" onclick="window.ClosetWardrobe.nudgeCanvasLayer('outfit', 'scale', -0.12)" class="tactile-btn px-2 py-1 rounded-lg bg-cardbg border border-borderline text-[11px] font-semibold text-primarytext">−</button>
                  <button type="button" onclick="window.ClosetWardrobe.nudgeCanvasLayer('outfit', 'scale', 0.12)" class="tactile-btn px-2 py-1 rounded-lg bg-cardbg border border-borderline text-[11px] font-semibold text-primarytext">+</button>
                  <button type="button" onclick="window.ClosetWardrobe.nudgeCanvasLayer('outfit', 'rotation', -8)" class="tactile-btn px-2 py-1 rounded-lg bg-cardbg border border-borderline text-[11px] font-semibold text-primarytext">↺</button>
                  <button type="button" onclick="window.ClosetWardrobe.nudgeCanvasLayer('outfit', 'rotation', 8)" class="tactile-btn px-2 py-1 rounded-lg bg-cardbg border border-borderline text-[11px] font-semibold text-primarytext">↻</button>
                  <button type="button" onclick="window.ClosetWardrobe.bringLayerToFront('outfit', '${esc(selectedLayer.itemId)}')" class="tactile-btn px-2 py-1 rounded-lg bg-cardbg border border-borderline text-[11px] font-medium text-secondarytext hover:text-primarytext">Front</button>
                  <button type="button" onclick="window.ClosetWardrobe.toggleCanvasItem('${esc(selectedLayer.itemId)}')" class="tactile-btn px-2 py-1 rounded-lg bg-cardbg border border-borderline text-[11px] font-semibold text-coral">Remove</button>
                </div>
              </div>
            `
            : ''
        }

        <!-- Closet Piece Drawer -->
        <div class="space-y-1.5">
          <p class="text-[10.5px] font-semibold uppercase tracking-wider text-secondarytext">Closet Tray</p>
          <div class="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            ${trayHtml}
          </div>
        </div>

        <!-- Save Outfit Controls -->
        <div class="grid grid-cols-1 sm:grid-cols-[1fr_auto_auto] gap-2 pt-2 border-t border-borderline/60">
          <input
            type="text"
            value="${esc(draft.title || '')}"
            oninput="window.ClosetWardrobe.updateDraftMeta('title', this.value)"
            placeholder="Name this outfit…"
            class="bg-appbg border border-borderline focus:border-coral focus:outline-none rounded-xl px-3 py-2 text-xs text-primarytext placeholder-mutedtext"
          />
          <div class="flex items-center gap-1.5">
            <select onchange="window.ClosetWardrobe.updateDraftMeta('occasion', this.value)" class="bg-appbg border border-borderline rounded-xl px-2.5 py-2 text-xs text-primarytext">
              ${CLOSET_OCCASIONS.map((o) => `<option value="${esc(o)}" ${draft.occasion === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}
            </select>
            <select onchange="window.ClosetWardrobe.updateDraftMeta('season', this.value)" class="bg-appbg border border-borderline rounded-xl px-2.5 py-2 text-xs text-primarytext">
              ${CLOSET_SEASONS.map((s) => `<option value="${esc(s)}" ${draft.season === s ? 'selected' : ''}>${esc(s)}</option>`).join('')}
            </select>
          </div>
          <div class="flex items-center gap-1.5">
            <button type="button" onclick="window.ClosetWardrobe.saveCanvasAsOutfit()" class="tactile-btn flex-1 sm:flex-none px-3.5 py-2 rounded-xl bg-coral text-onaccent text-xs font-semibold">
              ${draft.editingOutfitId ? 'Update Outfit' : 'Save Outfit'}
            </button>
            <button type="button" onclick="window.ClosetWardrobe.sendCurrentCanvasToTryOn()" class="tactile-btn px-3 py-2 rounded-xl bg-pillbg border border-borderline hover:border-coral text-xs font-semibold text-primarytext">
              Try On
            </button>
          </div>
        </div>
      </div>

      <!-- Saved Outfits Lookbook -->
      <div class="space-y-2.5">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold uppercase tracking-wider text-secondarytext">Saved Outfits</p>
          <span class="text-[11px] text-mutedtext tabular-nums">${closet.outfits.length} saved</span>
        </div>
        ${lookbookHtml}
      </div>
    </div>
  `;
}

// ============================================================================
// TAB 3: VIRTUAL TRY-ON STUDIO + GOOGLE DRIVE LOOKBOOK + AI FIT CHECK
// ============================================================================
function renderTryOnTabHtml(closet) {
  const itemById = new Map(closet.items.map((i) => [i.id, i]));
  const tryOn = closet.tryOnDraft;
  const portrait = closet.tryOnPortrait;
  const portraitSrc = getPortraitDisplaySrc(portrait);
  const selectedLayer = tryOn.layers.find((l) => l.itemId === runtimeUi.selectedTryOnLayerId) || null;
  const selectedItem = selectedLayer ? itemById.get(selectedLayer.itemId) : null;
  const activeLayerIds = new Set(tryOn.layers.map((l) => l.itemId));
  const driveConnected = Boolean(getDriveBridge()?.isDriveConnected?.());

  const outfitSelectButtons = closet.outfits
    .map((o) => {
      const active = tryOn.activeOutfitId === o.id;
      return `
        <button
          type="button"
          onclick="window.ClosetWardrobe.sendOutfitToTryOn('${esc(o.id)}')"
          class="tactile-btn px-3 py-1.5 rounded-xl text-[11px] whitespace-nowrap border transition ${
            active
              ? 'bg-coral text-onaccent border-coral font-semibold'
              : 'bg-pillbg border-borderline text-secondarytext hover:text-primarytext font-medium'
          }"
        >${esc(o.title)}</button>
      `;
    })
    .join('');

  const tryOnLayersHtml = [...tryOn.layers]
    .sort((a, b) => (a.z || 0) - (b.z || 0))
    .map((layer) => {
      const item = itemById.get(layer.itemId);
      if (!item) return '';
      const src = getItemDisplaySrc(item);
      const isSelected = runtimeUi.selectedTryOnLayerId === layer.itemId;
      const sizePx = Math.round(140 * (layer.scale || 0.9));
      return `
        <div
          data-tryon-layer="${esc(layer.itemId)}"
          style="left:${layer.x}%; top:${layer.y}%; width:${sizePx}px; height:${sizePx}px; z-index:${layer.z || 1}; opacity:${layer.opacity ?? 0.94}; transform: translate(-50%, -50%) rotate(${layer.rotation || 0}deg);"
          class="absolute touch-none cursor-grab active:cursor-grabbing rounded-xl p-0.5 ${
            isSelected ? 'ring-2 ring-coral shadow-lg' : 'hover:ring-1 hover:ring-borderline'
          }"
        >
          <div class="relative w-full h-full flex items-center justify-center pointer-events-none">
            ${renderClosetPhotoImgHtml({
              src,
              driveFileId: item.driveFileId,
              alt: item.name,
              className: 'w-full h-full object-contain drop-shadow-lg',
              fallbackLabel: item.name,
            })}
          </div>
        </div>
      `;
    })
    .join('');

  const pieceToggleStrip = closet.items
    .map((item) => {
      const active = activeLayerIds.has(item.id);
      const src = getItemDisplaySrc(item);
      return `
        <button
          type="button"
          onclick="window.ClosetWardrobe.toggleTryOnItem('${esc(item.id)}')"
          class="tactile-btn flex-shrink-0 w-[64px] rounded-xl p-1 border text-left transition ${
            active ? 'bg-pillbg border-coral' : 'bg-appbg border-borderline hover:border-coral/60'
          }"
        >
          <div class="relative aspect-square w-full rounded-lg bg-cardbg overflow-hidden flex items-center justify-center p-1">
            ${renderClosetPhotoImgHtml({
              src,
              driveFileId: item.driveFileId,
              alt: item.name,
              className: 'w-full h-full object-contain',
              fallbackLabel: '',
            })}
            ${active ? `<span class="absolute top-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-coral text-onaccent flex items-center justify-center text-[8px] font-bold">✓</span>` : ''}
          </div>
          <p class="text-[9.5px] font-medium text-primarytext truncate mt-1">${esc(item.name)}</p>
        </button>
      `;
    })
    .join('');

  const looksHtml =
    closet.tryOnLooks.length === 0
      ? `<p class="text-xs text-mutedtext text-center py-4">Saved try-on looks will appear here and stay backed up in Google Drive.</p>`
      : `
        <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
          ${closet.tryOnLooks
            .map((look) => {
              const src = getLookDisplaySrc(look);
              return `
                <div class="bg-cardbg border border-borderline rounded-2xl overflow-hidden flex flex-col">
                  <div class="relative aspect-[3/4] w-full bg-pillbg/70 overflow-hidden">
                    ${renderClosetPhotoImgHtml({
                      src,
                      driveFileId: look.driveFileId,
                      alt: look.title,
                      className: 'w-full h-full object-cover',
                      fallbackLabel: 'Saved Look',
                    })}
                    ${
                      look.driveFileId
                        ? `<span class="absolute top-2 right-2 w-6 h-6 rounded-full bg-sheetbg/85 border border-borderline flex items-center justify-center text-secondarytext" title="Saved in Google Drive">
                            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 15a4.5 4.5 0 004.5 4.5H18a3.75 3.75 0 001.332-7.257 3 3 0 00-3.758-3.848 5.25 5.25 0 00-10.233 2.33A4.502 4.502 0 002.25 15z"/></svg>
                          </span>`
                        : ''
                    }
                  </div>
                  <div class="px-2.5 py-2 flex items-center justify-between gap-1.5">
                    <div class="min-w-0">
                      <p class="text-[11.5px] font-semibold text-primarytext truncate">${esc(look.title)}</p>
                      <p class="text-[10px] text-mutedtext">${esc(formatShortDate(look.createdAt))}</p>
                    </div>
                    <div class="flex items-center gap-1 flex-shrink-0">
                      ${
                        look.driveWebViewLink
                          ? `<a href="${esc(look.driveWebViewLink)}" target="_blank" rel="noopener noreferrer" class="tactile-btn p-1 rounded-lg text-secondarytext hover:text-coral" title="Open in Google Drive">
                              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25"/></svg>
                            </a>`
                          : ''
                      }
                      <button type="button" onclick="window.ClosetWardrobe.deleteTryOnLook('${esc(look.id)}')" class="tactile-btn p-1 rounded-lg text-secondarytext hover:text-coral" title="Delete look">
                        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
                      </button>
                    </div>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      `;

  return `
    <div class="space-y-4">
      <div class="bg-cardbg border border-borderline rounded-2xl p-3.5 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p class="font-display text-sm font-bold text-primarytext">Virtual Try-On Studio</p>
            <p class="text-[11px] text-secondarytext">Layer closet pieces over your portrait · portraits &amp; looks stay in Google Drive</p>
          </div>
          <div class="flex items-center gap-1.5">
            <label class="tactile-btn px-2.5 py-1.5 rounded-xl bg-pillbg border border-borderline hover:border-coral text-[11px] font-semibold text-primarytext cursor-pointer">
              ${runtimeUi.tryOnUploadingPortrait ? 'Uploading…' : portrait ? 'Change Photo' : 'Upload Photo'}
              <input type="file" accept="image/*" class="hidden" onchange="window.ClosetWardrobe.handleTryOnPortraitFile(this.files?.[0])" />
            </label>
            ${
              driveConnected
                ? `<button type="button" onclick="window.ClosetWardrobe.openDrivePickerForPortrait()" class="tactile-btn px-2.5 py-1.5 rounded-xl bg-pillbg border border-borderline hover:border-coral text-[11px] font-semibold text-secondarytext hover:text-primarytext">From Drive</button>`
                : ''
            }
            ${
              portrait
                ? `<button type="button" onclick="window.ClosetWardrobe.removeTryOnPortrait()" class="tactile-btn p-1.5 rounded-xl bg-pillbg border border-borderline text-secondarytext hover:text-coral" title="Remove personal photo">
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
                  </button>`
                : ''
            }
          </div>
        </div>

        ${
          closet.outfits.length > 0
            ? `<div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                <span class="text-[10.5px] font-semibold uppercase tracking-wider text-mutedtext mr-1">Outfit</span>
                ${outfitSelectButtons}
              </div>`
            : ''
        }

        <!-- Try-On Interactive Stage -->
        <div
          id="closet-tryon-stage"
          class="relative mx-auto w-full max-w-[360px] aspect-[3/4] rounded-2xl bg-appbg border border-borderline overflow-hidden select-none"
          onclick="if (event.target === this) window.ClosetWardrobe.selectTryOnLayer(null)"
        >
          ${
            portrait
              ? `<div class="absolute inset-0 pointer-events-none">
                  ${renderClosetPhotoImgHtml({
                    src: portraitSrc,
                    driveFileId: portrait.driveFileId,
                    alt: 'Your Try-On Portrait',
                    className: 'w-full h-full object-cover',
                    fallbackLabel: 'Your Portrait',
                  })}
                </div>`
              : `<div class="absolute inset-0 flex flex-col items-center justify-center px-6 text-center pointer-events-none">
                  <svg class="w-24 h-44 text-borderline opacity-75" viewBox="0 0 120 220" fill="none" stroke="currentColor" stroke-width="2.2">
                    <circle cx="60" cy="30" r="18"/>
                    <path d="M32 62 C38 52, 82 52, 88 62 L96 122 L82 124 L78 88 L76 132 L84 206 L64 206 L60 150 L56 206 L36 206 L44 132 L42 88 L38 124 L24 122 Z" stroke-linejoin="round"/>
                  </svg>
                  <p class="text-[11px] text-secondarytext mt-2">Upload a mirror or full-body photo to preview fits directly on yourself</p>
                </div>`
          }

          ${tryOnLayersHtml}
        </div>

        ${
          selectedLayer && selectedItem
            ? `
              <div class="bg-pillbg/80 border border-borderline rounded-xl px-3 py-2 space-y-2">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <span class="text-[11px] font-semibold text-primarytext truncate max-w-[160px]">${esc(selectedItem.name)}</span>
                  <div class="flex items-center gap-1 flex-wrap">
                    <button type="button" onclick="window.ClosetWardrobe.nudgeCanvasLayer('tryon', 'scale', -0.1)" class="tactile-btn px-2 py-1 rounded-lg bg-cardbg border border-borderline text-[11px] font-semibold text-primarytext">−</button>
                    <button type="button" onclick="window.ClosetWardrobe.nudgeCanvasLayer('tryon', 'scale', 0.1)" class="tactile-btn px-2 py-1 rounded-lg bg-cardbg border border-borderline text-[11px] font-semibold text-primarytext">+</button>
                    <button type="button" onclick="window.ClosetWardrobe.nudgeCanvasLayer('tryon', 'rotation', -6)" class="tactile-btn px-2 py-1 rounded-lg bg-cardbg border border-borderline text-[11px] font-semibold text-primarytext">↺</button>
                    <button type="button" onclick="window.ClosetWardrobe.nudgeCanvasLayer('tryon', 'rotation', 6)" class="tactile-btn px-2 py-1 rounded-lg bg-cardbg border border-borderline text-[11px] font-semibold text-primarytext">↻</button>
                    <button type="button" onclick="window.ClosetWardrobe.bringLayerToFront('tryon', '${esc(selectedLayer.itemId)}')" class="tactile-btn px-2 py-1 rounded-lg bg-cardbg border border-borderline text-[11px] font-medium text-secondarytext">Front</button>
                    <button type="button" onclick="window.ClosetWardrobe.toggleTryOnItem('${esc(selectedLayer.itemId)}')" class="tactile-btn px-2 py-1 rounded-lg bg-cardbg border border-borderline text-[11px] font-semibold text-coral">Remove</button>
                  </div>
                </div>
                <div class="flex items-center gap-2.5">
                  <span class="text-[10.5px] text-secondarytext">Blend</span>
                  <input
                    type="range"
                    min="40"
                    max="100"
                    value="${Math.round((selectedLayer.opacity ?? 0.94) * 100)}"
                    oninput="window.ClosetWardrobe.setTryOnLayerOpacity('${esc(selectedLayer.itemId)}', this.value)"
                    class="flex-1 accent-coral h-1.5"
                  />
                  <span class="text-[10.5px] text-mutedtext tabular-nums w-8 text-right">${Math.round((selectedLayer.opacity ?? 0.94) * 100)}%</span>
                </div>
              </div>
            `
            : ''
        }

        <!-- Piece toggles for Try-On -->
        <div class="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          ${pieceToggleStrip}
        </div>

        <!-- Stage Actions -->
        <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-borderline/60">
          <button type="button" onclick="window.ClosetWardrobe.autoFitTryOnStack()" class="tactile-btn px-3 py-2 rounded-xl bg-pillbg border border-borderline hover:border-coral text-xs font-semibold text-primarytext">
            Auto-Fit Stack
          </button>
          <div class="flex items-center gap-2">
            <button
              type="button"
              onclick="window.ClosetWardrobe.runAiTryOnCheck()"
              ${runtimeUi.tryOnFeedbackLoading ? 'disabled' : ''}
              class="tactile-btn px-3 py-2 rounded-xl bg-pillbg border border-borderline hover:border-coral text-xs font-semibold text-primarytext disabled:opacity-60"
            >
              ${runtimeUi.tryOnFeedbackLoading ? 'Checking…' : 'AI Fit Check'}
            </button>
            <button
              type="button"
              onclick="window.ClosetWardrobe.saveTryOnLookToDrive()"
              ${runtimeUi.tryOnSavingLook ? 'disabled' : ''}
              class="tactile-btn px-3.5 py-2 rounded-xl bg-coral text-onaccent text-xs font-semibold disabled:opacity-60"
            >
              ${runtimeUi.tryOnSavingLook ? 'Saving…' : driveConnected ? 'Save Look to Drive' : 'Save Look'}
            </button>
          </div>
        </div>

        ${runtimeUi.tryOnFeedbackError ? `<p class="text-[11px] text-coral">${esc(runtimeUi.tryOnFeedbackError)}</p>` : ''}
        ${
          runtimeUi.tryOnFeedback
            ? `
              <div class="bg-pillbg/80 border border-borderline rounded-xl p-3 space-y-1.5">
                <div class="flex items-center justify-between gap-2">
                  <p class="text-xs font-bold text-primarytext">AI Fit &amp; Style Check</p>
                  <span class="text-[11px] font-semibold" style="color: rgb(var(--color-secondary-1));">${esc(runtimeUi.tryOnFeedback.ratingLabel)}</span>
                </div>
                <p class="text-[11.5px] text-primarytext leading-relaxed">${esc(runtimeUi.tryOnFeedback.overallImpression)}</p>
                <p class="text-[11px] text-secondarytext"><strong class="text-primarytext font-semibold">Color:</strong> ${esc(runtimeUi.tryOnFeedback.colorHarmony)}</p>
                <p class="text-[11px] text-secondarytext"><strong class="text-primarytext font-semibold">Silhouette:</strong> ${esc(runtimeUi.tryOnFeedback.silhouetteNotes)}</p>
                <p class="text-[11px] text-secondarytext"><strong class="text-primarytext font-semibold">Try swapping:</strong> ${esc(runtimeUi.tryOnFeedback.swapSuggestion)}</p>
              </div>
            `
            : ''
        }
      </div>

      <!-- Saved Try-On Lookbook -->
      <div class="space-y-2.5">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold uppercase tracking-wider text-secondarytext">Try-On Lookbook</p>
          <span class="text-[11px] text-mutedtext tabular-nums">${closet.tryOnLooks.length} looks</span>
        </div>
        ${looksHtml}
      </div>
    </div>
  `;
}

// ============================================================================
// POINTER-CAPTURE DRAG ENGINE FOR OUTFIT CANVAS & TRY-ON STAGE
// ============================================================================
function wireCanvasDragInteractions(mode) {
  const containerId = mode === 'outfit' ? 'closet-outfit-canvas' : 'closet-tryon-stage';
  const attrName = mode === 'outfit' ? 'data-canvas-layer' : 'data-tryon-layer';
  const stage = document.getElementById(containerId);
  if (!stage) return;

  stage.querySelectorAll(`[${attrName}]`).forEach((el) => {
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const itemId = el.getAttribute(attrName);
      if (!itemId) return;

      const closet = getCloset();
      const layers = mode === 'outfit' ? closet.canvasDraft.layers : closet.tryOnDraft.layers;
      const layer = layers.find((l) => l.itemId === itemId);
      if (!layer) return;

      const maxZ = layers.reduce((m, l) => Math.max(m, l.z || 1), 1);
      layer.z = maxZ + 1;
      el.style.zIndex = String(layer.z);

      const prevSelected = mode === 'outfit' ? runtimeUi.selectedCanvasLayerId : runtimeUi.selectedTryOnLayerId;
      if (mode === 'outfit') runtimeUi.selectedCanvasLayerId = itemId;
      else runtimeUi.selectedTryOnLayerId = itemId;

      const rect = stage.getBoundingClientRect();
      const startX = e.clientX;
      const startY = e.clientY;
      const origX = layer.x;
      const origY = layer.y;
      let moved = false;

      el.setPointerCapture(e.pointerId);

      const onMove = (mv) => {
        const dxPct = ((mv.clientX - startX) / Math.max(1, rect.width)) * 100;
        const dyPct = ((mv.clientY - startY) / Math.max(1, rect.height)) * 100;
        if (Math.abs(dxPct) > 0.6 || Math.abs(dyPct) > 0.6) moved = true;
        layer.x = clamp(Number((origX + dxPct).toFixed(1)), 8, 92);
        layer.y = clamp(Number((origY + dyPct).toFixed(1)), 8, 92);
        el.style.left = `${layer.x}%`;
        el.style.top = `${layer.y}%`;
      };

      const onUp = () => {
        el.removeEventListener('pointermove', onMove);
        el.removeEventListener('pointerup', onUp);
        el.removeEventListener('pointercancel', onUp);
        persistAppState();
        if (moved || prevSelected !== itemId) {
          renderClosetWorkspace();
        }
      };

      el.addEventListener('pointermove', onMove);
      el.addEventListener('pointerup', onUp);
      el.addEventListener('pointercancel', onUp);
    });
  });
}

// ============================================================================
// ADD / EDIT GARMENT MODAL (#inventory-add-modal)
// ============================================================================
function resetAddModalState(item = null) {
  runtimeUi.editingItemId = item ? item.id : null;
  runtimeUi.modalName = item ? item.name : '';
  runtimeUi.modalCategory = item ? item.category : 'Tops';
  runtimeUi.modalColorName = item ? item.colorName : '';
  runtimeUi.modalColorHex = item ? item.colorHex : '#8E8E93';
  runtimeUi.modalAccentColorKey = item ? item.accentColorKey : pickRandomHarmonyKey();
  runtimeUi.modalSeasons = item ? [...(item.seasons || [])] : ['Spring', 'Fall'];
  runtimeUi.modalOccasions = item ? [...(item.occasions || [])] : ['Everyday'];
  runtimeUi.modalMaterial = item ? item.material || '' : '';
  runtimeUi.modalFitNotes = item ? item.fitNotes || '' : '';
  runtimeUi.modalStylingNote = item ? item.stylingNote || '' : '';
  runtimeUi.modalRawDataUrl = item && pendingLocalUploads.has(item.id) ? pendingLocalUploads.get(item.id).dataUrl : '';
  runtimeUi.modalProcessedDataUrl = '';
  runtimeUi.modalCutoutEnabled = false;
  runtimeUi.modalCutoutTolerance = 28;
  runtimeUi.modalDriveFileId = item ? item.driveFileId || null : null;
  runtimeUi.modalDriveFileName = item ? item.driveFileName || null : null;
  runtimeUi.modalDriveWebViewLink = item ? item.driveWebViewLink || null : null;
  runtimeUi.modalLocalAssetUrl = item ? item.localAssetUrl || null : null;
  runtimeUi.modalAnalyzing = false;
  runtimeUi.modalSaving = false;
  runtimeUi.modalError = '';
  runtimeUi.modalDrivePickerOpen = false;
  runtimeUi.modalDrivePickerTarget = 'garment';
  runtimeUi.modalDrivePickerFiles = [];
}

function openAddGarmentModal(editItemId = null, options = {}) {
  const closet = getCloset();
  const existing = editItemId ? closet.items.find((i) => i.id === editItemId) : null;
  resetAddModalState(existing || null);

  const s = getAppState();
  if (s) s.inventoryAddModalOpen = true;
  if (typeof window.syncInventoryFabVisibility === 'function') {
    window.syncInventoryFabVisibility();
  } else {
    document.getElementById('inventory-add-modal')?.classList.remove('hidden');
  }

  if (options.openDrivePicker) {
    runtimeUi.modalDrivePickerOpen = true;
    runtimeUi.modalDrivePickerTarget = options.target || 'garment';
    renderAddGarmentModal();
    void loadDrivePickerPhotos();
    return;
  }

  renderAddGarmentModal();
}

function openDrivePickerForPortrait() {
  resetAddModalState(null);
  runtimeUi.modalDrivePickerOpen = true;
  runtimeUi.modalDrivePickerTarget = 'portrait';
  const s = getAppState();
  if (s) s.inventoryAddModalOpen = true;
  if (typeof window.syncInventoryFabVisibility === 'function') {
    window.syncInventoryFabVisibility();
  } else {
    document.getElementById('inventory-add-modal')?.classList.remove('hidden');
  }
  renderAddGarmentModal();
  void loadDrivePickerPhotos();
}

function closeAddGarmentModal() {
  const s = getAppState();
  if (s) s.inventoryAddModalOpen = false;
  runtimeUi.modalDrivePickerOpen = false;
  if (typeof window.syncInventoryFabVisibility === 'function') {
    window.syncInventoryFabVisibility();
  } else {
    document.getElementById('inventory-add-modal')?.classList.add('hidden');
  }
}

function getModalPreviewSrc() {
  if (runtimeUi.modalCutoutEnabled && runtimeUi.modalProcessedDataUrl) return runtimeUi.modalProcessedDataUrl;
  if (runtimeUi.modalRawDataUrl) return runtimeUi.modalRawDataUrl;
  if (runtimeUi.modalDriveFileId && hydratedDriveUrls.has(runtimeUi.modalDriveFileId)) {
    return hydratedDriveUrls.get(runtimeUi.modalDriveFileId);
  }
  if (runtimeUi.modalLocalAssetUrl) return runtimeUi.modalLocalAssetUrl;
  return '';
}

function renderAddGarmentModal() {
  const container = document.getElementById('closet-add-modal-body');
  if (!container) return;

  const headingEl = document.getElementById('closet-add-modal-heading');
  if (headingEl) {
    headingEl.textContent =
      runtimeUi.modalDrivePickerOpen && runtimeUi.modalDrivePickerTarget === 'portrait'
        ? 'Choose Portrait from Google Drive'
        : runtimeUi.editingItemId
          ? 'Edit Wardrobe Piece'
          : 'Add to AI Closet';
  }

  if (runtimeUi.modalDrivePickerOpen) {
    renderDrivePickerBody(container);
    return;
  }

  const previewSrc = getModalPreviewSrc();
  const driveConnected = Boolean(getDriveBridge()?.isDriveConnected?.());
  const swatchesHtml =
    typeof window.renderPaletteSwatchesHtml === 'function'
      ? window.renderPaletteSwatchesHtml(
          runtimeUi.modalAccentColorKey,
          'window.ClosetWardrobe.selectModalAccentColor',
          'ring-offset-cardbg',
          'w-6 h-6'
        )
      : '';

  container.innerHTML = `
    <form onsubmit="window.ClosetWardrobe.handleSaveGarment(event)" class="space-y-4">
      <!-- Photo Studio Upload & Cutout Area -->
      <div class="bg-cardbg border border-borderline rounded-2xl p-3 space-y-3">
        <div class="flex flex-col sm:flex-row gap-3">
          <div
            class="relative w-full sm:w-36 aspect-[4/5] rounded-xl bg-pillbg/80 border border-borderline overflow-hidden flex items-center justify-center p-2 flex-shrink-0"
            style="${runtimeUi.modalCutoutEnabled ? 'background-image: linear-gradient(45deg, rgb(var(--color-borderline) / 0.35) 25%, transparent 25%), linear-gradient(-45deg, rgb(var(--color-borderline) / 0.35) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgb(var(--color-borderline) / 0.35) 75%), linear-gradient(-45deg, transparent 75%, rgb(var(--color-borderline) / 0.35) 75%); background-size: 14px 14px; background-position: 0 0, 0 7px, 7px -7px, -7px 0;' : ''}"
          >
            ${renderClosetPhotoImgHtml({
              src: previewSrc,
              driveFileId: !runtimeUi.modalRawDataUrl ? runtimeUi.modalDriveFileId : null,
              alt: runtimeUi.modalName || 'Garment preview',
              className: 'w-full h-full object-contain',
              fallbackLabel: 'Upload photo',
            })}
          </div>

          <div class="flex-1 flex flex-col justify-between gap-2.5 min-w-0">
            <div class="space-y-2">
              <div class="flex flex-wrap gap-1.5">
                <label class="tactile-btn px-3 py-1.5 rounded-xl bg-coral text-onaccent text-xs font-semibold cursor-pointer">
                  Upload Photo
                  <input type="file" accept="image/*" class="hidden" onchange="window.ClosetWardrobe.handleModalPhotoFile(this.files?.[0])" />
                </label>
                <button
                  type="button"
                  onclick="window.ClosetWardrobe.openDrivePickerInModal()"
                  class="tactile-btn px-3 py-1.5 rounded-xl bg-pillbg border border-borderline hover:border-coral text-xs font-semibold text-primarytext"
                >
                  Pick from Drive
                </button>
              </div>
              <p class="text-[11px] text-secondarytext leading-snug">
                ${
                  driveConnected
                    ? 'Photo will upload straight into your Google Drive folder (AI Closet Photos).'
                    : 'Sign in with Google Drive anytime to keep your photos stored in Drive.'
                }
              </p>
            </div>

            <div class="space-y-2 pt-2 border-t border-borderline/60">
              <div class="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onclick="window.ClosetWardrobe.toggleModalCutout()"
                  ${previewSrc ? '' : 'disabled'}
                  class="tactile-btn px-2.5 py-1.5 rounded-xl border text-[11px] font-semibold transition disabled:opacity-40 ${
                    runtimeUi.modalCutoutEnabled
                      ? 'bg-coral text-onaccent border-coral'
                      : 'bg-pillbg border-borderline text-primarytext hover:border-coral'
                  }"
                >
                  ${runtimeUi.modalCutoutEnabled ? 'Cutout Active ✓' : 'Remove Background'}
                </button>
                <button
                  type="button"
                  onclick="window.ClosetWardrobe.runAiAutoTag()"
                  ${!previewSrc || runtimeUi.modalAnalyzing ? 'disabled' : ''}
                  class="tactile-btn px-2.5 py-1.5 rounded-xl bg-pillbg border border-borderline hover:border-coral text-[11px] font-semibold text-primarytext disabled:opacity-40"
                >
                  ${runtimeUi.modalAnalyzing ? 'Analyzing…' : '✦ AI Auto-Tag'}
                </button>
              </div>

              ${
                runtimeUi.modalCutoutEnabled
                  ? `<div class="flex items-center gap-2">
                      <span class="text-[10.5px] text-secondarytext whitespace-nowrap">Edge clean</span>
                      <input
                        type="range"
                        min="8"
                        max="62"
                        value="${runtimeUi.modalCutoutTolerance}"
                        onchange="window.ClosetWardrobe.updateCutoutTolerance(this.value)"
                        class="flex-1 accent-coral h-1.5"
                      />
                      <span class="text-[10.5px] text-mutedtext tabular-nums w-6 text-right">${runtimeUi.modalCutoutTolerance}</span>
                    </div>`
                  : ''
              }
            </div>
          </div>
        </div>
        ${runtimeUi.modalError ? `<p class="text-[11px] text-coral">${esc(runtimeUi.modalError)}</p>` : ''}
      </div>

      <!-- Core Details -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div class="space-y-1">
          <label class="text-[11px] font-medium text-secondarytext">Piece Name</label>
          <input
            type="text"
            required
            value="${esc(runtimeUi.modalName)}"
            oninput="window.ClosetWardrobe.setModalField('modalName', this.value)"
            placeholder="e.g. Waxed Canvas Chore Jacket"
            class="w-full bg-cardbg border border-borderline focus:border-coral focus:outline-none rounded-xl px-3 py-2 text-xs text-primarytext placeholder-mutedtext"
          />
        </div>
        <div class="space-y-1">
          <label class="text-[11px] font-medium text-secondarytext">Category</label>
          <select
            onchange="window.ClosetWardrobe.setModalField('modalCategory', this.value)"
            class="w-full bg-cardbg border border-borderline focus:border-coral focus:outline-none rounded-xl px-3 py-2 text-xs text-primarytext"
          >
            ${CLOSET_CATEGORIES.map((c) => `<option value="${esc(c)}" ${runtimeUi.modalCategory === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
          </select>
        </div>
      </div>

      <div class="grid grid-cols-2 gap-3">
        <div class="space-y-1">
          <label class="text-[11px] font-medium text-secondarytext">Garment Color</label>
          <div class="flex items-center gap-2">
            <input
              type="color"
              value="${esc(runtimeUi.modalColorHex || '#8E8E93')}"
              oninput="window.ClosetWardrobe.setModalField('modalColorHex', this.value)"
              class="w-8 h-8 rounded-lg bg-cardbg border border-borderline cursor-pointer p-0.5 flex-shrink-0"
            />
            <input
              type="text"
              value="${esc(runtimeUi.modalColorName)}"
              oninput="window.ClosetWardrobe.setModalField('modalColorName', this.value)"
              placeholder="Olive Charcoal"
              class="w-full bg-cardbg border border-borderline focus:border-coral focus:outline-none rounded-xl px-3 py-2 text-xs text-primarytext placeholder-mutedtext"
            />
          </div>
        </div>
        <div class="space-y-1">
          <label class="text-[11px] font-medium text-secondarytext">Material / Fabric</label>
          <input
            type="text"
            value="${esc(runtimeUi.modalMaterial)}"
            oninput="window.ClosetWardrobe.setModalField('modalMaterial', this.value)"
            placeholder="Cotton, wool, leather…"
            class="w-full bg-cardbg border border-borderline focus:border-coral focus:outline-none rounded-xl px-3 py-2 text-xs text-primarytext placeholder-mutedtext"
          />
        </div>
      </div>

      <!-- Seasons -->
      <div class="space-y-1.5">
        <label class="text-[11px] font-medium text-secondarytext">Seasons</label>
        <div class="flex flex-wrap gap-1.5">
          ${CLOSET_SEASONS.map((s) => {
            const active = runtimeUi.modalSeasons.includes(s);
            return `
              <button
                type="button"
                onclick="window.ClosetWardrobe.toggleModalMulti('modalSeasons', '${esc(s)}')"
                class="tactile-btn px-3 py-1 rounded-xl text-[11px] border transition ${
                  active ? 'bg-coral text-onaccent border-coral font-semibold' : 'bg-cardbg border-borderline text-secondarytext hover:text-primarytext'
                }"
              >${esc(s)}</button>
            `;
          }).join('')}
        </div>
      </div>

      <!-- Occasions -->
      <div class="space-y-1.5">
        <label class="text-[11px] font-medium text-secondarytext">Occasions</label>
        <div class="flex flex-wrap gap-1.5">
          ${CLOSET_OCCASIONS.map((o) => {
            const active = runtimeUi.modalOccasions.includes(o);
            return `
              <button
                type="button"
                onclick="window.ClosetWardrobe.toggleModalMulti('modalOccasions', '${esc(o)}')"
                class="tactile-btn px-3 py-1 rounded-xl text-[11px] border transition ${
                  active ? 'bg-coral text-onaccent border-coral font-semibold' : 'bg-cardbg border-borderline text-secondarytext hover:text-primarytext'
                }"
              >${esc(o)}</button>
            `;
          }).join('')}
        </div>
      </div>

      <!-- Styling & Fit Notes -->
      <div class="space-y-1">
        <label class="text-[11px] font-medium text-secondarytext">Fit &amp; Styling Notes</label>
        <input
          type="text"
          value="${esc(runtimeUi.modalStylingNote || runtimeUi.modalFitNotes)}"
          oninput="window.ClosetWardrobe.setModalField('modalStylingNote', this.value)"
          placeholder="Relaxed cut, pairs well with charcoal trousers…"
          class="w-full bg-cardbg border border-borderline focus:border-coral focus:outline-none rounded-xl px-3 py-2 text-xs text-primarytext placeholder-mutedtext"
        />
      </div>

      ${
        swatchesHtml
          ? `<div class="bg-cardbg border border-borderline rounded-2xl p-3 space-y-2">
              <div class="flex items-center justify-between">
                <label class="text-[11px] font-medium text-secondarytext">Card Accent Color</label>
                <span class="text-[10px] text-mutedtext">Auto-picked from theme harmony</span>
              </div>
              ${swatchesHtml}
            </div>`
          : ''
      }

      <button
        type="submit"
        ${runtimeUi.modalSaving ? 'disabled' : ''}
        class="tactile-btn w-full py-3 rounded-2xl bg-coral text-onaccent font-semibold text-sm disabled:opacity-60"
      >
        ${
          runtimeUi.modalSaving
            ? 'Saving to Drive & Closet…'
            : runtimeUi.editingItemId
              ? 'Save Changes'
              : driveConnected
                ? 'Save Piece to Drive & Closet'
                : 'Add to Closet'
        }
      </button>
    </form>
  `;

  hydrateVisibleDriveImages();
}

function renderDrivePickerBody(container) {
  const driveConnected = Boolean(getDriveBridge()?.isDriveConnected?.());
  if (!driveConnected) {
    container.innerHTML = `
      <div class="bg-cardbg border border-borderline rounded-2xl p-5 text-center space-y-3">
        <p class="text-sm font-semibold text-primarytext">Connect Google Drive to Browse Photos</p>
        <p class="text-xs text-secondarytext">Sign in with Google to import clothing or portrait images directly from your Drive.</p>
        <div class="flex items-center justify-center gap-2">
          <button type="button" onclick="window.ClosetWardrobe.closeDrivePickerInModal()" class="tactile-btn px-3.5 py-2 rounded-xl bg-pillbg border border-borderline text-xs font-semibold text-secondarytext">Back</button>
          <button type="button" onclick="window.ClosetWardrobe.connectDrive()" class="tactile-btn px-3.5 py-2 rounded-xl bg-coral text-onaccent text-xs font-semibold">Sign in with Google</button>
        </div>
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <div class="space-y-3">
      <div class="flex items-center gap-2">
        <input
          type="text"
          value="${esc(runtimeUi.modalDrivePickerQuery)}"
          oninput="window.ClosetWardrobe.searchDrivePicker(this.value)"
          placeholder="Search Drive photos by filename…"
          class="flex-1 bg-cardbg border border-borderline focus:border-coral focus:outline-none rounded-xl px-3 py-2 text-xs text-primarytext placeholder-mutedtext"
        />
        <button
          type="button"
          onclick="window.ClosetWardrobe.toggleDrivePickerFolderScope()"
          class="tactile-btn px-2.5 py-2 rounded-xl border text-[11px] font-semibold whitespace-nowrap ${
            runtimeUi.modalDrivePickerOnlyCloset
              ? 'bg-coral text-onaccent border-coral'
              : 'bg-cardbg border-borderline text-secondarytext'
          }"
        >
          AI Closet Only
        </button>
        <button
          type="button"
          onclick="window.ClosetWardrobe.closeDrivePickerInModal()"
          class="tactile-btn px-2.5 py-2 rounded-xl bg-pillbg border border-borderline text-xs font-semibold text-secondarytext"
        >Back</button>
      </div>

      ${
        runtimeUi.modalDrivePickerLoading
          ? `<p class="text-xs text-secondarytext text-center py-8">Loading photos from Google Drive…</p>`
          : runtimeUi.modalDrivePickerFiles.length === 0
            ? `<p class="text-xs text-mutedtext text-center py-8">No image files found in Google Drive for this search.</p>`
            : `<div class="grid grid-cols-3 gap-2.5 max-h-[360px] overflow-y-auto no-scrollbar">
                ${runtimeUi.modalDrivePickerFiles
                  .map(
                    (f) => `
                      <button
                        type="button"
                        onclick="window.ClosetWardrobe.selectDrivePhotoFile('${esc(f.id)}')"
                        class="tactile-btn bg-cardbg border border-borderline hover:border-coral rounded-xl overflow-hidden text-left flex flex-col"
                      >
                        <div class="relative aspect-square w-full bg-pillbg/70 overflow-hidden">
                          ${renderClosetPhotoImgHtml({
                            src: hydratedDriveUrls.get(f.id) || '',
                            driveFileId: f.id,
                            alt: f.name,
                            className: 'w-full h-full object-cover',
                            fallbackLabel: 'Drive',
                          })}
                        </div>
                        <p class="text-[10px] font-medium text-primarytext truncate px-2 py-1.5">${esc(f.name)}</p>
                      </button>
                    `
                  )
                  .join('')}
              </div>`
      }
    </div>
  `;

  hydrateVisibleDriveImages();
}

let drivePickerSearchTimer = null;
function searchDrivePicker(val) {
  runtimeUi.modalDrivePickerQuery = String(val || '');
  clearTimeout(drivePickerSearchTimer);
  drivePickerSearchTimer = setTimeout(() => {
    void loadDrivePickerPhotos();
  }, 300);
}

async function loadDrivePickerPhotos() {
  const drive = getDriveBridge();
  if (!drive?.isDriveConnected?.()) return;
  runtimeUi.modalDrivePickerLoading = true;
  renderAddGarmentModal();
  try {
    runtimeUi.modalDrivePickerFiles = await drive.listClosetDrivePhotos(
      runtimeUi.modalDrivePickerQuery,
      runtimeUi.modalDrivePickerOnlyCloset
    );
  } catch (err) {
    console.error('Drive photo picker failed:', err);
    showToast(`Unable to load Drive photos: ${err?.message || 'Error'}`, 'error');
    runtimeUi.modalDrivePickerFiles = [];
  } finally {
    runtimeUi.modalDrivePickerLoading = false;
    renderAddGarmentModal();
  }
}

async function selectDrivePhotoFile(fileId) {
  const file = runtimeUi.modalDrivePickerFiles.find((f) => f.id === fileId);
  if (!file) return;

  if (runtimeUi.modalDrivePickerTarget === 'portrait') {
    const closet = getCloset();
    closet.tryOnPortrait = {
      driveFileId: file.id,
      driveFileName: file.name,
      driveWebViewLink: file.webViewLink || `https://drive.google.com/file/d/${encodeURIComponent(file.id)}/view`,
      updatedAt: new Date().toISOString(),
    };
    pendingLocalUploads.delete('tryon-portrait');
    persistAppState();
    closeAddGarmentModal();
    renderClosetWorkspace();
    showToast('Loaded portrait from Google Drive.', 'ok');
    return;
  }

  runtimeUi.modalDriveFileId = file.id;
  runtimeUi.modalDriveFileName = file.name;
  runtimeUi.modalDriveWebViewLink = file.webViewLink || `https://drive.google.com/file/d/${encodeURIComponent(file.id)}/view`;
  runtimeUi.modalLocalAssetUrl = null;
  runtimeUi.modalRawDataUrl = '';
  runtimeUi.modalProcessedDataUrl = '';
  runtimeUi.modalCutoutEnabled = false;
  if (!runtimeUi.modalName) {
    runtimeUi.modalName = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
  }
  runtimeUi.modalDrivePickerOpen = false;
  renderAddGarmentModal();
}

// ============================================================================
// PIECE DETAIL MODAL (#closet-detail-modal)
// ============================================================================
function openDetailModal(itemId) {
  runtimeUi.detailItemId = itemId;
  const modal = document.getElementById('closet-detail-modal');
  if (!modal) return;
  modal.classList.remove('hidden');
  renderDetailModal();
}

function closeDetailModal() {
  runtimeUi.detailItemId = null;
  document.getElementById('closet-detail-modal')?.classList.add('hidden');
}

function renderDetailModal() {
  const body = document.getElementById('closet-detail-modal-body');
  if (!body || !runtimeUi.detailItemId) return;

  const closet = getCloset();
  const item = closet.items.find((i) => i.id === runtimeUi.detailItemId);
  if (!item) {
    closeDetailModal();
    return;
  }

  const src = getItemDisplaySrc(item);
  const linkedOutfits = closet.outfits.filter((o) => o.layers.some((l) => l.itemId === item.id));

  body.innerHTML = `
    <div class="space-y-4">
      <div class="relative aspect-[4/4] max-h-[260px] w-full rounded-2xl bg-pillbg/80 border border-borderline overflow-hidden flex items-center justify-center p-4">
        ${renderClosetPhotoImgHtml({
          src,
          driveFileId: item.driveFileId,
          alt: item.name,
          className: 'w-full h-full object-contain',
          fallbackLabel: item.category,
        })}
        <span class="absolute top-3 left-3 w-3 h-3 rounded-full ring-2 ring-sheetbg" style="background-color:${esc(item.colorHex || '#8E8E93')};"></span>
      </div>

      <div class="space-y-1">
        <div class="flex items-start justify-between gap-2">
          <div>
            <h4 class="font-display text-lg font-bold text-primarytext leading-tight">${esc(item.name)}</h4>
            <p class="text-xs text-secondarytext mt-0.5">
              ${esc(item.category)} · ${esc(item.colorName)} · <span class="tabular-nums">${item.wearCount || 0} wears</span>
            </p>
          </div>
          <button
            type="button"
            onclick="window.ClosetWardrobe.incrementWear('${esc(item.id)}')"
            class="tactile-btn px-3 py-1.5 rounded-xl bg-coral text-onaccent text-xs font-semibold flex-shrink-0"
          >
            +1 Worn
          </button>
        </div>

        <p class="text-[11.5px] text-secondarytext pt-1">
          ${(item.seasons || []).join(' · ')}${item.occasions?.length ? `  |  ${item.occasions.join(' · ')}` : ''}
        </p>
        ${item.material ? `<p class="text-xs text-secondarytext"><span class="text-primarytext font-medium">Material:</span> ${esc(item.material)}</p>` : ''}
        ${item.fitNotes ? `<p class="text-xs text-secondarytext"><span class="text-primarytext font-medium">Fit:</span> ${esc(item.fitNotes)}</p>` : ''}
        ${item.stylingNote ? `<p class="text-xs text-secondarytext leading-relaxed">${esc(item.stylingNote)}</p>` : ''}
      </div>

      ${
        item.driveFileId
          ? `<div class="bg-cardbg border border-borderline rounded-xl px-3 py-2 flex items-center justify-between gap-2">
              <div class="min-w-0">
                <p class="text-[11px] font-semibold text-primarytext truncate">Stored in Google Drive</p>
                <p class="text-[10.5px] text-secondarytext truncate">${esc(item.driveFileName || 'AI Closet Photos')}</p>
              </div>
              ${
                item.driveWebViewLink
                  ? `<a href="${esc(item.driveWebViewLink)}" target="_blank" rel="noopener noreferrer" class="tactile-btn px-2.5 py-1 rounded-lg bg-pillbg border border-borderline text-[11px] font-semibold text-primarytext flex-shrink-0">Open in Drive</a>`
                  : ''
              }
            </div>`
          : ''
      }

      ${
        linkedOutfits.length > 0
          ? `<div class="space-y-1.5">
              <p class="text-[10.5px] font-semibold uppercase tracking-wider text-secondarytext">Styled In Outfits</p>
              <div class="space-y-1.5">
                ${linkedOutfits
                  .map(
                    (o) => `
                      <button
                        type="button"
                        onclick="window.ClosetWardrobe.closeDetailModal(); window.ClosetWardrobe.loadOutfitToCanvas('${esc(o.id)}');"
                        class="tactile-btn w-full bg-cardbg border border-borderline hover:border-coral rounded-xl px-3 py-2 flex items-center justify-between text-left"
                      >
                        <span class="text-xs font-semibold text-primarytext truncate">${esc(o.title)}</span>
                        <span class="text-[11px] text-secondarytext">${esc(o.occasion)} · ${esc(o.season)}</span>
                      </button>
                    `
                  )
                  .join('')}
              </div>
            </div>`
          : ''
      }

      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-borderline/60">
        <button
          type="button"
          onclick="window.ClosetWardrobe.closeDetailModal(); window.ClosetWardrobe.addItemToOutfitCanvas('${esc(item.id)}', true);"
          class="tactile-btn py-2 px-2.5 rounded-xl bg-pillbg border border-borderline hover:border-coral text-xs font-semibold text-primarytext"
        >Style Canvas</button>
        <button
          type="button"
          onclick="window.ClosetWardrobe.closeDetailModal(); window.ClosetWardrobe.openItemInTryOn('${esc(item.id)}');"
          class="tactile-btn py-2 px-2.5 rounded-xl bg-pillbg border border-borderline hover:border-coral text-xs font-semibold text-primarytext"
        >Try On</button>
        <button
          type="button"
          onclick="window.ClosetWardrobe.closeDetailModal(); window.ClosetWardrobe.openAddGarmentModal('${esc(item.id)}');"
          class="tactile-btn py-2 px-2.5 rounded-xl bg-pillbg border border-borderline hover:border-coral text-xs font-semibold text-primarytext"
        >Edit</button>
        <button
          type="button"
          onclick="window.ClosetWardrobe.deleteGarment('${esc(item.id)}')"
          class="tactile-btn py-2 px-2.5 rounded-xl bg-pillbg border border-borderline hover:border-red-500/60 text-xs font-semibold text-red-400"
        >Remove</button>
      </div>
    </div>
  `;

  hydrateVisibleDriveImages();
}

// ============================================================================
// ACTIONS: PHOTO UPLOAD, CUTOUT, AI AUTO-TAG, SAVE GARMENT, DELETE GARMENT
// ============================================================================
async function handleModalPhotoFile(file) {
  if (!file) return;
  runtimeUi.modalError = '';
  try {
    const raw = await readFileAsDataUrl(file);
    const normalized = await normalizeUploadedImage(raw, 960, 'image/jpeg', 0.88);
    runtimeUi.modalRawDataUrl = normalized;
    runtimeUi.modalProcessedDataUrl = '';
    runtimeUi.modalCutoutEnabled = false;
    runtimeUi.modalDriveFileId = null;
    runtimeUi.modalDriveFileName = null;
    runtimeUi.modalDriveWebViewLink = null;
    runtimeUi.modalLocalAssetUrl = null;
    if (!runtimeUi.modalName) {
      runtimeUi.modalName = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
    }
    renderAddGarmentModal();
  } catch (err) {
    runtimeUi.modalError = err?.message || 'Unable to load selected photo.';
    renderAddGarmentModal();
  }
}

async function ensureModalRawDataUrl() {
  if (runtimeUi.modalRawDataUrl) return runtimeUi.modalRawDataUrl;
  const drive = getDriveBridge();
  if (runtimeUi.modalDriveFileId && drive?.isDriveConnected?.()) {
    const fetched = await drive.fetchDriveImageDataUrl(runtimeUi.modalDriveFileId);
    if (fetched) {
      runtimeUi.modalRawDataUrl = fetched;
      return fetched;
    }
  }
  if (runtimeUi.modalLocalAssetUrl) {
    const normalized = await normalizeUploadedImage(runtimeUi.modalLocalAssetUrl, 960, 'image/jpeg', 0.9);
    runtimeUi.modalRawDataUrl = normalized;
    return normalized;
  }
  return '';
}

async function toggleModalCutout() {
  runtimeUi.modalError = '';
  if (runtimeUi.modalCutoutEnabled) {
    runtimeUi.modalCutoutEnabled = false;
    renderAddGarmentModal();
    return;
  }
  try {
    const source = await ensureModalRawDataUrl();
    if (!source) return;
    runtimeUi.modalProcessedDataUrl = await removeStudioBackground(source, runtimeUi.modalCutoutTolerance);
    runtimeUi.modalCutoutEnabled = true;
    playAppSfx('tick');
    renderAddGarmentModal();
  } catch (err) {
    runtimeUi.modalError = err?.message || 'Unable to process studio cutout.';
    renderAddGarmentModal();
  }
}

async function updateCutoutTolerance(val) {
  runtimeUi.modalCutoutTolerance = clamp(Number(val) || 28, 8, 62);
  if (!runtimeUi.modalCutoutEnabled) return;
  try {
    const source = await ensureModalRawDataUrl();
    if (!source) return;
    runtimeUi.modalProcessedDataUrl = await removeStudioBackground(source, runtimeUi.modalCutoutTolerance);
    renderAddGarmentModal();
  } catch (err) {
    runtimeUi.modalError = err?.message || 'Cutout adjustment failed.';
    renderAddGarmentModal();
  }
}

async function runAiAutoTag() {
  if (runtimeUi.modalAnalyzing) return;
  runtimeUi.modalError = '';
  runtimeUi.modalAnalyzing = true;
  renderAddGarmentModal();

  try {
    const dataUrl = runtimeUi.modalCutoutEnabled && runtimeUi.modalProcessedDataUrl
      ? runtimeUi.modalProcessedDataUrl
      : await ensureModalRawDataUrl();

    if (!dataUrl) {
      throw new Error('Attach a garment photo first.');
    }

    const res = await fetch('/api/closet/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        imageBase64: dataUrl,
        hintName: runtimeUi.modalName,
      }),
    });
    const json = await res.json();
    if (!res.ok || !json?.analysis) {
      throw new Error(json?.error || `AI analysis failed (${res.status})`);
    }

    const a = json.analysis;
    if (a.name) runtimeUi.modalName = a.name;
    if (CLOSET_CATEGORIES.includes(a.category)) runtimeUi.modalCategory = a.category;
    if (a.colorName) runtimeUi.modalColorName = a.colorName;
    if (typeof a.colorHex === 'string' && /^#[0-9a-fA-F]{6}$/.test(a.colorHex)) {
      runtimeUi.modalColorHex = a.colorHex;
    }
    if (Array.isArray(a.seasons)) {
      const validS = a.seasons.filter((s) => CLOSET_SEASONS.includes(s));
      if (validS.length > 0) runtimeUi.modalSeasons = validS;
    }
    if (Array.isArray(a.occasions)) {
      const validO = a.occasions.filter((o) => CLOSET_OCCASIONS.includes(o));
      if (validO.length > 0) runtimeUi.modalOccasions = validO;
    }
    if (a.material) runtimeUi.modalMaterial = a.material;
    if (a.fitNotes) runtimeUi.modalFitNotes = a.fitNotes;
    if (a.stylingNote) runtimeUi.modalStylingNote = a.stylingNote;

    playAppSfx('create');
    showToast('AI Auto-Tag filled garment metadata.', 'ok');
  } catch (err) {
    console.error('AI Auto-Tag error:', err);
    runtimeUi.modalError = err?.message || 'AI Auto-Tag failed.';
  } finally {
    runtimeUi.modalAnalyzing = false;
    renderAddGarmentModal();
  }
}

async function handleSaveGarment(e) {
  e.preventDefault();
  if (runtimeUi.modalSaving) return;
  const name = runtimeUi.modalName.trim();
  if (!name) return;

  runtimeUi.modalSaving = true;
  runtimeUi.modalError = '';
  renderAddGarmentModal();

  try {
    const closet = getCloset();
    const drive = getDriveBridge();
    const isEdit = Boolean(runtimeUi.editingItemId);
    const itemId = isEdit ? runtimeUi.editingItemId : `closet-${Date.now()}`;

    let driveFileId = runtimeUi.modalDriveFileId;
    let driveFileName = runtimeUi.modalDriveFileName;
    let driveWebViewLink = runtimeUi.modalDriveWebViewLink;
    let localAssetUrl = runtimeUi.modalLocalAssetUrl;

    const finalDataUrl =
      runtimeUi.modalCutoutEnabled && runtimeUi.modalProcessedDataUrl
        ? runtimeUi.modalProcessedDataUrl
        : runtimeUi.modalRawDataUrl;

    // Upload newly added or cutout-modified photo straight to Google Drive when connected
    if (finalDataUrl) {
      const ext = finalDataUrl.startsWith('data:image/png') ? 'png' : 'jpg';
      const filename = `${slugify(name)}-${Date.now().toString().slice(-4)}.${ext}`;
      if (drive?.isDriveConnected?.()) {
        const saved = await drive.uploadClosetPhotoToDrive({
          dataUrl: finalDataUrl,
          filename,
          existingFileId: isEdit && driveFileId ? driveFileId : null,
        });
        driveFileId = saved.id;
        driveFileName = saved.name;
        driveWebViewLink = saved.webViewLink;
        localAssetUrl = null;
        if (saved.objectUrl) hydratedDriveUrls.set(saved.id, saved.objectUrl);
        pendingLocalUploads.delete(itemId);
      } else {
        // Keep in session memory and mark as pending sync to Google Drive
        pendingLocalUploads.set(itemId, { dataUrl: finalDataUrl, filename });
        localAssetUrl = null;
      }
    }

    const record = {
      id: itemId,
      name,
      category: CLOSET_CATEGORIES.includes(runtimeUi.modalCategory) ? runtimeUi.modalCategory : 'Tops',
      colorName: runtimeUi.modalColorName.trim() || 'Neutral',
      colorHex: runtimeUi.modalColorHex || '#8E8E93',
      accentColorKey: runtimeUi.modalAccentColorKey || pickRandomHarmonyKey(),
      seasons: runtimeUi.modalSeasons.length > 0 ? [...runtimeUi.modalSeasons] : ['Spring', 'Fall'],
      occasions: runtimeUi.modalOccasions.length > 0 ? [...runtimeUi.modalOccasions] : ['Everyday'],
      material: runtimeUi.modalMaterial.trim(),
      fitNotes: runtimeUi.modalFitNotes.trim(),
      stylingNote: runtimeUi.modalStylingNote.trim(),
      localAssetUrl,
      driveFileId,
      driveFileName,
      driveWebViewLink,
      wearCount: isEdit ? closet.items.find((i) => i.id === itemId)?.wearCount || 0 : 0,
      createdAt: isEdit ? closet.items.find((i) => i.id === itemId)?.createdAt || new Date().toISOString() : new Date().toISOString(),
    };

    if (isEdit) {
      const idx = closet.items.findIndex((i) => i.id === itemId);
      if (idx >= 0) closet.items[idx] = record;
    } else {
      closet.items.unshift(record);
    }

    persistAppState();
    playAppSfx('create');
    closeAddGarmentModal();
    renderClosetWorkspace();

    if (finalDataUrl && driveFileId) {
      showToast(`Saved "${name}" photo in Google Drive (AI Closet Photos).`, 'ok');
    } else if (finalDataUrl && !driveFileId) {
      showToast(`Added "${name}" locally. Sign in with Google Drive to sync the photo.`, 'warn');
    }
  } catch (err) {
    console.error('Save garment failed:', err);
    runtimeUi.modalError = err?.message || 'Could not save garment.';
    runtimeUi.modalSaving = false;
    renderAddGarmentModal();
  }
}

function deleteGarment(itemId) {
  const closet = getCloset();
  const item = closet.items.find((i) => i.id === itemId);
  if (!item) return;

  const finalizeRemove = ({ deletedFromDrive }) => {
    closet.items = closet.items.filter((i) => i.id !== itemId);
    closet.canvasDraft.layers = closet.canvasDraft.layers.filter((l) => l.itemId !== itemId);
    closet.tryOnDraft.layers = closet.tryOnDraft.layers.filter((l) => l.itemId !== itemId);
    closet.outfits.forEach((o) => {
      o.layers = o.layers.filter((l) => l.itemId !== itemId);
    });
    pendingLocalUploads.delete(itemId);
    if (runtimeUi.detailItemId === itemId) closeDetailModal();
    persistAppState();
    playAppSfx('delete');
    renderClosetWorkspace();
    showToast(
      deletedFromDrive ? `Deleted "${item.name}" and its Google Drive photo.` : `Removed "${item.name}" from closet.`,
      'ok'
    );
  };

  const drive = getDriveBridge();
  if (item.driveFileId && drive?.requestDeleteClosetDrivePhoto) {
    drive.requestDeleteClosetDrivePhoto({
      fileId: item.driveFileId,
      itemName: item.name,
      onDeleted: finalizeRemove,
    });
  } else {
    finalizeRemove({ deletedFromDrive: false });
  }
}

// ============================================================================
// OUTFIT CANVAS & AI STYLIST ACTIONS
// ============================================================================
function getSlotCoordsForCategory(category, countOffset = 0) {
  const jitter = (countOffset % 3) * 6 - 6;
  switch (category) {
    case 'Outerwear':
      return { x: clamp(64 + jitter, 20, 82), y: 28, scale: 1.0, rotation: 3, z: 3 };
    case 'Tops':
      return { x: clamp(34 + jitter, 18, 78), y: 26, scale: 0.96, rotation: -3, z: 2 };
    case 'Full Body':
      return { x: 50, y: 46, scale: 1.15, rotation: 0, z: 2 };
    case 'Bottoms':
      return { x: clamp(48 + jitter, 22, 78), y: 66, scale: 1.04, rotation: 0, z: 1 };
    case 'Shoes':
      return { x: clamp(74 + jitter, 22, 82), y: 80, scale: 0.72, rotation: -5, z: 4 };
    case 'Accessories':
    default:
      return { x: clamp(22 + jitter, 16, 80), y: 72, scale: 0.76, rotation: 4, z: 5 };
  }
}

function getTryOnSlotCoordsForCategory(category) {
  switch (category) {
    case 'Outerwear':
      return { x: 50, y: 36, scale: 1.06, rotation: 0, opacity: 0.94, z: 3 };
    case 'Tops':
      return { x: 50, y: 36, scale: 0.92, rotation: 0, opacity: 0.94, z: 2 };
    case 'Full Body':
      return { x: 50, y: 50, scale: 1.18, rotation: 0, opacity: 0.94, z: 2 };
    case 'Bottoms':
      return { x: 50, y: 69, scale: 1.02, rotation: 0, opacity: 0.94, z: 1 };
    case 'Shoes':
      return { x: 50, y: 90, scale: 0.66, rotation: 0, opacity: 0.96, z: 4 };
    case 'Accessories':
    default:
      return { x: 76, y: 58, scale: 0.64, rotation: 4, opacity: 0.95, z: 5 };
  }
}

function toggleCanvasItem(itemId) {
  const closet = getCloset();
  const layers = closet.canvasDraft.layers;
  const idx = layers.findIndex((l) => l.itemId === itemId);
  if (idx >= 0) {
    layers.splice(idx, 1);
    if (runtimeUi.selectedCanvasLayerId === itemId) runtimeUi.selectedCanvasLayerId = null;
    playAppSfx('uncheck');
  } else {
    const item = closet.items.find((i) => i.id === itemId);
    if (!item) return;
    const slot = getSlotCoordsForCategory(item.category, layers.length);
    layers.push({ itemId, ...slot, z: layers.length + 1 });
    runtimeUi.selectedCanvasLayerId = itemId;
    playAppSfx('select');
  }
  persistAppState();
  renderClosetWorkspace();
}

function addItemToOutfitCanvas(itemId, switchTab = false) {
  const closet = getCloset();
  if (!closet.canvasDraft.layers.some((l) => l.itemId === itemId)) {
    const item = closet.items.find((i) => i.id === itemId);
    if (item) {
      const slot = getSlotCoordsForCategory(item.category, closet.canvasDraft.layers.length);
      closet.canvasDraft.layers.push({ itemId, ...slot, z: closet.canvasDraft.layers.length + 1 });
    }
  }
  runtimeUi.selectedCanvasLayerId = itemId;
  if (switchTab) closet.activeTab = 'outfits';
  playAppSfx('tick');
  persistAppState();
  renderClosetWorkspace();
}

function autoLayoutOutfitCanvas() {
  const closet = getCloset();
  const itemById = new Map(closet.items.map((i) => [i.id, i]));
  closet.canvasDraft.layers.forEach((layer, idx) => {
    const item = itemById.get(layer.itemId);
    if (!item) return;
    const slot = getSlotCoordsForCategory(item.category, idx);
    layer.x = slot.x;
    layer.y = slot.y;
    layer.scale = slot.scale;
    layer.rotation = slot.rotation;
    layer.z = slot.z;
  });
  playAppSfx('tick');
  persistAppState();
  renderClosetWorkspace();
}

function clearOutfitCanvas() {
  const closet = getCloset();
  closet.canvasDraft.layers = [];
  closet.canvasDraft.editingOutfitId = null;
  runtimeUi.selectedCanvasLayerId = null;
  playAppSfx('uncheck');
  persistAppState();
  renderClosetWorkspace();
}

function nudgeCanvasLayer(mode, prop, delta) {
  const closet = getCloset();
  const layers = mode === 'outfit' ? closet.canvasDraft.layers : closet.tryOnDraft.layers;
  const activeId = mode === 'outfit' ? runtimeUi.selectedCanvasLayerId : runtimeUi.selectedTryOnLayerId;
  const layer = layers.find((l) => l.itemId === activeId);
  if (!layer) return;
  if (prop === 'scale') {
    layer.scale = clamp(Number(((layer.scale || 1) + delta).toFixed(2)), 0.35, 1.8);
  } else if (prop === 'rotation') {
    layer.rotation = clamp((layer.rotation || 0) + delta, -45, 45);
  }
  playAppSfx('tick');
  persistAppState();
  renderClosetWorkspace();
}

function bringLayerToFront(mode, itemId) {
  const closet = getCloset();
  const layers = mode === 'outfit' ? closet.canvasDraft.layers : closet.tryOnDraft.layers;
  const layer = layers.find((l) => l.itemId === itemId);
  if (!layer) return;
  const maxZ = layers.reduce((m, l) => Math.max(m, l.z || 1), 1);
  layer.z = maxZ + 1;
  playAppSfx('tick');
  persistAppState();
  renderClosetWorkspace();
}

function saveCanvasAsOutfit() {
  const closet = getCloset();
  const draft = closet.canvasDraft;
  if (draft.layers.length === 0) {
    showToast('Add at least one piece to the canvas before saving an outfit.', 'warn');
    return;
  }
  const title = (draft.title || '').trim() || `Outfit ${closet.outfits.length + 1}`;
  if (draft.editingOutfitId) {
    const existing = closet.outfits.find((o) => o.id === draft.editingOutfitId);
    if (existing) {
      existing.title = title;
      existing.occasion = draft.occasion || 'Everyday';
      existing.season = draft.season || 'Fall';
      existing.layers = draft.layers.map((l) => ({ ...l }));
      if (runtimeUi.stylistResult?.stylingRationale) {
        existing.note = runtimeUi.stylistResult.stylingRationale;
      }
      draft.editingOutfitId = null;
      persistAppState();
      playAppSfx('create');
      renderClosetWorkspace();
      showToast(`Updated "${title}".`, 'ok');
      return;
    }
  }

  closet.outfits.unshift({
    id: `outfit-${Date.now()}`,
    title,
    occasion: draft.occasion || 'Everyday',
    season: draft.season || 'Fall',
    wearCount: 0,
    note: runtimeUi.stylistResult?.stylingRationale || '',
    createdAt: new Date().toISOString(),
    layers: draft.layers.map((l) => ({ ...l })),
  });
  draft.editingOutfitId = null;
  persistAppState();
  playAppSfx('create');
  renderClosetWorkspace();
  showToast(`Saved "${title}" to your lookbook.`, 'ok');
}

function loadOutfitToCanvas(outfitId) {
  const closet = getCloset();
  const outfit = closet.outfits.find((o) => o.id === outfitId);
  if (!outfit) return;
  closet.canvasDraft = {
    editingOutfitId: outfit.id,
    title: outfit.title,
    occasion: outfit.occasion || 'Everyday',
    season: outfit.season || 'Fall',
    layers: outfit.layers.map((l) => ({ ...l })),
  };
  closet.activeTab = 'outfits';
  runtimeUi.selectedCanvasLayerId = null;
  playAppSfx('tick');
  persistAppState();
  renderClosetWorkspace();
}

function deleteOutfit(outfitId) {
  const closet = getCloset();
  closet.outfits = closet.outfits.filter((o) => o.id !== outfitId);
  if (closet.canvasDraft.editingOutfitId === outfitId) {
    closet.canvasDraft.editingOutfitId = null;
  }
  playAppSfx('delete');
  persistAppState();
  renderClosetWorkspace();
}

function logOutfitWear(outfitId) {
  const closet = getCloset();
  const outfit = closet.outfits.find((o) => o.id === outfitId);
  if (!outfit) return;
  outfit.wearCount = (outfit.wearCount || 0) + 1;
  outfit.layers.forEach((l) => {
    const it = closet.items.find((i) => i.id === l.itemId);
    if (it) it.wearCount = (it.wearCount || 0) + 1;
  });
  playAppSfx('select');
  persistAppState();
  renderClosetWorkspace();
  showToast(`Logged wear for "${outfit.title}" and its pieces.`, 'ok');
}

async function runAiStylist() {
  if (runtimeUi.stylistLoading) return;
  const closet = getCloset();
  if (closet.items.length < 2) {
    runtimeUi.stylistError = 'Add at least 2 garments to your closet first.';
    renderClosetWorkspace();
    return;
  }

  runtimeUi.stylistLoading = true;
  runtimeUi.stylistError = '';
  renderClosetWorkspace();

  try {
    const res = await fetch('/api/closet/suggest-outfit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: closet.items.map((it) => ({
          id: it.id,
          name: it.name,
          category: it.category,
          colorName: it.colorName,
          seasons: it.seasons,
          occasions: it.occasions,
          material: it.material,
        })),
        prompt: runtimeUi.stylistPrompt,
        occasion: runtimeUi.stylistOccasion,
        season: runtimeUi.stylistSeason,
      }),
    });
    const json = await res.json();
    if (!res.ok || !json?.suggestion) {
      throw new Error(json?.error || `Stylist request failed (${res.status})`);
    }

    const sug = json.suggestion;
    runtimeUi.stylistResult = sug;
    const itemById = new Map(closet.items.map((i) => [i.id, i]));
    closet.canvasDraft = {
      editingOutfitId: null,
      title: sug.title || 'AI Styled Outfit',
      occasion: CLOSET_OCCASIONS.includes(sug.occasion) ? sug.occasion : runtimeUi.stylistOccasion,
      season: CLOSET_SEASONS.includes(sug.season) ? sug.season : runtimeUi.stylistSeason,
      layers: sug.itemIds
        .map((id, idx) => {
          const item = itemById.get(id);
          if (!item) return null;
          return { itemId: id, ...getSlotCoordsForCategory(item.category, idx) };
        })
        .filter(Boolean),
    };
    runtimeUi.selectedCanvasLayerId = null;
    persistAppState();
    playAppSfx('create');
    showToast(`AI Stylist assembled "${closet.canvasDraft.title}".`, 'ok');
  } catch (err) {
    console.error('AI Stylist error:', err);
    runtimeUi.stylistError = err?.message || 'Unable to generate outfit suggestion.';
  } finally {
    runtimeUi.stylistLoading = false;
    renderClosetWorkspace();
  }
}

// ============================================================================
// VIRTUAL TRY-ON ACTIONS (PORTRAIT UPLOAD TO DRIVE + COMPOSITOR + AI CHECK)
// ============================================================================
function sendOutfitToTryOn(outfitId) {
  const closet = getCloset();
  const outfit = closet.outfits.find((o) => o.id === outfitId);
  if (!outfit) return;
  const itemById = new Map(closet.items.map((i) => [i.id, i]));
  closet.tryOnDraft = {
    activeOutfitId: outfit.id,
    layers: outfit.layers
      .map((l) => {
        const it = itemById.get(l.itemId);
        if (!it) return null;
        return { itemId: it.id, ...getTryOnSlotCoordsForCategory(it.category) };
      })
      .filter(Boolean),
  };
  closet.activeTab = 'tryon';
  runtimeUi.selectedTryOnLayerId = null;
  runtimeUi.tryOnFeedback = null;
  playAppSfx('tick');
  persistAppState();
  renderClosetWorkspace();
}

function sendCurrentCanvasToTryOn() {
  const closet = getCloset();
  const itemById = new Map(closet.items.map((i) => [i.id, i]));
  closet.tryOnDraft = {
    activeOutfitId: null,
    layers: closet.canvasDraft.layers
      .map((l) => {
        const it = itemById.get(l.itemId);
        if (!it) return null;
        return { itemId: it.id, ...getTryOnSlotCoordsForCategory(it.category) };
      })
      .filter(Boolean),
  };
  closet.activeTab = 'tryon';
  runtimeUi.selectedTryOnLayerId = null;
  runtimeUi.tryOnFeedback = null;
  playAppSfx('tick');
  persistAppState();
  renderClosetWorkspace();
}

function openItemInTryOn(itemId) {
  const closet = getCloset();
  const item = closet.items.find((i) => i.id === itemId);
  if (!item) return;
  if (!closet.tryOnDraft.layers.some((l) => l.itemId === itemId)) {
    closet.tryOnDraft.layers.push({ itemId, ...getTryOnSlotCoordsForCategory(item.category) });
  }
  closet.activeTab = 'tryon';
  runtimeUi.selectedTryOnLayerId = itemId;
  playAppSfx('tick');
  persistAppState();
  renderClosetWorkspace();
}

function toggleTryOnItem(itemId) {
  const closet = getCloset();
  const layers = closet.tryOnDraft.layers;
  const idx = layers.findIndex((l) => l.itemId === itemId);
  if (idx >= 0) {
    layers.splice(idx, 1);
    if (runtimeUi.selectedTryOnLayerId === itemId) runtimeUi.selectedTryOnLayerId = null;
    playAppSfx('uncheck');
  } else {
    const item = closet.items.find((i) => i.id === itemId);
    if (!item) return;
    layers.push({ itemId, ...getTryOnSlotCoordsForCategory(item.category) });
    runtimeUi.selectedTryOnLayerId = itemId;
    playAppSfx('select');
  }
  closet.tryOnDraft.activeOutfitId = null;
  persistAppState();
  renderClosetWorkspace();
}

function autoFitTryOnStack() {
  const closet = getCloset();
  const itemById = new Map(closet.items.map((i) => [i.id, i]));
  closet.tryOnDraft.layers.forEach((layer) => {
    const it = itemById.get(layer.itemId);
    if (!it) return;
    const slot = getTryOnSlotCoordsForCategory(it.category);
    layer.x = slot.x;
    layer.y = slot.y;
    layer.scale = slot.scale;
    layer.rotation = slot.rotation;
    layer.z = slot.z;
  });
  playAppSfx('tick');
  persistAppState();
  renderClosetWorkspace();
}

function setTryOnLayerOpacity(itemId, pct) {
  const closet = getCloset();
  const layer = closet.tryOnDraft.layers.find((l) => l.itemId === itemId);
  if (!layer) return;
  layer.opacity = clamp(Number(pct) / 100, 0.35, 1);
  const el = document.querySelector(`[data-tryon-layer="${CSS.escape(itemId)}"]`);
  if (el) el.style.opacity = String(layer.opacity);
  persistAppState();
}

async function handleTryOnPortraitFile(file) {
  if (!file) return;
  runtimeUi.tryOnUploadingPortrait = true;
  renderClosetWorkspace();

  try {
    const raw = await readFileAsDataUrl(file);
    const normalized = await normalizeUploadedImage(raw, 1080, 'image/jpeg', 0.88);
    const closet = getCloset();
    const drive = getDriveBridge();
    const filename = `tryon-portrait-${Date.now().toString().slice(-4)}.jpg`;

    if (drive?.isDriveConnected?.()) {
      const saved = await drive.uploadClosetPhotoToDrive({
        dataUrl: normalized,
        filename,
        existingFileId: closet.tryOnPortrait?.driveFileId || null,
      });
      closet.tryOnPortrait = {
        driveFileId: saved.id,
        driveFileName: saved.name,
        driveWebViewLink: saved.webViewLink,
        updatedAt: new Date().toISOString(),
      };
      if (saved.objectUrl) hydratedDriveUrls.set(saved.id, saved.objectUrl);
      pendingLocalUploads.delete('tryon-portrait');
      showToast('Portrait saved to Google Drive (AI Closet Photos).', 'ok');
    } else {
      closet.tryOnPortrait = {
        driveFileId: null,
        driveFileName: filename,
        driveWebViewLink: null,
        updatedAt: new Date().toISOString(),
      };
      pendingLocalUploads.set('tryon-portrait', { dataUrl: normalized, filename });
      showToast('Portrait loaded. Sign in with Google Drive to store it permanently.', 'warn');
    }
    persistAppState();
  } catch (err) {
    console.error('Portrait upload error:', err);
    showToast(`Portrait upload failed: ${err?.message || 'Error'}`, 'error');
  } finally {
    runtimeUi.tryOnUploadingPortrait = false;
    renderClosetWorkspace();
  }
}

function removeTryOnPortrait() {
  const closet = getCloset();
  const portrait = closet.tryOnPortrait;
  if (!portrait) return;

  const finalize = ({ deletedFromDrive }) => {
    closet.tryOnPortrait = null;
    pendingLocalUploads.delete('tryon-portrait');
    persistAppState();
    playAppSfx('delete');
    renderClosetWorkspace();
    showToast(deletedFromDrive ? 'Deleted portrait from Google Drive.' : 'Removed portrait from studio.', 'ok');
  };

  const drive = getDriveBridge();
  if (portrait.driveFileId && drive?.requestDeleteClosetDrivePhoto) {
    drive.requestDeleteClosetDrivePhoto({
      fileId: portrait.driveFileId,
      itemName: 'Try-On Portrait',
      onDeleted: finalize,
    });
  } else {
    finalize({ deletedFromDrive: false });
  }
}

async function compositeTryOnCanvasDataUrl() {
  const closet = getCloset();
  const width = 720;
  const height = 960;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Matte backdrop matching active app theme
  const cs = getComputedStyle(document.documentElement);
  const bgRgb = cs.getPropertyValue('--color-appbg').trim() || '24 24 26';
  ctx.fillStyle = `rgb(${bgRgb})`;
  ctx.fillRect(0, 0, width, height);

  // Draw portrait cover-fit
  if (closet.tryOnPortrait) {
    const portraitDataUrl = await resolvePortraitDataUrl(closet.tryOnPortrait);
    if (portraitDataUrl) {
      const pImg = await loadImageElement(portraitDataUrl);
      const scale = Math.max(width / pImg.naturalWidth, height / pImg.naturalHeight);
      const dw = pImg.naturalWidth * scale;
      const dh = pImg.naturalHeight * scale;
      ctx.drawImage(pImg, (width - dw) / 2, (height - dh) / 2, dw, dh);
    }
  }

  // Draw positioned garment cutouts
  const itemById = new Map(closet.items.map((i) => [i.id, i]));
  const sorted = [...closet.tryOnDraft.layers].sort((a, b) => (a.z || 0) - (b.z || 0));
  for (const layer of sorted) {
    const item = itemById.get(layer.itemId);
    if (!item) continue;
    const itemDataUrl = await resolveItemDataUrlForCanvasOrAi(item);
    if (!itemDataUrl) continue;
    const gImg = await loadImageElement(itemDataUrl);
    const boxSize = 280 * (layer.scale || 0.9);
    const ratio = Math.min(boxSize / gImg.naturalWidth, boxSize / gImg.naturalHeight);
    const dw = gImg.naturalWidth * ratio;
    const dh = gImg.naturalHeight * ratio;
    const cx = (layer.x / 100) * width;
    const cy = (layer.y / 100) * height;

    ctx.save();
    ctx.globalAlpha = clamp(layer.opacity ?? 0.94, 0.35, 1);
    ctx.translate(cx, cy);
    ctx.rotate(((layer.rotation || 0) * Math.PI) / 180);
    ctx.drawImage(gImg, -dw / 2, -dh / 2, dw, dh);
    ctx.restore();
  }

  return canvas.toDataURL('image/png');
}

async function saveTryOnLookToDrive() {
  if (runtimeUi.tryOnSavingLook) return;
  const closet = getCloset();
  if (closet.tryOnDraft.layers.length === 0 && !closet.tryOnPortrait) {
    showToast('Add a portrait or garments to the stage before saving a look.', 'warn');
    return;
  }

  runtimeUi.tryOnSavingLook = true;
  renderClosetWorkspace();

  try {
    const compositeDataUrl = await compositeTryOnCanvasDataUrl();
    const activeOutfit = closet.outfits.find((o) => o.id === closet.tryOnDraft.activeOutfitId);
    const title = activeOutfit ? `${activeOutfit.title} Try-On` : `Try-On Look ${closet.tryOnLooks.length + 1}`;
    const filename = `${slugify(title)}-${Date.now().toString().slice(-4)}.png`;
    const lookId = `look-${Date.now()}`;
    const drive = getDriveBridge();

    let driveFileId = null;
    let driveFileName = filename;
    let driveWebViewLink = null;

    if (drive?.isDriveConnected?.()) {
      const saved = await drive.uploadClosetPhotoToDrive({
        dataUrl: compositeDataUrl,
        filename,
      });
      driveFileId = saved.id;
      driveFileName = saved.name;
      driveWebViewLink = saved.webViewLink;
      if (saved.objectUrl) hydratedDriveUrls.set(saved.id, saved.objectUrl);
      showToast(`Saved "${title}" to Google Drive (AI Closet Photos).`, 'ok');
    } else {
      pendingLocalUploads.set(lookId, { dataUrl: compositeDataUrl, filename });
      showToast(`Saved "${title}" locally. Sign in with Google Drive to sync it.`, 'warn');
    }

    closet.tryOnLooks.unshift({
      id: lookId,
      title,
      createdAt: new Date().toISOString(),
      driveFileId,
      driveFileName,
      driveWebViewLink,
      itemIds: closet.tryOnDraft.layers.map((l) => l.itemId),
    });

    persistAppState();
    playAppSfx('create');
  } catch (err) {
    console.error('Save try-on look failed:', err);
    showToast(`Could not save look: ${err?.message || 'Error'}`, 'error');
  } finally {
    runtimeUi.tryOnSavingLook = false;
    renderClosetWorkspace();
  }
}

function deleteTryOnLook(lookId) {
  const closet = getCloset();
  const look = closet.tryOnLooks.find((l) => l.id === lookId);
  if (!look) return;

  const finalize = ({ deletedFromDrive }) => {
    closet.tryOnLooks = closet.tryOnLooks.filter((l) => l.id !== lookId);
    pendingLocalUploads.delete(lookId);
    persistAppState();
    playAppSfx('delete');
    renderClosetWorkspace();
    showToast(deletedFromDrive ? `Deleted "${look.title}" from Google Drive.` : `Removed "${look.title}".`, 'ok');
  };

  const drive = getDriveBridge();
  if (look.driveFileId && drive?.requestDeleteClosetDrivePhoto) {
    drive.requestDeleteClosetDrivePhoto({
      fileId: look.driveFileId,
      itemName: look.title,
      onDeleted: finalize,
    });
  } else {
    finalize({ deletedFromDrive: false });
  }
}

async function runAiTryOnCheck() {
  if (runtimeUi.tryOnFeedbackLoading) return;
  const closet = getCloset();
  if (closet.tryOnDraft.layers.length === 0) {
    runtimeUi.tryOnFeedbackError = 'Add at least one garment to the try-on stage first.';
    renderClosetWorkspace();
    return;
  }

  runtimeUi.tryOnFeedbackLoading = true;
  runtimeUi.tryOnFeedbackError = '';
  renderClosetWorkspace();

  try {
    const compositeDataUrl = await compositeTryOnCanvasDataUrl();
    const itemById = new Map(closet.items.map((i) => [i.id, i]));
    const activeOutfit = closet.outfits.find((o) => o.id === closet.tryOnDraft.activeOutfitId);
    const items = closet.tryOnDraft.layers
      .map((l) => itemById.get(l.itemId))
      .filter(Boolean)
      .map((i) => ({ name: i.name, category: i.category, colorName: i.colorName }));

    const res = await fetch('/api/closet/tryon-feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        compositeBase64: compositeDataUrl,
        compositeMimeType: 'image/png',
        outfitTitle: activeOutfit?.title || '',
        items,
      }),
    });
    const json = await res.json();
    if (!res.ok || !json?.feedback) {
      throw new Error(json?.error || `Fit check failed (${res.status})`);
    }
    runtimeUi.tryOnFeedback = json.feedback;
    playAppSfx('create');
  } catch (err) {
    console.error('AI Try-On check error:', err);
    runtimeUi.tryOnFeedbackError = err?.message || 'Unable to run AI fit check right now.';
  } finally {
    runtimeUi.tryOnFeedbackLoading = false;
    renderClosetWorkspace();
  }
}

function formatShortDate(iso) {
  try {
    return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  } catch (_) {
    return '';
  }
}

// ============================================================================
// REACT TO GOOGLE DRIVE AUTH STATE CHANGES AUTOMATICALLY
// ============================================================================
window.addEventListener('drive-auth-changed', (e) => {
  const connected = Boolean(e?.detail?.connected);
  if (!connected) {
    hydratedDriveUrls.clear();
  }
  const invView = document.getElementById('profile-inventory-content');
  if (invView && !invView.classList.contains('hidden')) {
    renderClosetWorkspace();
  }
  if (!document.getElementById('inventory-add-modal')?.classList.contains('hidden')) {
    renderAddGarmentModal();
    if (connected && runtimeUi.modalDrivePickerOpen) {
      void loadDrivePickerPhotos();
    }
  }
});

// ============================================================================
// PUBLIC API EXPORT
// ============================================================================
window.ClosetWardrobe = {
  createDefaultClosetState,
  ensureClosetState,
  sanitizeClosetForStorage,
  getClosetItemCount() {
    return getCloset().items.length;
  },
  render: renderClosetWorkspace,
  onThemeUpdated() {
    const invView = document.getElementById('profile-inventory-content');
    if (invView && !invView.classList.contains('hidden')) {
      renderClosetWorkspace();
    }
    if (!document.getElementById('inventory-add-modal')?.classList.contains('hidden')) {
      renderAddGarmentModal();
    }
  },
  connectDrive() {
    const drive = getDriveBridge();
    if (drive?.signInWithGoogleForDrive) {
      void drive.signInWithGoogleForDrive();
    }
  },
  syncPendingUploadsToDrive,

  // Tabs & Filters
  setTab(tab) {
    const closet = getCloset();
    closet.activeTab = ['closet', 'outfits', 'tryon'].includes(tab) ? tab : 'closet';
    playAppSfx('tick');
    persistAppState();
    renderClosetWorkspace();
  },
  setCategoryFilter(cat) {
    const closet = getCloset();
    closet.categoryFilter = cat;
    playAppSfx('tick');
    renderClosetWorkspace();
  },
  setSeasonFilter(season) {
    const closet = getCloset();
    closet.seasonFilter = season;
    playAppSfx('tick');
    renderClosetWorkspace();
  },
  setSearchQuery(q) {
    const closet = getCloset();
    closet.searchQuery = String(q || '');
    renderClosetWorkspace();
  },
  resetFilters() {
    const closet = getCloset();
    closet.categoryFilter = 'All';
    closet.seasonFilter = 'All';
    closet.searchQuery = '';
    renderClosetWorkspace();
  },
  incrementWear(itemId) {
    const closet = getCloset();
    const item = closet.items.find((i) => i.id === itemId);
    if (!item) return;
    item.wearCount = (item.wearCount || 0) + 1;
    playAppSfx('select');
    persistAppState();
    renderClosetWorkspace();
    if (runtimeUi.detailItemId === itemId) renderDetailModal();
  },

  // Add/Edit Modal + Drive Picker
  openAddGarmentModal,
  openDrivePickerForPortrait,
  closeAddGarmentModal,
  setModalField(key, val) {
    runtimeUi[key] = val;
  },
  selectModalAccentColor(key) {
    runtimeUi.modalAccentColorKey = key;
    playAppSfx('tick');
    renderAddGarmentModal();
  },
  toggleModalMulti(key, val) {
    const list = Array.isArray(runtimeUi[key]) ? runtimeUi[key] : [];
    const idx = list.indexOf(val);
    if (idx >= 0) list.splice(idx, 1);
    else list.push(val);
    runtimeUi[key] = list;
    playAppSfx('tick');
    renderAddGarmentModal();
  },
  handleModalPhotoFile,
  toggleModalCutout,
  updateCutoutTolerance,
  runAiAutoTag,
  handleSaveGarment,
  openDrivePickerInModal() {
    runtimeUi.modalDrivePickerOpen = true;
    runtimeUi.modalDrivePickerTarget = 'garment';
    renderAddGarmentModal();
    void loadDrivePickerPhotos();
  },
  closeDrivePickerInModal() {
    if (runtimeUi.modalDrivePickerTarget === 'portrait') {
      closeAddGarmentModal();
      return;
    }
    runtimeUi.modalDrivePickerOpen = false;
    renderAddGarmentModal();
  },
  toggleDrivePickerFolderScope() {
    runtimeUi.modalDrivePickerOnlyCloset = !runtimeUi.modalDrivePickerOnlyCloset;
    void loadDrivePickerPhotos();
  },
  searchDrivePicker,
  selectDrivePhotoFile,

  // Detail Modal
  openDetailModal,
  closeDetailModal,
  deleteGarment,

  // Outfit Canvas & Stylist
  selectCanvasLayer(itemId) {
    runtimeUi.selectedCanvasLayerId = itemId;
    renderClosetWorkspace();
  },
  toggleCanvasItem,
  addItemToOutfitCanvas,
  autoLayoutOutfitCanvas,
  clearOutfitCanvas,
  nudgeCanvasLayer,
  bringLayerToFront,
  updateDraftMeta(key, val) {
    const closet = getCloset();
    closet.canvasDraft[key] = val;
    persistAppState();
  },
  saveCanvasAsOutfit,
  loadOutfitToCanvas,
  deleteOutfit,
  logOutfitWear,
  setStylistField(field, val) {
    if (field === 'prompt') runtimeUi.stylistPrompt = val;
    else if (field === 'occasion') runtimeUi.stylistOccasion = val;
    else if (field === 'season') runtimeUi.stylistSeason = val;
  },
  runAiStylist,

  // Try-On Studio
  selectTryOnLayer(itemId) {
    runtimeUi.selectedTryOnLayerId = itemId;
    renderClosetWorkspace();
  },
  sendOutfitToTryOn,
  sendCurrentCanvasToTryOn,
  openItemInTryOn,
  toggleTryOnItem,
  autoFitTryOnStack,
  setTryOnLayerOpacity,
  handleTryOnPortraitFile,
  removeTryOnPortrait,
  saveTryOnLookToDrive,
  deleteTryOnLook,
  runAiTryOnCheck,
};

// Bootstrap closet state once module loads after inline app script
(function bootstrapClosetWardrobe() {
  const s = getAppState();
  if (s) {
    s.closet = ensureClosetState(s.closet);
    if (typeof window.syncProfileActionCounts === 'function') {
      window.syncProfileActionCounts();
    }
    const invView = document.getElementById('profile-inventory-content');
    if (invView && !invView.classList.contains('hidden')) {
      renderClosetWorkspace();
    }
  }
})();

