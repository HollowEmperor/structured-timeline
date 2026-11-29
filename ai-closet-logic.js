// ============================================================================
// AI CLOSET & GOOGLE DRIVE WARDROBE ENGINE
// Modeled after zebangeth/ai-closet • Matte Theme Harmonized • Drive-First
// ============================================================================

export const CLOSET_CATEGORIES = ['Tops', 'Bottoms', 'Outerwear', 'Dresses', 'Shoes', 'Accessories'];
export const CLOSET_SEASONS = ['All', 'Spring', 'Summer', 'Fall', 'Winter'];

export const STARTER_CLOSET_ITEMS = [
  {
    id: 'closet-starter-1',
    name: 'Charcoal Merino Crewneck',
    category: 'Tops',
    color: 'Charcoal',
    season: 'Fall',
    occasion: 'Smart Casual',
    material: '100% Merino Wool',
    notes: 'Mid-weight ribbed knit that layers smoothly under workwear jackets.',
    wearCount: 6,
    lastWornAt: null,
    createdAt: '2026-09-12T09:00:00.000Z',
    imageSource: 'starter',
    assetUrl: '/src/assets/images/closet_merino_crewneck_1795861206540.jpg',
    driveFileId: null,
    driveWebViewLink: '',
    hasStudioCutout: true,
  },
  {
    id: 'closet-starter-2',
    name: 'Matte Olive Chore Jacket',
    category: 'Outerwear',
    color: 'Olive',
    season: 'Fall',
    occasion: 'Studio Work',
    material: 'Cotton Twill',
    notes: 'Structured three-pocket work jacket with matte dark horn buttons.',
    wearCount: 8,
    lastWornAt: null,
    createdAt: '2026-09-14T09:00:00.000Z',
    imageSource: 'starter',
    assetUrl: '/src/assets/images/closet_olive_chore_jacket_1795861206670.jpg',
    driveFileId: null,
    driveWebViewLink: '',
    hasStudioCutout: true,
  },
  {
    id: 'closet-starter-3',
    name: 'Stone Pleated Trousers',
    category: 'Bottoms',
    color: 'Stone',
    season: 'All',
    occasion: 'Smart Casual',
    material: 'Brushed Cotton Twill',
    notes: 'Relaxed wide-leg silhouette with sharp double front pleats.',
    wearCount: 9,
    lastWornAt: null,
    createdAt: '2026-09-16T09:00:00.000Z',
    imageSource: 'starter',
    assetUrl: '/src/assets/images/closet_stone_trousers_1795861207534.jpg',
    driveFileId: null,
    driveWebViewLink: '',
    hasStudioCutout: true,
  },
  {
    id: 'closet-starter-4',
    name: 'Ivory Boxy Heavy Tee',
    category: 'Tops',
    color: 'Ivory',
    season: 'All',
    occasion: 'Everyday',
    material: '280gsm Organic Cotton',
    notes: 'Clean heavyweight crewneck tee with dropped shoulder drape.',
    wearCount: 11,
    lastWornAt: null,
    createdAt: '2026-09-18T09:00:00.000Z',
    imageSource: 'starter',
    assetUrl: '/src/assets/images/closet_ivory_boxy_tee_1795861234750.jpg',
    driveFileId: null,
    driveWebViewLink: '',
    hasStudioCutout: true,
  },
  {
    id: 'closet-starter-5',
    name: 'Espresso Leather Loafers',
    category: 'Shoes',
    color: 'Espresso',
    season: 'All',
    occasion: 'Smart Casual',
    material: 'Matte Calfskin',
    notes: 'Low-profile penny loafers with tonal dark welt.',
    wearCount: 7,
    lastWornAt: null,
    createdAt: '2026-09-20T09:00:00.000Z',
    imageSource: 'starter',
    assetUrl: '/src/assets/images/closet_espresso_loafers_1795861235218.jpg',
    driveFileId: null,
    driveWebViewLink: '',
    hasStudioCutout: true,
  },
  {
    id: 'closet-starter-6',
    name: 'Sand Canvas Archival Tote',
    category: 'Accessories',
    color: 'Sand',
    season: 'All',
    occasion: 'Commute',
    material: 'Heavy Waxed Canvas',
    notes: 'Fits a 14-inch laptop and sketchbook with espresso leather straps.',
    wearCount: 10,
    lastWornAt: null,
    createdAt: '2026-09-22T09:00:00.000Z',
    imageSource: 'starter',
    assetUrl: '/src/assets/images/closet_sand_canvas_tote_1795861235428.jpg',
    driveFileId: null,
    driveWebViewLink: '',
    hasStudioCutout: true,
  },
];

export const STARTER_CLOSET_OUTFITS = [
  {
    id: 'outfit-starter-1',
    name: 'Studio Monochrome',
    season: 'Fall',
    occasion: 'Studio Work',
    notes: 'Warm stone trousers anchored by charcoal knitwear and olive twill.',
    wearCount: 3,
    createdAt: '2026-10-02T10:00:00.000Z',
    items: [
      { itemId: 'closet-starter-1', x: 34, y: 26, scale: 0.92, rotation: -3, zIndex: 2 },
      { itemId: 'closet-starter-2', x: 64, y: 29, scale: 0.95, rotation: 4, zIndex: 3 },
      { itemId: 'closet-starter-3', x: 46, y: 69, scale: 1.05, rotation: -1, zIndex: 1 },
      { itemId: 'closet-starter-5', x: 75, y: 77, scale: 0.72, rotation: 5, zIndex: 4 },
    ],
  },
  {
    id: 'outfit-starter-2',
    name: 'Weekend Gallery Walk',
    season: 'Spring',
    occasion: 'Everyday',
    notes: 'Crisp ivory cotton base paired with tailored stone trousers and canvas carryall.',
    wearCount: 4,
    createdAt: '2026-10-10T10:00:00.000Z',
    items: [
      { itemId: 'closet-starter-4', x: 38, y: 27, scale: 0.92, rotation: -2, zIndex: 2 },
      { itemId: 'closet-starter-3', x: 52, y: 69, scale: 1.04, rotation: 1, zIndex: 1 },
      { itemId: 'closet-starter-6', x: 76, y: 36, scale: 0.78, rotation: 5, zIndex: 3 },
      { itemId: 'closet-starter-5', x: 77, y: 78, scale: 0.7, rotation: -4, zIndex: 4 },
    ],
  },
];

export function createDefaultClosetState() {
  return {
    items: STARTER_CLOSET_ITEMS.map((item) => ({ ...item })),
    outfits: STARTER_CLOSET_OUTFITS.map((outfit) => ({
      ...outfit,
      items: outfit.items.map((layer) => ({ ...layer })),
    })),
    tryOn: {
      referencePhoto: null, // { driveFileId, name, mimeType, webViewLink }
      history: [], // [{ id, driveFileId, outfitId, outfitName, itemIds, feedbackSummary, createdAt, webViewLink }]
    },
  };
}

export function normalizeClosetState(raw) {
  const fallback = createDefaultClosetState();
  if (!raw || typeof raw !== 'object') return fallback;

  const items = Array.isArray(raw.items)
    ? raw.items
        .filter((it) => it && typeof it.name === 'string')
        .map((it) => ({
          id: String(it.id || `closet-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`),
          name: String(it.name).trim(),
          category: CLOSET_CATEGORIES.includes(it.category) ? it.category : 'Tops',
          color: String(it.color || 'Neutral').trim(),
          season: CLOSET_SEASONS.includes(it.season) ? it.season : 'All',
          occasion: String(it.occasion || 'Everyday').trim(),
          material: String(it.material || '').trim(),
          notes: String(it.notes || '').trim(),
          wearCount: Math.max(0, Number(it.wearCount) || 0),
          lastWornAt: it.lastWornAt || null,
          createdAt: it.createdAt || new Date().toISOString(),
          imageSource: it.imageSource === 'drive' && it.driveFileId ? 'drive' : it.assetUrl ? 'starter' : 'drive',
          assetUrl: typeof it.assetUrl === 'string' ? it.assetUrl : '',
          driveFileId: it.driveFileId ? String(it.driveFileId) : null,
          driveWebViewLink: typeof it.driveWebViewLink === 'string' ? it.driveWebViewLink : '',
          hasStudioCutout: Boolean(it.hasStudioCutout),
        }))
    : fallback.items;

  const outfits = Array.isArray(raw.outfits)
    ? raw.outfits
        .filter((o) => o && typeof o.name === 'string')
        .map((o) => ({
          id: String(o.id || `outfit-${Date.now()}`),
          name: String(o.name).trim(),
          season: CLOSET_SEASONS.includes(o.season) ? o.season : 'All',
          occasion: String(o.occasion || 'Everyday').trim(),
          notes: String(o.notes || '').trim(),
          wearCount: Math.max(0, Number(o.wearCount) || 0),
          createdAt: o.createdAt || new Date().toISOString(),
          items: Array.isArray(o.items)
            ? o.items.map((l, idx) => ({
                itemId: String(l.itemId),
                x: clampNum(Number(l.x), 10, 90, 50),
                y: clampNum(Number(l.y), 10, 90, 50),
                scale: clampNum(Number(l.scale), 0.4, 1.8, 0.9),
                rotation: clampNum(Number(l.rotation), -45, 45, 0),
                zIndex: Number.isFinite(Number(l.zIndex)) ? Number(l.zIndex) : idx + 1,
              }))
            : [],
        }))
    : fallback.outfits;

  const rawTryOn = raw.tryOn && typeof raw.tryOn === 'object' ? raw.tryOn : {};
  const referencePhoto =
    rawTryOn.referencePhoto && rawTryOn.referencePhoto.driveFileId
      ? {
          driveFileId: String(rawTryOn.referencePhoto.driveFileId),
          name: String(rawTryOn.referencePhoto.name || 'Reference Portrait'),
          mimeType: String(rawTryOn.referencePhoto.mimeType || 'image/png'),
          webViewLink: String(rawTryOn.referencePhoto.webViewLink || ''),
        }
      : null;

  const history = Array.isArray(rawTryOn.history)
    ? rawTryOn.history
        .filter((h) => h && h.driveFileId)
        .map((h) => ({
          id: String(h.id || `tryon-${Date.now()}`),
          driveFileId: String(h.driveFileId),
          outfitId: h.outfitId ? String(h.outfitId) : null,
          outfitName: String(h.outfitName || 'Virtual Try-On'),
          itemIds: Array.isArray(h.itemIds) ? h.itemIds.map(String) : [],
          feedbackSummary: typeof h.feedbackSummary === 'string' ? h.feedbackSummary : '',
          createdAt: h.createdAt || new Date().toISOString(),
          webViewLink: String(h.webViewLink || ''),
        }))
    : [];

  return {
    items,
    outfits,
    tryOn: { referencePhoto, history },
  };
}

export function filterClosetItems(items, { category = 'All', season = 'All', query = '' } = {}) {
  const q = String(query || '').trim().toLowerCase();
  return (Array.isArray(items) ? items : []).filter((item) => {
    if (category && category !== 'All' && item.category !== category) return false;
    if (season && season !== 'All' && item.season !== 'All' && item.season !== season) return false;
    if (q) {
      const hay = `${item.name} ${item.category} ${item.color} ${item.season} ${item.occasion} ${item.material} ${item.notes}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function buildSuggestedCanvasLayout(itemIds, itemsMap) {
  const slotsByCat = {
    Outerwear: { x: 64, y: 29, scale: 0.96, rotation: 3, zIndex: 3 },
    Tops: { x: 35, y: 27, scale: 0.92, rotation: -3, zIndex: 2 },
    Dresses: { x: 48, y: 44, scale: 1.12, rotation: 0, zIndex: 2 },
    Bottoms: { x: 46, y: 69, scale: 1.04, rotation: -1, zIndex: 1 },
    Shoes: { x: 75, y: 78, scale: 0.72, rotation: 4, zIndex: 4 },
    Accessories: { x: 76, y: 36, scale: 0.76, rotation: 5, zIndex: 5 },
  };
  const usedCounts = {};
  return itemIds.map((id, idx) => {
    const item = itemsMap instanceof Map ? itemsMap.get(id) : itemsMap?.[id];
    const cat = item?.category || 'Tops';
    const base = slotsByCat[cat] || { x: 50, y: 50, scale: 0.88, rotation: 0, zIndex: idx + 1 };
    const n = usedCounts[cat] || 0;
    usedCounts[cat] = n + 1;
    return {
      itemId: String(id),
      x: clampNum(base.x + n * 10, 16, 84, 50),
      y: clampNum(base.y + n * 6, 16, 84, 50),
      scale: base.scale,
      rotation: base.rotation,
      zIndex: base.zIndex + n,
    };
  });
}

export function buildTryOnDefaultLayout(itemIds, itemsMap) {
  const slotsByCat = {
    Tops: { x: 50, y: 38, scale: 0.96, rotation: 0, opacity: 0.94, zIndex: 2 },
    Outerwear: { x: 50, y: 40, scale: 1.04, rotation: 0, opacity: 0.95, zIndex: 3 },
    Dresses: { x: 50, y: 52, scale: 1.18, rotation: 0, opacity: 0.95, zIndex: 2 },
    Bottoms: { x: 50, y: 70, scale: 1.02, rotation: 0, opacity: 0.94, zIndex: 1 },
    Shoes: { x: 50, y: 88, scale: 0.56, rotation: 0, opacity: 0.96, zIndex: 4 },
    Accessories: { x: 76, y: 56, scale: 0.58, rotation: 4, opacity: 0.96, zIndex: 5 },
  };
  return itemIds.map((id, idx) => {
    const item = itemsMap instanceof Map ? itemsMap.get(id) : itemsMap?.[id];
    const cat = item?.category || 'Tops';
    const base = slotsByCat[cat] || { x: 50, y: 50, scale: 0.85, rotation: 0, opacity: 0.94, zIndex: idx + 1 };
    return {
      itemId: String(id),
      x: base.x,
      y: base.y,
      scale: base.scale,
      rotation: base.rotation,
      opacity: base.opacity,
      zIndex: base.zIndex,
    };
  });
}

function clampNum(val, min, max, fallback) {
  if (!Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, val));
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ============================================================================
// ON-DEVICE STUDIO BACKGROUND CLEANUP & IMAGE COMPRESSION (HTML5 CANVAS)
// ============================================================================
const transparentCutoutCache = new Map();

function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode image.'));
    img.src = src;
  });
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image blob.'));
    reader.readAsDataURL(blob);
  });
}

function canvasToBlob(canvas, mimeType = 'image/png', quality = 0.92) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to encode canvas image.'));
      },
      mimeType,
      quality
    );
  });
}

async function compressImageSourceToDataUrl(src, maxSide = 768, mimeType = 'image/jpeg', quality = 0.85) {
  const img = await loadImageElement(src);
  const ratio = Math.min(1, maxSide / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
  const w = Math.max(1, Math.round((img.naturalWidth || 1) * ratio));
  const h = Math.max(1, Math.round((img.naturalHeight || 1) * ratio));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0, w, h);
  return canvas.toDataURL(mimeType, quality);
}

/**
 * Edge-connected flood-fill studio background removal with soft alpha feathering.
 * Keeps interior garment colors intact while lifting uniform studio/wall/floor backdrops.
 */
async function generateStudioCutout(src, { tolerance = 38, transparent = false, studioBgHex = '#EAE8E4', maxDim = 960 } = {}) {
  const img = await loadImageElement(src);
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
  const w = Math.max(16, Math.round((img.naturalWidth || 1) * scale));
  const h = Math.max(16, Math.round((img.naturalHeight || 1) * scale));

  const workCanvas = document.createElement('canvas');
  workCanvas.width = w;
  workCanvas.height = h;
  const ctx = workCanvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, w, h);

  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;

  // Sample corners (5x5 patches) to estimate backdrop RGB cleanly
  const sampleCoords = [
    [2, 2],
    [w - 3, 2],
    [2, h - 3],
    [w - 3, h - 3],
    [Math.floor(w / 2), 2],
    [2, Math.floor(h / 2)],
    [w - 3, Math.floor(h / 2)],
  ];
  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  let count = 0;
  for (const [sx, sy] of sampleCoords) {
    const idx = (Math.max(0, Math.min(h - 1, sy)) * w + Math.max(0, Math.min(w - 1, sx))) * 4;
    if (data[idx + 3] > 20) {
      sumR += data[idx];
      sumG += data[idx + 1];
      sumB += data[idx + 2];
      count++;
    }
  }
  const bgR = count ? sumR / count : 235;
  const bgG = count ? sumG / count : 233;
  const bgB = count ? sumB / count : 228;

  const totalPx = w * h;
  const visited = new Uint8Array(totalPx);
  const isBg = new Uint8Array(totalPx);
  const queue = new Int32Array(totalPx);
  let qHead = 0;
  let qTail = 0;

  const tolSq = tolerance * tolerance * 3;
  const softTol = tolerance + 20;
  const softTolSq = softTol * softTol * 3;

  const colorDistSq = (pxIdx) => {
    const i = pxIdx * 4;
    const dr = data[i] - bgR;
    const dg = data[i + 1] - bgG;
    const db = data[i + 2] - bgB;
    return dr * dr + dg * dg + db * db;
  };

  const trySeed = (x, y) => {
    const p = y * w + x;
    if (visited[p]) return;
    if (data[p * 4 + 3] < 16 || colorDistSq(p) <= tolSq) {
      visited[p] = 1;
      isBg[p] = 1;
      queue[qTail++] = p;
    }
  };

  for (let x = 0; x < w; x++) {
    trySeed(x, 0);
    trySeed(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    trySeed(0, y);
    trySeed(w - 1, y);
  }

  while (qHead < qTail) {
    const p = queue[qHead++];
    const x = p % w;
    const y = (p - x) / w;
    const neighbors = [];
    if (x > 0) neighbors.push(p - 1);
    if (x < w - 1) neighbors.push(p + 1);
    if (y > 0) neighbors.push(p - w);
    if (y < h - 1) neighbors.push(p + w);

    for (let k = 0; k < neighbors.length; k++) {
      const np = neighbors[k];
      if (visited[np]) continue;
      if (data[np * 4 + 3] < 16 || colorDistSq(np) <= tolSq) {
        visited[np] = 1;
        isBg[np] = 1;
        queue[qTail++] = np;
      }
    }
  }

  // Soft edge feathering for pixels bordering background
  let minX = w;
  let minY = h;
  let maxX = 0;
  let maxY = 0;
  let fgCount = 0;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = y * w + x;
      const i = p * 4;
      if (isBg[p]) {
        data[i + 3] = 0;
      } else {
        let touchesBg = false;
        if (x > 0 && isBg[p - 1]) touchesBg = true;
        else if (x < w - 1 && isBg[p + 1]) touchesBg = true;
        else if (y > 0 && isBg[p - w]) touchesBg = true;
        else if (y < h - 1 && isBg[p + w]) touchesBg = true;

        if (touchesBg) {
          const dSq = colorDistSq(p);
          if (dSq < softTolSq) {
            const ratio = Math.max(0, Math.min(1, (Math.sqrt(dSq) - tolerance * 0.85) / (softTol - tolerance * 0.85 + 1)));
            data[i + 3] = Math.round(data[i + 3] * ratio);
          }
        }
        if (data[i + 3] > 28) {
          fgCount++;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);

  // If flood fill accidentally removed almost everything, fall back to original bounds
  if (fgCount < totalPx * 0.03 || maxX <= minX || maxY <= minY) {
    minX = 0;
    minY = 0;
    maxX = w - 1;
    maxY = h - 1;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
  }

  const cropW = maxX - minX + 1;
  const cropH = maxY - minY + 1;

  if (transparent) {
    const out = document.createElement('canvas');
    const pad = Math.round(Math.max(cropW, cropH) * 0.04);
    out.width = cropW + pad * 2;
    out.height = cropH + pad * 2;
    const octx = out.getContext('2d');
    octx.drawImage(workCanvas, minX, minY, cropW, cropH, pad, pad, cropW, cropH);
    const blob = await canvasToBlob(out, 'image/png', 0.94);
    return { blob, dataUrl: out.toDataURL('image/png') };
  }

  // Clean 3:4 studio flat-lay framing
  const outW = 720;
  const outH = 960;
  const out = document.createElement('canvas');
  out.width = outW;
  out.height = outH;
  const octx = out.getContext('2d');

  // Subtle matte studio radial lighting gradient
  const grad = octx.createRadialGradient(outW * 0.5, outH * 0.42, 40, outW * 0.5, outH * 0.5, outH * 0.65);
  grad.addColorStop(0, '#F1EFEA');
  grad.addColorStop(1, studioBgHex);
  octx.fillStyle = grad;
  octx.fillRect(0, 0, outW, outH);

  const fitScale = Math.min((outW * 0.8) / cropW, (outH * 0.8) / cropH);
  const drawW = Math.round(cropW * fitScale);
  const drawH = Math.round(cropH * fitScale);
  const drawX = Math.round((outW - drawW) / 2);
  const drawY = Math.round((outH - drawH) / 2);

  octx.save();
  octx.shadowColor = 'rgba(20, 18, 16, 0.16)';
  octx.shadowBlur = 22;
  octx.shadowOffsetY = 10;
  octx.drawImage(workCanvas, minX, minY, cropW, cropH, drawX, drawY, drawW, drawH);
  octx.restore();

  const blob = await canvasToBlob(out, 'image/png', 0.92);
  return { blob, dataUrl: out.toDataURL('image/png') };
}

async function getTransparentLayerUrl(cacheKey, sourceUrl) {
  if (!sourceUrl) return '';
  if (transparentCutoutCache.has(cacheKey)) {
    return transparentCutoutCache.get(cacheKey);
  }
  try {
    const result = await generateStudioCutout(sourceUrl, {
      tolerance: 34,
      transparent: true,
      maxDim: 560,
    });
    transparentCutoutCache.set(cacheKey, result.dataUrl);
    return result.dataUrl;
  } catch (_) {
    return sourceUrl;
  }
}

// ============================================================================
// RUNTIME CONTROLLER
// ============================================================================
const ui = {
  activeTab: 'closet', // 'closet' | 'outfits' | 'tryon'
  categoryFilter: 'All',
  seasonFilter: 'All',
  searchQuery: '',
  folderInfo: null, // { id, name, webViewLink }

  // Add / Edit modal draft state
  addDraft: {
    previewUrl: '',
    rawDataUrl: '',
    rawBlob: null,
    cutoutDataUrl: '',
    cutoutBlob: null,
    useStudioCutout: false,
    cutoutTolerance: 38,
    sourceKind: 'upload', // 'upload' | 'drive-existing'
    existingDriveFile: null,
    filename: '',
    isTagging: false,
    isSaving: false,
    statusText: '',
    statusTone: 'info',
  },

  // Drive Image Picker modal
  drivePicker: {
    open: false,
    target: 'garment', // 'garment' | 'tryon-ref' | 'custom'
    onSelect: null,
    query: '',
    loading: false,
    files: [],
    error: '',
  },

  // Detail modal
  detailItemId: null,
  detailProcessing: false,

  // Outfits Canvas state
  canvasLayers: [], // [{ itemId, x, y, scale, rotation, zIndex }]
  selectedCanvasLayerIdx: -1,
  editingOutfitId: null,
  outfitNameInput: '',
  outfitSeasonInput: 'All',
  outfitOccasionInput: 'Smart Casual',
  closetTrayOpen: true,
  stylistPrompt: '',
  stylistLoading: false,
  stylistError: '',
  stylistSuggestions: [],

  // Try-On Studio state
  tryOnMode: 'outfits', // 'outfits' | 'pieces'
  tryOnActiveOutfitId: null,
  tryOnActiveOutfitName: '',
  tryOnLayers: [], // [{ itemId, x, y, scale, rotation, opacity, zIndex }]
  selectedTryOnLayerIdx: -1,
  tryOnFeedbackLoading: false,
  tryOnFeedbackError: '',
  tryOnFeedback: null,
  tryOnSaving: false,
  tryOnRefUploading: false,
  lightboxHistoryId: null,
};

const resolvedDriveUrls = new Map(); // driveFileId -> blobUrl
const pendingDriveFetches = new Set();

function getAppHost() {
  return window.__StructuredClosetHost || null;
}

function getClosetData() {
  const host = getAppHost();
  if (!host) return createDefaultClosetState();
  const data = host.getClosetState();
  if (!data || !Array.isArray(data.items)) {
    const fresh = createDefaultClosetState();
    host.setClosetState(fresh);
    return fresh;
  }
  return data;
}

function commitClosetData(nextData) {
  const host = getAppHost();
  if (!host) return;
  host.setClosetState(nextData);
  host.saveAndSync();
}

function playClosetSfx(name) {
  getAppHost()?.playSfx?.(name);
}

function notifyToast(msg, tone = 'coral') {
  getAppHost()?.showToast?.(msg, tone);
}

function isDriveConnected() {
  return Boolean(window.GoogleIntegrations?.isDriveConnected?.());
}

function getDriveUser() {
  return window.GoogleIntegrations?.getDriveUserInfo?.() || null;
}

function resolveItemImageSrc(item) {
  if (!item) return '';
  if (item.imageSource === 'drive' && item.driveFileId) {
    if (resolvedDriveUrls.has(item.driveFileId)) {
      return resolvedDriveUrls.get(item.driveFileId);
    }
    hydrateDriveFileId(item.driveFileId);
    return '';
  }
  return item.assetUrl || '';
}

function resolveDriveFileSrc(fileId) {
  if (!fileId) return '';
  if (resolvedDriveUrls.has(fileId)) {
    return resolvedDriveUrls.get(fileId);
  }
  hydrateDriveFileId(fileId);
  return '';
}

async function hydrateDriveFileId(fileId) {
  if (!fileId || !isDriveConnected() || resolvedDriveUrls.has(fileId) || pendingDriveFetches.has(fileId)) {
    return;
  }
  pendingDriveFetches.add(fileId);
  try {
    const url = await window.GoogleIntegrations.getClosetDriveImageUrl(fileId);
    if (url) {
      resolvedDriveUrls.set(fileId, url);
      renderClosetWorkspace();
    }
  } catch (err) {
    console.warn('Could not hydrate Drive closet image:', fileId, err?.message || err);
  } finally {
    pendingDriveFetches.delete(fileId);
  }
}

async function ensureFolderLinkReady() {
  if (!isDriveConnected()) {
    ui.folderInfo = null;
    return;
  }
  if (ui.folderInfo?.id) return;
  try {
    ui.folderInfo = await window.GoogleIntegrations.ensureClosetDriveFolder();
    renderClosetWorkspace();
  } catch (_) {}
}

async function connectGoogleDriveInline() {
  if (!window.GoogleIntegrations?.signInWithGoogleForDrive) {
    notifyToast('Google Drive integration is still loading.', 'warn');
    return false;
  }
  await window.GoogleIntegrations.signInWithGoogleForDrive();
  const connected = isDriveConnected();
  if (connected) {
    await ensureFolderLinkReady();
    renderClosetWorkspace();
  }
  return connected;
}

function garmentFallbackSvg(category = 'Tops') {
  const paths = {
    Tops: '<path stroke-linecap="round" stroke-linejoin="round" d="M8.5 5.5L12 7l3.5-1.5 3.5 3-2 3.5-1.5-1v7.5h-7V11L7 12 5 8.5l3.5-3z"/>',
    Outerwear: '<path stroke-linecap="round" stroke-linejoin="round" d="M8 5l4 2 4-2 3.5 3.5-1.8 3.5-1.7-1v8H8v-8l-1.7 1L4.5 8.5 8 5zm4 2v12"/>',
    Bottoms: '<path stroke-linecap="round" stroke-linejoin="round" d="M7.5 4.5h9l1 15h-4l-1.5-8.5-1.5 8.5h-4l1-15z"/>',
    Dresses: '<path stroke-linecap="round" stroke-linejoin="round" d="M9 4.5h6l1 4.5 2.5 10.5h-13L8 9l1-4.5z"/>',
    Shoes: '<path stroke-linecap="round" stroke-linejoin="round" d="M4.5 15.5c2-1 3.5-4.5 4.5-6.5l2.5 2c1.5 1.2 4 1.5 7 1.8 1 .1 1.5.8 1.5 1.7v2H4.5v-1z"/>',
    Accessories: '<path stroke-linecap="round" stroke-linejoin="round" d="M8.5 9V7a3.5 3.5 0 017 0v2m-9.5 0h12l1 10.5H5L6 9z"/>',
  };
  return `<svg class="w-8 h-8 text-mutedtext" fill="none" stroke="currentColor" stroke-width="1.6" viewBox="0 0 24 24">${paths[category] || paths.Tops}</svg>`;
}

function googleGIconSvg() {
  return `<svg class="w-4 h-4 flex-shrink-0" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
  </svg>`;
}

// ============================================================================
// MAIN RENDERER
// ============================================================================
function renderClosetWorkspace() {
  const root = document.getElementById('ai-closet-workspace');
  if (!root) return;

  const data = getClosetData();
  const connected = isDriveConnected();
  const driveUser = getDriveUser();

  // Sync top summary count (delegated to unified Inventory Hub when mounted)
  if (typeof window !== 'undefined' && window.InventoryHub && typeof window.InventoryHub.syncHeaderSummary === 'function') {
    window.InventoryHub.syncHeaderSummary();
  } else {
    const summaryEl = document.getElementById('ai-closet-header-summary');
    if (summaryEl) {
      summaryEl.textContent = `${data.items.length} pieces · ${data.outfits.length} outfits`;
    }
  }

  // Sync Drive header button
  const driveActionBtn = document.getElementById('ai-closet-drive-header-btn');
  if (driveActionBtn) {
    if (connected) {
      driveActionBtn.innerHTML = `
        <svg class="w-3.5 h-3.5 text-lime flex-shrink-0" fill="none" stroke="currentColor" stroke-width="2.1" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5"/></svg>
        <span class="truncate max-w-[110px]">Drive Linked</span>
      `;
      driveActionBtn.title = `Connected: ${driveUser?.email || 'Google Drive'} — Open Structured AI Closet folder`;
    } else {
      driveActionBtn.innerHTML = `
        ${googleGIconSvg()}
        <span>Connect Drive</span>
      `;
      driveActionBtn.title = 'Sign in with Google to store closet photos in Google Drive';
    }
  }

  // Sync segmented tabs
  ['closet', 'outfits', 'tryon'].forEach((tabId) => {
    const btn = document.getElementById(`ai-closet-tab-${tabId}`);
    if (!btn) return;
    const active = ui.activeTab === tabId;
    btn.className = `tactile-btn min-h-[38px] py-2 px-2 rounded-xl text-xs whitespace-nowrap shrink-0 transition ${
      active
        ? 'bg-coral text-onaccent font-semibold'
        : 'text-secondarytext hover:text-primarytext font-medium'
    }`;
  });

  if (ui.activeTab === 'closet') {
    root.innerHTML = renderClosetTabHtml(data, connected, driveUser);
    bindClosetTabEvents();
  } else if (ui.activeTab === 'outfits') {
    root.innerHTML = renderOutfitsTabHtml(data);
    bindOutfitsTabEvents();
    hydrateCanvasTransparentLayers();
  } else {
    root.innerHTML = renderTryOnTabHtml(data, connected);
    bindTryOnTabEvents();
    hydrateTryOnTransparentLayers();
  }

  // Keep detail & drive picker overlays fresh if open
  if (ui.detailItemId) {
    renderGarmentDetailModal();
  }
  if (ui.drivePicker.open) {
    renderDriveImagePickerModal();
  }
  if (ui.lightboxHistoryId) {
    renderTryOnLightboxModal();
  }
}

// ============================================================================
// TAB 1: CLOSET GRID & PHOTO DIGITIZATION
// ============================================================================
function renderClosetTabHtml(data, connected, driveUser) {
  const filtered = filterClosetItems(data.items, {
    category: ui.categoryFilter,
    season: ui.seasonFilter,
    query: ui.searchQuery,
  });

  const driveBanner = !connected
    ? `
      <div class="bg-cardbg border border-borderline rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="min-w-0 space-y-0.5">
          <p class="font-display text-[13.5px] font-bold text-primarytext">Keep your wardrobe photos in Google Drive</p>
          <p class="text-xs text-secondarytext leading-relaxed">Sign in once to save uploaded garments, cutouts, and try-on looks inside your <span class="text-primarytext font-medium">Structured AI Closet</span> Drive folder.</p>
        </div>
        <button
          type="button"
          data-closet-action="connect-drive"
          class="tactile-btn min-h-[42px] px-4 py-2 rounded-xl bg-sheetbg border border-borderline hover:border-coral text-xs font-semibold text-primarytext inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
        >
          ${googleGIconSvg()}
          <span>Sign in with Google</span>
        </button>
      </div>
    `
    : `
      <div class="bg-cardbg/70 border border-borderline/80 rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2.5">
        <div class="min-w-0">
          <p class="text-xs font-medium text-primarytext truncate">Google Drive · Structured AI Closet</p>
          <p class="text-[11px] text-secondarytext truncate">${escapeHtml(driveUser?.email || 'Connected')} · Photos stay in your Drive</p>
        </div>
        ${
          ui.folderInfo?.webViewLink
            ? `<a href="${escapeHtml(ui.folderInfo.webViewLink)}" target="_blank" rel="noopener noreferrer" class="tactile-btn px-3 py-1.5 rounded-xl bg-pillbg border border-borderline hover:border-coral text-[11px] font-semibold text-primarytext whitespace-nowrap shrink-0">Open Folder</a>`
            : `<button type="button" data-closet-action="open-drive-folder" class="tactile-btn px-3 py-1.5 rounded-xl bg-pillbg border border-borderline hover:border-coral text-[11px] font-semibold text-primarytext whitespace-nowrap shrink-0">Open Folder</button>`
        }
      </div>
    `;

  const categoryButtons = ['All', ...CLOSET_CATEGORIES]
    .map((cat) => {
      const active = ui.categoryFilter === cat;
      return `
        <button
          type="button"
          data-closet-cat="${escapeHtml(cat)}"
          class="tactile-btn min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs whitespace-nowrap shrink-0 border transition ${
            active
              ? 'bg-coral text-onaccent border-coral font-semibold'
              : 'bg-cardbg border-borderline text-secondarytext hover:text-primarytext font-medium'
          }"
        >${escapeHtml(cat)}</button>
      `;
    })
    .join('');

  const cardsHtml =
    filtered.length === 0
      ? `
        <div class="col-span-full bg-cardbg border border-borderline rounded-2xl p-6 text-center space-y-2.5">
          <p class="font-display text-sm font-bold text-primarytext">No matching pieces</p>
          <p class="text-xs text-secondarytext">Try clearing your search or season filter, or digitize a new piece into Google Drive.</p>
          <div class="flex items-center justify-center gap-2 pt-1">
            <button type="button" data-closet-action="reset-filters" class="tactile-btn min-h-[40px] px-4 py-2 rounded-xl bg-pillbg border border-borderline text-xs font-semibold text-primarytext whitespace-nowrap">Reset Filters</button>
            <button type="button" data-closet-action="open-add" class="tactile-btn min-h-[40px] px-4 py-2 rounded-xl bg-coral text-onaccent text-xs font-semibold whitespace-nowrap">+ Add Piece</button>
          </div>
        </div>
      `
      : filtered
          .map((item) => {
            const imgSrc = resolveItemImageSrc(item);
            const isDriveItem = item.imageSource === 'drive' && Boolean(item.driveFileId);
            const needsDriveAuth = isDriveItem && !connected && !imgSrc;
            const linkedOutfitsCount = data.outfits.filter((o) =>
              o.items.some((l) => String(l.itemId) === String(item.id))
            ).length;

            return `
              <article
                class="group bg-cardbg border border-borderline hover:border-coral/60 rounded-2xl overflow-hidden flex flex-col transition"
              >
                <button
                  type="button"
                  data-closet-inspect="${escapeHtml(item.id)}"
                  class="relative w-full aspect-[3/4] bg-pillbg overflow-hidden flex items-center justify-center text-left focus:outline-none"
                >
                  ${
                    imgSrc
                      ? `<img
                          src="${escapeHtml(imgSrc)}"
                          alt="${escapeHtml(item.name)}"
                          referrerpolicy="no-referrer"
                          class="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                          onerror="this.style.display='none'; this.nextElementSibling?.classList.remove('hidden');"
                        />
                        <div class="hidden w-full h-full flex flex-col items-center justify-center gap-2 p-3 text-center">
                          ${garmentFallbackSvg(item.category)}
                          <span class="text-[11px] text-secondarytext">${escapeHtml(item.category)}</span>
                        </div>`
                      : `<div class="w-full h-full flex flex-col items-center justify-center gap-2 p-4 text-center">
                          ${garmentFallbackSvg(item.category)}
                          <span class="text-[11px] text-secondarytext leading-snug">${
                            needsDriveAuth
                              ? 'Stored in Drive · Sign in to view'
                              : isDriveItem
                                ? 'Loading from Drive...'
                                : escapeHtml(item.category)
                          }</span>
                        </div>`
                  }
                </button>

                <div class="p-3 flex flex-col gap-2 flex-1 justify-between">
                  <button type="button" data-closet-inspect="${escapeHtml(item.id)}" class="text-left min-w-0 space-y-0.5">
                    <h4 class="font-display text-[13.5px] font-bold text-primarytext truncate">${escapeHtml(item.name)}</h4>
                    <p class="text-[11px] text-secondarytext truncate">
                      <span>${escapeHtml(item.category)}</span>
                      <span aria-hidden="true"> · </span>
                      <span>${escapeHtml(item.color || 'Neutral')}</span>
                      <span aria-hidden="true"> · </span>
                      <span class="tabular-nums">${item.wearCount} ${item.wearCount === 1 ? 'wear' : 'wears'}</span>
                    </p>
                  </button>

                  <div class="flex items-center justify-between gap-2 pt-1 border-t border-borderline/60">
                    <span class="text-[10.5px] text-mutedtext truncate">
                      ${isDriveItem ? 'Drive' : 'Studio'}${linkedOutfitsCount > 0 ? ` · ${linkedOutfitsCount} ${linkedOutfitsCount === 1 ? 'look' : 'looks'}` : ''}
                    </span>
                    <button
                      type="button"
                      data-closet-wear="${escapeHtml(item.id)}"
                      class="tactile-btn min-h-[32px] px-2.5 py-1 rounded-lg bg-pillbg hover:bg-coral hover:text-onaccent text-[11px] font-semibold text-primarytext whitespace-nowrap shrink-0 transition"
                      title="Log one wear"
                    >+1 Wear</button>
                  </div>
                </div>
              </article>
            `;
          })
          .join('');

  return `
    <div class="space-y-3.5">
      ${driveBanner}

      <div class="flex flex-col sm:flex-row gap-2">
        <div class="relative flex-1 min-w-0">
          <svg class="w-4 h-4 text-mutedtext absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-4.35-4.35m1.85-5.15a7 7 0 11-14 0 7 7 0 0114 0z"/>
          </svg>
          <input
            id="ai-closet-search-input"
            type="search"
            value="${escapeHtml(ui.searchQuery)}"
            placeholder="Search pieces, colors, fabrics..."
            class="w-full min-h-[42px] bg-cardbg border border-borderline focus:border-coral rounded-xl pl-9 pr-3 py-2 text-xs text-primarytext placeholder-mutedtext focus:outline-none"
          />
        </div>
        <div class="flex items-center gap-2">
          <select
            id="ai-closet-season-select"
            aria-label="Filter by season"
            class="min-h-[42px] bg-cardbg border border-borderline focus:border-coral rounded-xl px-3 py-2 text-xs font-medium text-primarytext focus:outline-none"
          >
            ${CLOSET_SEASONS.map(
              (s) =>
                `<option value="${escapeHtml(s)}" ${ui.seasonFilter === s ? 'selected' : ''}>${
                  s === 'All' ? 'All Seasons' : escapeHtml(s)
                }</option>`
            ).join('')}
          </select>
          <button
            type="button"
            data-closet-action="open-add"
            class="tactile-btn min-h-[42px] px-3.5 py-2 rounded-xl bg-coral text-onaccent text-xs font-semibold whitespace-nowrap shrink-0"
          >+ Add Piece</button>
        </div>
      </div>

      <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        ${categoryButtons}
      </div>

      <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
        ${cardsHtml}
      </div>
    </div>
  `;
}

function bindClosetTabEvents() {
  const searchEl = document.getElementById('ai-closet-search-input');
  if (searchEl) {
    searchEl.addEventListener('input', () => {
      ui.searchQuery = searchEl.value;
      renderClosetWorkspace();
      const refreshed = document.getElementById('ai-closet-search-input');
      if (refreshed) {
        refreshed.focus();
        refreshed.setSelectionRange(refreshed.value.length, refreshed.value.length);
      }
    });
  }

  document.getElementById('ai-closet-season-select')?.addEventListener('change', (e) => {
    ui.seasonFilter = e.target.value;
    playClosetSfx('tick');
    renderClosetWorkspace();
  });

  document.querySelectorAll('[data-closet-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.categoryFilter = btn.getAttribute('data-closet-cat') || 'All';
      playClosetSfx('tick');
      renderClosetWorkspace();
    });
  });

  document.querySelectorAll('[data-closet-action]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const action = btn.getAttribute('data-closet-action');
      if (action === 'connect-drive') {
        await connectGoogleDriveInline();
      } else if (action === 'open-drive-folder') {
        try {
          const folder = await window.GoogleIntegrations.ensureClosetDriveFolder();
          ui.folderInfo = folder;
          if (folder?.webViewLink) {
            notifyToast('Structured AI Closet folder ready in Google Drive.', 'ok');
            renderClosetWorkspace();
          }
        } catch (err) {
          notifyToast(err?.message || 'Connect Google Drive first.', 'warn');
        }
      } else if (action === 'reset-filters') {
        ui.categoryFilter = 'All';
        ui.seasonFilter = 'All';
        ui.searchQuery = '';
        renderClosetWorkspace();
      } else if (action === 'open-add') {
        openAddPieceModal();
      }
    });
  });

  document.querySelectorAll('[data-closet-wear]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-closet-wear');
      logGarmentWear(id);
    });
  });

  document.querySelectorAll('[data-closet-inspect]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-closet-inspect');
      openGarmentDetailModal(id);
    });
  });
}

function logGarmentWear(itemId) {
  const data = getClosetData();
  const item = data.items.find((i) => String(i.id) === String(itemId));
  if (!item) return;
  item.wearCount = (Number(item.wearCount) || 0) + 1;
  item.lastWornAt = new Date().toISOString();
  commitClosetData(data);
  playClosetSfx('select');
  notifyToast(`Logged wear for ${item.name} (${item.wearCount}×)`, 'ok');
  renderClosetWorkspace();
}

// ============================================================================
// ADD PIECE MODAL (LOCAL UPLOAD + DRIVE PICKER + AI AUTO-TAG + STUDIO CUTOUT)
// ============================================================================
function resetAddDraft() {
  ui.addDraft = {
    previewUrl: '',
    rawDataUrl: '',
    rawBlob: null,
    cutoutDataUrl: '',
    cutoutBlob: null,
    useStudioCutout: false,
    cutoutTolerance: 38,
    sourceKind: 'upload',
    existingDriveFile: null,
    filename: '',
    isTagging: false,
    isSaving: false,
    statusText: '',
    statusTone: 'info',
  };
}

export function openAddPieceModal() {
  resetAddDraft();
  const host = getAppHost();
  if (host) {
    host.setAddModalOpen(true);
  }
  renderAddPieceModalBody();
}

export function closeAddPieceModal() {
  const host = getAppHost();
  if (host) {
    host.setAddModalOpen(false);
  }
}

function renderAddPieceModalBody() {
  const container = document.getElementById('ai-closet-add-modal-body');
  if (!container) return;

  const d = ui.addDraft;
  const connected = isDriveConnected();
  const activePreview = d.useStudioCutout && d.cutoutDataUrl ? d.cutoutDataUrl : d.previewUrl;

  const statusToneClass =
    d.statusTone === 'error'
      ? 'text-coral'
      : d.statusTone === 'ok'
        ? 'text-lime'
        : d.statusTone === 'warn'
          ? 'text-amber'
          : 'text-secondarytext';

  container.innerHTML = `
    <div class="space-y-4">
      <div class="grid grid-cols-2 gap-2">
        <label class="tactile-btn cursor-pointer min-h-[44px] px-3 py-2.5 rounded-xl bg-cardbg border border-borderline hover:border-coral text-xs font-semibold text-primarytext flex items-center justify-center gap-2">
          <svg class="w-4 h-4 text-coral flex-shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"/></svg>
          <span class="whitespace-nowrap">Camera / Upload</span>
          <input id="closet-add-file-input" type="file" accept="image/*" class="hidden" />
        </label>

        <button
          type="button"
          id="closet-add-pick-drive-btn"
          class="tactile-btn min-h-[44px] px-3 py-2.5 rounded-xl bg-cardbg border border-borderline hover:border-coral text-xs font-semibold text-primarytext flex items-center justify-center gap-2 whitespace-nowrap"
        >
          ${googleGIconSvg()}
          <span>Pick from Drive</span>
        </button>
      </div>

      ${
        activePreview
          ? `
            <div class="bg-cardbg border border-borderline rounded-2xl p-3 space-y-3">
              <div class="flex gap-3 items-start">
                <div class="w-24 sm:w-28 aspect-[3/4] rounded-xl overflow-hidden bg-pillbg border border-borderline flex-shrink-0 flex items-center justify-center">
                  <img src="${escapeHtml(activePreview)}" alt="Selected garment preview" referrerpolicy="no-referrer" class="w-full h-full object-cover" />
                </div>
                <div class="flex-1 min-w-0 space-y-2.5">
                  <div class="flex flex-wrap gap-2">
                    <button
                      type="button"
                      id="closet-add-autotag-btn"
                      ${d.isTagging ? 'disabled' : ''}
                      class="tactile-btn min-h-[38px] px-3 py-1.5 rounded-xl bg-coral text-onaccent text-xs font-semibold whitespace-nowrap disabled:opacity-60"
                    >${d.isTagging ? 'Analyzing photo...' : 'AI Auto-Tag'}</button>
                    <button
                      type="button"
                      id="closet-add-toggle-cutout-btn"
                      class="tactile-btn min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold whitespace-nowrap ${
                        d.useStudioCutout
                          ? 'bg-pillbg border-coral text-coral'
                          : 'bg-pillbg border-borderline text-primarytext hover:border-coral'
                      }"
                    >${d.useStudioCutout ? 'Studio Cleanup: On' : 'Studio Cleanup'}</button>
                  </div>

                  ${
                    d.useStudioCutout
                      ? `
                        <div class="space-y-1">
                          <div class="flex items-center justify-between text-[11px] text-secondarytext">
                            <span>Backdrop lift tolerance</span>
                            <span class="tabular-nums font-medium text-primarytext">${d.cutoutTolerance}</span>
                          </div>
                          <input
                            id="closet-add-cutout-slider"
                            type="range"
                            min="16"
                            max="76"
                            step="2"
                            value="${d.cutoutTolerance}"
                            class="w-full accent-coral"
                          />
                        </div>
                      `
                      : `<p class="text-[11px] text-secondarytext leading-snug">Clean up messy room backdrops on-device into a neutral studio flat-lay before saving to Google Drive.</p>`
                  }
                </div>
              </div>
            </div>
          `
          : `
            <div class="bg-cardbg/60 border border-dashed border-borderline rounded-2xl p-5 text-center space-y-1">
              <p class="text-xs font-semibold text-primarytext">Upload a garment photo or pick one from Drive</p>
              <p class="text-[11px] text-secondarytext">Photos are saved in your <span class="text-primarytext font-medium">Structured AI Closet</span> Drive folder so browser storage stays light.</p>
            </div>
          `
      }

      ${d.statusText ? `<p class="text-xs font-medium ${statusToneClass}">${escapeHtml(d.statusText)}</p>` : ''}

      <form id="closet-add-piece-form" class="space-y-3">
        <div class="space-y-1">
          <label for="closet-field-name" class="text-xs font-medium text-secondarytext">Garment name</label>
          <input id="closet-field-name" type="text" required placeholder="e.g. Heavyweight Charcoal Hoodie" class="w-full min-h-[42px] bg-cardbg text-sm text-primarytext placeholder-mutedtext px-3.5 py-2 rounded-xl border border-borderline focus:border-coral focus:outline-none" />
        </div>

        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1">
            <label for="closet-field-category" class="text-xs font-medium text-secondarytext">Category</label>
            <select id="closet-field-category" class="w-full min-h-[42px] bg-cardbg text-sm text-primarytext px-3 py-2 rounded-xl border border-borderline focus:border-coral focus:outline-none">
              ${CLOSET_CATEGORIES.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('')}
            </select>
          </div>
          <div class="space-y-1">
            <label for="closet-field-season" class="text-xs font-medium text-secondarytext">Season</label>
            <select id="closet-field-season" class="w-full min-h-[42px] bg-cardbg text-sm text-primarytext px-3 py-2 rounded-xl border border-borderline focus:border-coral focus:outline-none">
              ${CLOSET_SEASONS.map((s) => `<option value="${escapeHtml(s)}">${s === 'All' ? 'All-Season' : escapeHtml(s)}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1">
            <label for="closet-field-color" class="text-xs font-medium text-secondarytext">Color</label>
            <input id="closet-field-color" type="text" placeholder="e.g. Charcoal, Olive" class="w-full min-h-[42px] bg-cardbg text-sm text-primarytext placeholder-mutedtext px-3.5 py-2 rounded-xl border border-borderline focus:border-coral focus:outline-none" />
          </div>
          <div class="space-y-1">
            <label for="closet-field-occasion" class="text-xs font-medium text-secondarytext">Occasion</label>
            <input id="closet-field-occasion" type="text" placeholder="e.g. Smart Casual" class="w-full min-h-[42px] bg-cardbg text-sm text-primarytext placeholder-mutedtext px-3.5 py-2 rounded-xl border border-borderline focus:border-coral focus:outline-none" />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1">
            <label for="closet-field-material" class="text-xs font-medium text-secondarytext">Material</label>
            <input id="closet-field-material" type="text" placeholder="e.g. Cotton Twill" class="w-full min-h-[42px] bg-cardbg text-sm text-primarytext placeholder-mutedtext px-3.5 py-2 rounded-xl border border-borderline focus:border-coral focus:outline-none" />
          </div>
          <div class="space-y-1">
            <label for="closet-field-notes" class="text-xs font-medium text-secondarytext">Styling note</label>
            <input id="closet-field-notes" type="text" placeholder="Optional fit note" class="w-full min-h-[42px] bg-cardbg text-sm text-primarytext placeholder-mutedtext px-3.5 py-2 rounded-xl border border-borderline focus:border-coral focus:outline-none" />
          </div>
        </div>

        <button
          type="submit"
          ${d.isSaving ? 'disabled' : ''}
          class="tactile-btn w-full min-h-[46px] py-3 rounded-2xl bg-coral text-onaccent font-semibold text-sm disabled:opacity-60"
        >${
          d.isSaving
            ? 'Saving photo to Google Drive...'
            : connected
              ? d.sourceKind === 'drive-existing' && !d.useStudioCutout
                ? 'Save Piece (Linked in Drive)'
                : 'Save Piece to Google Drive'
              : 'Sign in & Save to Google Drive'
        }</button>
      </form>
    </div>
  `;

  bindAddPieceModalEvents();
}

function captureAddFormValues() {
  return {
    name: document.getElementById('closet-field-name')?.value || '',
    category: document.getElementById('closet-field-category')?.value || 'Tops',
    season: document.getElementById('closet-field-season')?.value || 'All',
    color: document.getElementById('closet-field-color')?.value || '',
    occasion: document.getElementById('closet-field-occasion')?.value || '',
    material: document.getElementById('closet-field-material')?.value || '',
    notes: document.getElementById('closet-field-notes')?.value || '',
  };
}

function restoreAddFormValues(vals) {
  if (!vals) return;
  const setVal = (id, v) => {
    const el = document.getElementById(id);
    if (el && v !== undefined && v !== null) el.value = v;
  };
  setVal('closet-field-name', vals.name);
  setVal('closet-field-category', vals.category);
  setVal('closet-field-season', vals.season);
  setVal('closet-field-color', vals.color);
  setVal('closet-field-occasion', vals.occasion);
  setVal('closet-field-material', vals.material);
  setVal('closet-field-notes', vals.notes);
}

function bindAddPieceModalEvents() {
  const fileInput = document.getElementById('closet-add-file-input');
  if (fileInput) {
    fileInput.addEventListener('change', async () => {
      const file = fileInput.files?.[0];
      if (!file) return;
      const savedForm = captureAddFormValues();
      try {
        const dataUrl = await blobToDataUrl(file);
        ui.addDraft.rawDataUrl = dataUrl;
        ui.addDraft.previewUrl = dataUrl;
        ui.addDraft.rawBlob = file;
        ui.addDraft.cutoutDataUrl = '';
        ui.addDraft.cutoutBlob = null;
        ui.addDraft.useStudioCutout = false;
        ui.addDraft.sourceKind = 'upload';
        ui.addDraft.existingDriveFile = null;
        ui.addDraft.filename = file.name || `garment-${Date.now()}.png`;
        ui.addDraft.statusText = 'Photo ready. Tap AI Auto-Tag or Studio Cleanup before saving to Drive.';
        ui.addDraft.statusTone = 'info';
        renderAddPieceModalBody();
        restoreAddFormValues(savedForm);
      } catch (err) {
        ui.addDraft.statusText = err?.message || 'Unable to read selected image.';
        ui.addDraft.statusTone = 'error';
        renderAddPieceModalBody();
        restoreAddFormValues(savedForm);
      }
    });
  }

  document.getElementById('closet-add-pick-drive-btn')?.addEventListener('click', async () => {
    await openDriveImagePicker('garment');
  });

  document.getElementById('closet-add-autotag-btn')?.addEventListener('click', async () => {
    const src = ui.addDraft.useStudioCutout && ui.addDraft.cutoutDataUrl ? ui.addDraft.cutoutDataUrl : ui.addDraft.previewUrl;
    if (!src) return;
    const savedForm = captureAddFormValues();
    ui.addDraft.isTagging = true;
    ui.addDraft.statusText = 'Analyzing garment details with Gemini...';
    ui.addDraft.statusTone = 'info';
    renderAddPieceModalBody();
    restoreAddFormValues(savedForm);

    try {
      const compressed = await compressImageSourceToDataUrl(src, 768, 'image/jpeg', 0.84);
      const res = await fetch('/api/closet/auto-tag', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: compressed,
          mimeType: 'image/jpeg',
          filename: ui.addDraft.filename,
        }),
      });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload?.error || `Auto-tag failed (${res.status})`);

      ui.addDraft.isTagging = false;
      ui.addDraft.statusText = 'AI tags applied — review or tweak any field below.';
      ui.addDraft.statusTone = 'ok';
      renderAddPieceModalBody();
      restoreAddFormValues({
        name: payload.name || savedForm.name,
        category: payload.category || savedForm.category,
        season: payload.season || savedForm.season,
        color: payload.color || savedForm.color,
        occasion: payload.occasion || savedForm.occasion,
        material: payload.material || savedForm.material,
        notes: payload.notes || savedForm.notes,
      });
      playClosetSfx('select');
    } catch (err) {
      ui.addDraft.isTagging = false;
      ui.addDraft.statusText = err?.message || 'Unable to auto-tag image right now.';
      ui.addDraft.statusTone = 'error';
      renderAddPieceModalBody();
      restoreAddFormValues(savedForm);
    }
  });

  document.getElementById('closet-add-toggle-cutout-btn')?.addEventListener('click', async () => {
    const savedForm = captureAddFormValues();
    ui.addDraft.useStudioCutout = !ui.addDraft.useStudioCutout;
    if (ui.addDraft.useStudioCutout && ui.addDraft.rawDataUrl) {
      ui.addDraft.statusText = 'Generating studio flat-lay frame...';
      ui.addDraft.statusTone = 'info';
      renderAddPieceModalBody();
      restoreAddFormValues(savedForm);
      try {
        const res = await generateStudioCutout(ui.addDraft.rawDataUrl, {
          tolerance: ui.addDraft.cutoutTolerance,
          transparent: false,
        });
        ui.addDraft.cutoutDataUrl = res.dataUrl;
        ui.addDraft.cutoutBlob = res.blob;
        ui.addDraft.statusText = 'Studio cleanup applied. Adjust tolerance if needed.';
        ui.addDraft.statusTone = 'ok';
      } catch (err) {
        ui.addDraft.useStudioCutout = false;
        ui.addDraft.statusText = err?.message || 'Studio cleanup failed for this image.';
        ui.addDraft.statusTone = 'error';
      }
    }
    renderAddPieceModalBody();
    restoreAddFormValues(savedForm);
  });

  const slider = document.getElementById('closet-add-cutout-slider');
  if (slider) {
    slider.addEventListener('change', async () => {
      const savedForm = captureAddFormValues();
      ui.addDraft.cutoutTolerance = Number(slider.value) || 38;
      if (ui.addDraft.rawDataUrl && ui.addDraft.useStudioCutout) {
        try {
          const res = await generateStudioCutout(ui.addDraft.rawDataUrl, {
            tolerance: ui.addDraft.cutoutTolerance,
            transparent: false,
          });
          ui.addDraft.cutoutDataUrl = res.dataUrl;
          ui.addDraft.cutoutBlob = res.blob;
        } catch (_) {}
      }
      renderAddPieceModalBody();
      restoreAddFormValues(savedForm);
    });
  }

  document.getElementById('closet-add-piece-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const vals = captureAddFormValues();
    if (!vals.name.trim()) return;
    if (!ui.addDraft.previewUrl) {
      ui.addDraft.statusText = 'Please upload a photo or pick one from Google Drive first.';
      ui.addDraft.statusTone = 'warn';
      renderAddPieceModalBody();
      restoreAddFormValues(vals);
      return;
    }

    if (!isDriveConnected()) {
      const ok = await connectGoogleDriveInline();
      if (!ok) {
        ui.addDraft.statusText = 'Google Drive sign-in is needed so your garment photo stays safely in Drive.';
        ui.addDraft.statusTone = 'warn';
        renderAddPieceModalBody();
        restoreAddFormValues(vals);
        return;
      }
    }

    ui.addDraft.isSaving = true;
    ui.addDraft.statusText = 'Uploading photo to Structured AI Closet in Google Drive...';
    ui.addDraft.statusTone = 'info';
    renderAddPieceModalBody();
    restoreAddFormValues(vals);

    try {
      let driveFileId = null;
      let driveWebViewLink = '';

      if (ui.addDraft.sourceKind === 'drive-existing' && !ui.addDraft.useStudioCutout && ui.addDraft.existingDriveFile?.id) {
        driveFileId = ui.addDraft.existingDriveFile.id;
        driveWebViewLink = ui.addDraft.existingDriveFile.webViewLink || '';
      } else {
        let uploadBlob = ui.addDraft.useStudioCutout ? ui.addDraft.cutoutBlob : ui.addDraft.rawBlob;
        if (!uploadBlob) {
          const resp = await fetch(ui.addDraft.useStudioCutout ? ui.addDraft.cutoutDataUrl : ui.addDraft.previewUrl);
          uploadBlob = await resp.blob();
        }
        const safeSlug = vals.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'garment';
        const ext = (uploadBlob.type || '').includes('jpeg') ? 'jpg' : 'png';
        const uploaded = await window.GoogleIntegrations.uploadClosetImageToDrive({
          blob: uploadBlob,
          filename: `${safeSlug}-${Date.now()}.${ext}`,
          mimeType: uploadBlob.type || 'image/png',
          description: `AI Closet • ${vals.name.trim()} (${vals.category})`,
        });
        driveFileId = uploaded.id;
        driveWebViewLink = uploaded.webViewLink;
        ui.folderInfo = {
          id: uploaded.folderId,
          name: 'Structured AI Closet',
          webViewLink: uploaded.folderWebViewLink,
        };
      }

      const data = getClosetData();
      const newItem = {
        id: `closet-${Date.now()}`,
        name: vals.name.trim(),
        category: CLOSET_CATEGORIES.includes(vals.category) ? vals.category : 'Tops',
        color: vals.color.trim() || 'Neutral',
        season: CLOSET_SEASONS.includes(vals.season) ? vals.season : 'All',
        occasion: vals.occasion.trim() || 'Everyday',
        material: vals.material.trim(),
        notes: vals.notes.trim(),
        wearCount: 0,
        lastWornAt: null,
        createdAt: new Date().toISOString(),
        imageSource: 'drive',
        assetUrl: '',
        driveFileId,
        driveWebViewLink,
        hasStudioCutout: Boolean(ui.addDraft.useStudioCutout),
      };

      data.items.unshift(newItem);
      commitClosetData(data);
      playClosetSfx('create');
      closeAddPieceModal();
      notifyToast(`Saved "${newItem.name}" to Google Drive`, 'ok');
      renderClosetWorkspace();
    } catch (err) {
      console.error('Failed saving closet piece to Drive:', err);
      ui.addDraft.isSaving = false;
      ui.addDraft.statusText = err?.message || 'Unable to save photo to Google Drive.';
      ui.addDraft.statusTone = 'error';
      renderAddPieceModalBody();
      restoreAddFormValues(vals);
    }
  });
}

// ============================================================================
// GOOGLE DRIVE IMAGE PICKER MODAL (FOR GARMENTS & TRY-ON REFERENCE)
// ============================================================================
async function openDriveImagePicker(target = 'garment', onSelect = null) {
  if (!isDriveConnected()) {
    const ok = await connectGoogleDriveInline();
    if (!ok) return;
  }
  ui.drivePicker.open = true;
  ui.drivePicker.target = target;
  ui.drivePicker.onSelect = typeof onSelect === 'function' ? onSelect : null;
  ui.drivePicker.query = '';
  ui.drivePicker.error = '';
  ui.drivePicker.loading = true;
  ui.drivePicker.files = [];
  renderDriveImagePickerModal();
  await fetchDrivePickerImages('');
}

function closeDriveImagePicker() {
  ui.drivePicker.open = false;
  ui.drivePicker.onSelect = null;
  document.getElementById('ai-closet-drive-picker-modal')?.classList.add('hidden');
}

async function fetchDrivePickerImages(query) {
  ui.drivePicker.loading = true;
  ui.drivePicker.error = '';
  renderDriveImagePickerModal();
  try {
    const files = await window.GoogleIntegrations.listDriveImageFiles(query);
    ui.drivePicker.files = files;
  } catch (err) {
    ui.drivePicker.error = err?.message || 'Could not load Drive images.';
  } finally {
    ui.drivePicker.loading = false;
    renderDriveImagePickerModal();
  }
}

function renderDriveImagePickerModal() {
  const modal = document.getElementById('ai-closet-drive-picker-modal');
  const body = document.getElementById('ai-closet-drive-picker-body');
  if (!modal || !body) return;
  modal.classList.toggle('hidden', !ui.drivePicker.open);
  if (!ui.drivePicker.open) return;

  const listHtml = ui.drivePicker.loading
    ? `<p class="text-xs text-secondarytext text-center py-8">Loading photos from Google Drive...</p>`
    : ui.drivePicker.error
      ? `<p class="text-xs text-coral text-center py-6">${escapeHtml(ui.drivePicker.error)}</p>`
      : ui.drivePicker.files.length === 0
        ? `<p class="text-xs text-secondarytext text-center py-8">No image files matched in your Google Drive.</p>`
        : `
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-[340px] overflow-y-auto no-scrollbar pr-0.5">
            ${ui.drivePicker.files
              .map(
                (file) => `
                  <button
                    type="button"
                    data-pick-drive-img="${escapeHtml(file.id)}"
                    class="tactile-btn bg-cardbg border border-borderline hover:border-coral rounded-xl overflow-hidden text-left flex flex-col"
                  >
                    <div class="w-full aspect-square bg-pillbg flex items-center justify-center overflow-hidden">
                      ${
                        file.thumbnailLink
                          ? `<img src="${escapeHtml(file.thumbnailLink)}" alt="${escapeHtml(file.name)}" referrerpolicy="no-referrer" class="w-full h-full object-cover" onerror="this.style.display='none'" />`
                          : `<span class="text-[11px] text-secondarytext">Image</span>`
                      }
                    </div>
                    <div class="p-2 min-w-0">
                      <p class="text-[11px] font-semibold text-primarytext truncate">${escapeHtml(file.name)}</p>
                    </div>
                  </button>
                `
              )
              .join('')}
          </div>
        `;

  body.innerHTML = `
    <div class="space-y-3">
      <div class="flex gap-2">
        <input
          id="closet-drive-picker-search"
          type="search"
          value="${escapeHtml(ui.drivePicker.query)}"
          placeholder="Search Drive photos by filename..."
          class="flex-1 min-h-[40px] bg-cardbg border border-borderline focus:border-coral rounded-xl px-3 py-2 text-xs text-primarytext placeholder-mutedtext focus:outline-none"
        />
        <button type="button" id="closet-drive-picker-go" class="tactile-btn min-h-[40px] px-3.5 rounded-xl bg-pillbg border border-borderline hover:border-coral text-xs font-semibold text-primarytext">Search</button>
      </div>
      ${listHtml}
    </div>
  `;

  const searchInput = document.getElementById('closet-drive-picker-search');
  document.getElementById('closet-drive-picker-go')?.addEventListener('click', () => {
    ui.drivePicker.query = searchInput?.value || '';
    fetchDrivePickerImages(ui.drivePicker.query);
  });
  searchInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      ui.drivePicker.query = searchInput.value;
      fetchDrivePickerImages(ui.drivePicker.query);
    }
  });

  body.querySelectorAll('[data-pick-drive-img]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const fileId = btn.getAttribute('data-pick-drive-img');
      const file = ui.drivePicker.files.find((f) => f.id === fileId);
      if (!file) return;

      if (typeof ui.drivePicker.onSelect === 'function') {
        const cb = ui.drivePicker.onSelect;
        closeDriveImagePicker();
        await cb(file);
        return;
      }

      if (ui.drivePicker.target === 'tryon-ref') {
        closeDriveImagePicker();
        const data = getClosetData();
        data.tryOn.referencePhoto = {
          driveFileId: file.id,
          name: file.name || 'Reference Photo',
          mimeType: file.mimeType || 'image/jpeg',
          webViewLink: file.webViewLink || `https://drive.google.com/file/d/${encodeURIComponent(file.id)}/view`,
        };
        commitClosetData(data);
        await hydrateDriveFileId(file.id);
        notifyToast('Reference photo linked from Google Drive', 'ok');
        renderClosetWorkspace();
        return;
      }

      // Garment target
      const savedForm = captureAddFormValues();
      closeDriveImagePicker();
      ui.addDraft.statusText = 'Loading selected image from Google Drive...';
      ui.addDraft.statusTone = 'info';
      renderAddPieceModalBody();
      restoreAddFormValues(savedForm);
      try {
        const blob = await window.GoogleIntegrations.getClosetDriveImageBlob(file.id);
        const dataUrl = await blobToDataUrl(blob);
        ui.addDraft.rawBlob = blob;
        ui.addDraft.rawDataUrl = dataUrl;
        ui.addDraft.previewUrl = dataUrl;
        ui.addDraft.cutoutDataUrl = '';
        ui.addDraft.cutoutBlob = null;
        ui.addDraft.useStudioCutout = false;
        ui.addDraft.sourceKind = 'drive-existing';
        ui.addDraft.existingDriveFile = file;
        ui.addDraft.filename = file.name || '';
        ui.addDraft.statusText = `Linked "${file.name}" from Drive. Run AI Auto-Tag or Studio Cleanup if desired.`;
        ui.addDraft.statusTone = 'ok';
        renderAddPieceModalBody();
        restoreAddFormValues(savedForm);
      } catch (err) {
        ui.addDraft.statusText = err?.message || 'Unable to load Drive image.';
        ui.addDraft.statusTone = 'error';
        renderAddPieceModalBody();
        restoreAddFormValues(savedForm);
      }
    });
  });
}

// ============================================================================
// GARMENT DETAIL MODAL (EDIT, LOG WEAR, CUTOUT, LINKED OUTFITS, DELETE)
// ============================================================================
function openGarmentDetailModal(itemId) {
  ui.detailItemId = itemId;
  renderGarmentDetailModal();
}

function closeGarmentDetailModal() {
  ui.detailItemId = null;
  document.getElementById('ai-closet-detail-modal')?.classList.add('hidden');
}

function renderGarmentDetailModal() {
  const modal = document.getElementById('ai-closet-detail-modal');
  const body = document.getElementById('ai-closet-detail-body');
  if (!modal || !body) return;

  const data = getClosetData();
  const item = data.items.find((i) => String(i.id) === String(ui.detailItemId));
  if (!item) {
    modal.classList.add('hidden');
    return;
  }

  modal.classList.remove('hidden');
  const imgSrc = resolveItemImageSrc(item);
  const linkedOutfits = data.outfits.filter((o) => o.items.some((l) => String(l.itemId) === String(item.id)));

  body.innerHTML = `
    <div class="space-y-4">
      <div class="flex flex-col sm:flex-row gap-4">
        <div class="w-full sm:w-40 aspect-[3/4] rounded-2xl overflow-hidden bg-pillbg border border-borderline flex items-center justify-center flex-shrink-0">
          ${
            imgSrc
              ? `<img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(item.name)}" referrerpolicy="no-referrer" class="w-full h-full object-cover" />`
              : `<div class="flex flex-col items-center gap-2 p-4 text-center">${garmentFallbackSvg(item.category)}<span class="text-[11px] text-secondarytext">${item.imageSource === 'drive' ? 'Connect Drive to view' : escapeHtml(item.category)}</span></div>`
          }
        </div>
        <div class="flex-1 min-w-0 space-y-3">
          <div>
            <h3 class="font-display text-lg font-bold text-primarytext">${escapeHtml(item.name)}</h3>
            <p class="text-xs text-secondarytext mt-0.5">
              ${escapeHtml(item.category)} · ${escapeHtml(item.color)} · ${item.season === 'All' ? 'All-Season' : escapeHtml(item.season)} · <span class="tabular-nums">${item.wearCount} wears</span>
            </p>
          </div>

          <div class="flex flex-wrap gap-2">
            <button type="button" id="detail-log-wear-btn" class="tactile-btn min-h-[38px] px-3.5 py-1.5 rounded-xl bg-coral text-onaccent text-xs font-semibold whitespace-nowrap">+1 Wear</button>
            <button type="button" id="detail-style-canvas-btn" class="tactile-btn min-h-[38px] px-3.5 py-1.5 rounded-xl bg-cardbg border border-borderline hover:border-coral text-xs font-semibold text-primarytext whitespace-nowrap">Style on Canvas</button>
            ${
              imgSrc
                ? `<button type="button" id="detail-run-cutout-btn" ${ui.detailProcessing ? 'disabled' : ''} class="tactile-btn min-h-[38px] px-3.5 py-1.5 rounded-xl bg-cardbg border border-borderline hover:border-coral text-xs font-semibold text-primarytext whitespace-nowrap disabled:opacity-60">${ui.detailProcessing ? 'Cleaning...' : 'Studio Cutout'}</button>`
                : ''
            }
            ${
              item.driveWebViewLink
                ? `<a href="${escapeHtml(item.driveWebViewLink)}" target="_blank" rel="noopener noreferrer" class="tactile-btn min-h-[38px] px-3.5 py-1.5 rounded-xl bg-pillbg border border-borderline hover:border-coral text-xs font-semibold text-primarytext inline-flex items-center whitespace-nowrap">Open in Drive</a>`
                : ''
            }
          </div>

          <div class="space-y-1.5">
            <p class="text-[11px] font-semibold text-secondarytext">Included in outfits (${linkedOutfits.length})</p>
            ${
              linkedOutfits.length === 0
                ? `<p class="text-xs text-mutedtext">Not styled in any saved outfit yet.</p>`
                : `<div class="flex flex-wrap gap-1.5">${linkedOutfits
                    .map(
                      (o) =>
                        `<button type="button" data-detail-open-outfit="${escapeHtml(o.id)}" class="tactile-btn px-3 py-1.5 rounded-xl bg-cardbg border border-borderline hover:border-coral text-xs font-medium text-primarytext">${escapeHtml(o.name)}</button>`
                    )
                    .join('')}</div>`
            }
          </div>
        </div>
      </div>

      <form id="detail-edit-form" class="space-y-3 pt-2 border-t border-borderline">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div class="space-y-1">
            <label class="text-[11px] font-medium text-secondarytext">Name</label>
            <input id="detail-name" type="text" required value="${escapeHtml(item.name)}" class="w-full min-h-[40px] bg-cardbg border border-borderline focus:border-coral rounded-xl px-3 py-2 text-xs text-primarytext focus:outline-none" />
          </div>
          <div class="space-y-1">
            <label class="text-[11px] font-medium text-secondarytext">Category</label>
            <select id="detail-category" class="w-full min-h-[40px] bg-cardbg border border-borderline focus:border-coral rounded-xl px-3 py-2 text-xs text-primarytext focus:outline-none">
              ${CLOSET_CATEGORIES.map((c) => `<option value="${escapeHtml(c)}" ${item.category === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="grid grid-cols-3 gap-2">
          <div class="space-y-1">
            <label class="text-[11px] font-medium text-secondarytext">Color</label>
            <input id="detail-color" type="text" value="${escapeHtml(item.color)}" class="w-full min-h-[40px] bg-cardbg border border-borderline focus:border-coral rounded-xl px-3 py-2 text-xs text-primarytext focus:outline-none" />
          </div>
          <div class="space-y-1">
            <label class="text-[11px] font-medium text-secondarytext">Season</label>
            <select id="detail-season" class="w-full min-h-[40px] bg-cardbg border border-borderline focus:border-coral rounded-xl px-2.5 py-2 text-xs text-primarytext focus:outline-none">
              ${CLOSET_SEASONS.map((s) => `<option value="${escapeHtml(s)}" ${item.season === s ? 'selected' : ''}>${s === 'All' ? 'All-Season' : escapeHtml(s)}</option>`).join('')}
            </select>
          </div>
          <div class="space-y-1">
            <label class="text-[11px] font-medium text-secondarytext">Occasion</label>
            <input id="detail-occasion" type="text" value="${escapeHtml(item.occasion)}" class="w-full min-h-[40px] bg-cardbg border border-borderline focus:border-coral rounded-xl px-3 py-2 text-xs text-primarytext focus:outline-none" />
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div class="space-y-1">
            <label class="text-[11px] font-medium text-secondarytext">Material</label>
            <input id="detail-material" type="text" value="${escapeHtml(item.material)}" class="w-full min-h-[40px] bg-cardbg border border-borderline focus:border-coral rounded-xl px-3 py-2 text-xs text-primarytext focus:outline-none" />
          </div>
          <div class="space-y-1">
            <label class="text-[11px] font-medium text-secondarytext">Notes</label>
            <input id="detail-notes" type="text" value="${escapeHtml(item.notes)}" class="w-full min-h-[40px] bg-cardbg border border-borderline focus:border-coral rounded-xl px-3 py-2 text-xs text-primarytext focus:outline-none" />
          </div>
        </div>

        <div class="flex items-center justify-between gap-2 pt-1">
          <button type="button" id="detail-delete-btn" class="tactile-btn min-h-[42px] px-3.5 py-2 rounded-xl bg-pillbg border border-borderline hover:border-red-500/70 text-xs font-semibold text-red-400 whitespace-nowrap">Delete Piece</button>
          <button type="submit" class="tactile-btn min-h-[42px] px-5 py-2 rounded-xl bg-coral text-onaccent text-xs font-semibold whitespace-nowrap">Save Changes</button>
        </div>
      </form>
    </div>
  `;

  document.getElementById('detail-log-wear-btn')?.addEventListener('click', () => {
    logGarmentWear(item.id);
    renderGarmentDetailModal();
  });

  document.getElementById('detail-style-canvas-btn')?.addEventListener('click', () => {
    closeGarmentDetailModal();
    ui.activeTab = 'outfits';
    if (!ui.canvasLayers.some((l) => String(l.itemId) === String(item.id))) {
      addPieceToOutfitCanvas(item.id);
    }
    renderClosetWorkspace();
  });

  document.getElementById('detail-run-cutout-btn')?.addEventListener('click', async () => {
    if (!imgSrc) return;
    if (!isDriveConnected()) {
      const ok = await connectGoogleDriveInline();
      if (!ok) return;
    }
    ui.detailProcessing = true;
    renderGarmentDetailModal();
    try {
      const res = await generateStudioCutout(imgSrc, { tolerance: 38, transparent: false });
      const safeSlug = item.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'garment';
      const uploaded = await window.GoogleIntegrations.uploadClosetImageToDrive({
        blob: res.blob,
        filename: `${safeSlug}-studio-${Date.now()}.png`,
        mimeType: 'image/png',
        description: `AI Closet Studio Cutout • ${item.name}`,
      });
      const freshData = getClosetData();
      const target = freshData.items.find((x) => String(x.id) === String(item.id));
      if (target) {
        target.imageSource = 'drive';
        target.driveFileId = uploaded.id;
        target.driveWebViewLink = uploaded.webViewLink;
        target.hasStudioCutout = true;
        commitClosetData(freshData);
        transparentCutoutCache.delete(target.id);
      }
      notifyToast('Studio cutout saved to Google Drive', 'ok');
    } catch (err) {
      notifyToast(err?.message || 'Could not save studio cutout to Drive.', 'error');
    } finally {
      ui.detailProcessing = false;
      renderGarmentDetailModal();
      renderClosetWorkspace();
    }
  });

  body.querySelectorAll('[data-detail-open-outfit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const oid = btn.getAttribute('data-detail-open-outfit');
      closeGarmentDetailModal();
      loadOutfitOntoCanvas(oid);
      ui.activeTab = 'outfits';
      renderClosetWorkspace();
    });
  });

  document.getElementById('detail-edit-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const freshData = getClosetData();
    const target = freshData.items.find((x) => String(x.id) === String(item.id));
    if (!target) return;
    target.name = document.getElementById('detail-name')?.value.trim() || target.name;
    target.category = document.getElementById('detail-category')?.value || target.category;
    target.color = document.getElementById('detail-color')?.value.trim() || 'Neutral';
    target.season = document.getElementById('detail-season')?.value || 'All';
    target.occasion = document.getElementById('detail-occasion')?.value.trim() || 'Everyday';
    target.material = document.getElementById('detail-material')?.value.trim() || '';
    target.notes = document.getElementById('detail-notes')?.value.trim() || '';
    commitClosetData(freshData);
    playClosetSfx('select');
    notifyToast('Garment details updated', 'ok');
    closeGarmentDetailModal();
    renderClosetWorkspace();
  });

  document.getElementById('detail-delete-btn')?.addEventListener('click', () => {
    const removeLocalItem = () => {
      const freshData = getClosetData();
      freshData.items = freshData.items.filter((x) => String(x.id) !== String(item.id));
      freshData.outfits.forEach((o) => {
        o.items = o.items.filter((l) => String(l.itemId) !== String(item.id));
      });
      ui.canvasLayers = ui.canvasLayers.filter((l) => String(l.itemId) !== String(item.id));
      ui.tryOnLayers = ui.tryOnLayers.filter((l) => String(l.itemId) !== String(item.id));
      commitClosetData(freshData);
      playClosetSfx('delete');
      closeGarmentDetailModal();
      notifyToast(`Removed "${item.name}"`, 'info');
      renderClosetWorkspace();
    };

    if (item.imageSource === 'drive' && item.driveFileId && isDriveConnected()) {
      window.GoogleIntegrations.requestDeleteClosetDriveFile({
        fileId: item.driveFileId,
        label: item.name,
        onConfirmed: removeLocalItem,
        onError: (err) => notifyToast(`Drive delete failed: ${err?.message || 'Error'}`, 'error'),
      });
    } else {
      removeLocalItem();
    }
  });
}

// ============================================================================
// TAB 2: FREEFORM OUTFIT CANVAS + AI STYLIST + SAVED LOOKBOOK
// ============================================================================
function renderOutfitsTabHtml(data) {
  const itemsMap = new Map(data.items.map((i) => [String(i.id), i]));
  const selectedLayer =
    ui.selectedCanvasLayerIdx >= 0 && ui.selectedCanvasLayerIdx < ui.canvasLayers.length
      ? ui.canvasLayers[ui.selectedCanvasLayerIdx]
      : null;
  const selectedItem = selectedLayer ? itemsMap.get(String(selectedLayer.itemId)) : null;

  const canvasItemsHtml =
    ui.canvasLayers.length === 0
      ? `
        <div class="absolute inset-0 flex flex-col items-center justify-center p-6 text-center pointer-events-none select-none">
          <p class="font-display text-sm font-bold text-primarytext">Freeform Outfit Board</p>
          <p class="text-xs text-secondarytext max-w-[260px] mt-1">Tap garments from your closet strip below to drop, drag, resize, and layer a look.</p>
        </div>
      `
      : ui.canvasLayers
          .map((layer, idx) => {
            const item = itemsMap.get(String(layer.itemId));
            if (!item) return '';
            const rawSrc = resolveItemImageSrc(item);
            const displaySrc = transparentCutoutCache.get(item.id) || rawSrc;
            const isSelected = idx === ui.selectedCanvasLayerIdx;
            const baseWidthPx = Math.round(118 * (layer.scale || 0.92));

            return `
              <div
                data-canvas-layer-idx="${idx}"
                style="left:${layer.x}%; top:${layer.y}%; width:${baseWidthPx}px; z-index:${layer.zIndex || idx + 1}; transform:translate(-50%,-50%) rotate(${layer.rotation || 0}deg);"
                class="absolute touch-none select-none cursor-grab active:cursor-grabbing rounded-xl transition-shadow ${
                  isSelected ? 'ring-2 ring-coral shadow-lg' : 'hover:ring-1 hover:ring-borderline'
                }"
              >
                ${
                  displaySrc
                    ? `<img src="${escapeHtml(displaySrc)}" alt="${escapeHtml(item.name)}" draggable="false" referrerpolicy="no-referrer" class="w-full h-auto block pointer-events-none drop-shadow-md rounded-lg" />`
                    : `<div class="w-full aspect-[3/4] rounded-xl bg-pillbg border border-borderline flex flex-col items-center justify-center p-2 text-center pointer-events-none">${garmentFallbackSvg(item.category)}<span class="text-[10px] text-secondarytext mt-1 truncate max-w-full">${escapeHtml(item.name)}</span></div>`
                }
              </div>
            `;
          })
          .join('');

  const trayPiecesHtml = data.items
    .map((item) => {
      const placed = ui.canvasLayers.some((l) => String(l.itemId) === String(item.id));
      const imgSrc = resolveItemImageSrc(item);
      return `
        <button
          type="button"
          data-canvas-toggle-piece="${escapeHtml(item.id)}"
          class="tactile-btn w-20 flex-shrink-0 rounded-xl border p-1.5 text-left transition ${
            placed ? 'bg-coral/15 border-coral' : 'bg-cardbg border-borderline hover:border-coral/60'
          }"
        >
          <div class="w-full aspect-[3/4] rounded-lg overflow-hidden bg-pillbg flex items-center justify-center">
            ${
              imgSrc
                ? `<img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(item.name)}" referrerpolicy="no-referrer" class="w-full h-full object-cover" />`
                : garmentFallbackSvg(item.category)
            }
          </div>
          <p class="text-[10.5px] font-semibold text-primarytext truncate mt-1">${escapeHtml(item.name)}</p>
        </button>
      `;
    })
    .join('');

  const suggestionsHtml =
    ui.stylistSuggestions.length > 0
      ? `
        <div class="space-y-2.5 pt-1">
          ${ui.stylistSuggestions
            .map((s, sIdx) => {
              const thumbs = s.itemIds
                .map((id) => {
                  const it = itemsMap.get(String(id));
                  if (!it) return '';
                  const src = resolveItemImageSrc(it);
                  return `<div class="w-11 aspect-[3/4] rounded-lg overflow-hidden bg-pillbg border border-borderline flex items-center justify-center flex-shrink-0">${
                    src
                      ? `<img src="${escapeHtml(src)}" alt="${escapeHtml(it.name)}" referrerpolicy="no-referrer" class="w-full h-full object-cover" />`
                      : garmentFallbackSvg(it.category)
                  }</div>`;
                })
                .join('');

              return `
                <div class="bg-sheetbg border border-borderline rounded-2xl p-3 space-y-2">
                  <div class="flex items-start justify-between gap-2">
                    <div class="min-w-0">
                      <p class="font-display text-sm font-bold text-primarytext">${escapeHtml(s.title)}</p>
                      <p class="text-[11px] text-secondarytext">${escapeHtml(s.season)} · ${escapeHtml(s.occasion)} · ${s.itemIds.length} pieces</p>
                    </div>
                  </div>
                  <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar">${thumbs}</div>
                  <p class="text-xs text-primarytext leading-relaxed">${escapeHtml(s.rationale)}</p>
                  ${s.stylingTip ? `<p class="text-[11px] text-secondarytext">Tip: ${escapeHtml(s.stylingTip)}</p>` : ''}
                  <div class="flex items-center gap-2 pt-1">
                    <button type="button" data-stylist-load-canvas="${sIdx}" class="tactile-btn min-h-[36px] px-3 py-1.5 rounded-xl bg-coral text-onaccent text-xs font-semibold whitespace-nowrap">Load on Canvas</button>
                    <button type="button" data-stylist-tryon="${sIdx}" class="tactile-btn min-h-[36px] px-3 py-1.5 rounded-xl bg-cardbg border border-borderline hover:border-coral text-xs font-semibold text-primarytext whitespace-nowrap">Open in Try-On</button>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      `
      : '';

  const lookbookHtml =
    data.outfits.length === 0
      ? `<p class="text-xs text-secondarytext text-center py-6 bg-cardbg border border-borderline rounded-2xl">Save a look from the canvas above to start your Lookbook.</p>`
      : `
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          ${data.outfits
            .map((outfit) => {
              const miniLayers = outfit.items
                .map((l) => {
                  const it = itemsMap.get(String(l.itemId));
                  if (!it) return '';
                  const src = transparentCutoutCache.get(it.id) || resolveItemImageSrc(it);
                  const wPct = Math.round(32 * (l.scale || 0.9));
                  return src
                    ? `<img src="${escapeHtml(src)}" alt="${escapeHtml(it.name)}" referrerpolicy="no-referrer" style="left:${l.x}%; top:${l.y}%; width:${wPct}%; z-index:${l.zIndex || 1}; transform:translate(-50%,-50%) rotate(${l.rotation || 0}deg);" class="absolute h-auto pointer-events-none drop-shadow-sm rounded" />`
                    : '';
                })
                .join('');

              return `
                <article class="bg-cardbg border border-borderline rounded-2xl overflow-hidden flex flex-col">
                  <div class="relative w-full aspect-[4/3] bg-sheetbg border-b border-borderline overflow-hidden" style="background-image: radial-gradient(circle, rgb(var(--color-borderline)) 1px, transparent 1.2px); background-size: 16px 16px;">
                    ${miniLayers || `<div class="absolute inset-0 flex items-center justify-center text-xs text-mutedtext">Empty look</div>`}
                  </div>
                  <div class="p-3 space-y-2.5 flex-1 flex flex-col justify-between">
                    <div>
                      <h4 class="font-display text-sm font-bold text-primarytext truncate">${escapeHtml(outfit.name)}</h4>
                      <p class="text-[11px] text-secondarytext mt-0.5 tabular-nums">${escapeHtml(outfit.season)} · ${escapeHtml(outfit.occasion)} · ${outfit.items.length} pieces · ${outfit.wearCount} wears</p>
                    </div>
                    <div class="flex items-center gap-1.5 flex-wrap pt-1 border-t border-borderline/60">
                      <button type="button" data-lookbook-edit="${escapeHtml(outfit.id)}" class="tactile-btn min-h-[34px] px-2.5 py-1 rounded-lg bg-pillbg hover:border-coral border border-borderline text-[11px] font-semibold text-primarytext whitespace-nowrap">Canvas</button>
                      <button type="button" data-lookbook-tryon="${escapeHtml(outfit.id)}" class="tactile-btn min-h-[34px] px-2.5 py-1 rounded-lg bg-coral text-onaccent text-[11px] font-semibold whitespace-nowrap">Try On</button>
                      <button type="button" data-lookbook-wear="${escapeHtml(outfit.id)}" class="tactile-btn min-h-[34px] px-2.5 py-1 rounded-lg bg-pillbg border border-borderline text-[11px] font-semibold text-primarytext whitespace-nowrap">+1 Wear</button>
                      <button type="button" data-lookbook-delete="${escapeHtml(outfit.id)}" class="tactile-btn min-h-[34px] px-2 py-1 rounded-lg text-[11px] font-medium text-secondarytext hover:text-red-400 ml-auto whitespace-nowrap">Delete</button>
                    </div>
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>
      `;

  return `
    <div class="space-y-4">
      <!-- Freeform Canvas Board -->
      <section class="bg-cardbg border border-borderline rounded-[24px] p-3.5 space-y-3">
        <div class="flex items-center justify-between gap-2">
          <div>
            <h3 class="font-display text-sm font-bold text-primarytext">${ui.editingOutfitId ? 'Editing Outfit' : 'Outfit Canvas'}</h3>
            <p class="text-[11px] text-secondarytext tabular-nums">${ui.canvasLayers.length} pieces placed · drag to arrange</p>
          </div>
          <div class="flex items-center gap-1.5">
            <button type="button" id="canvas-clear-btn" class="tactile-btn min-h-[36px] px-3 py-1.5 rounded-xl bg-pillbg border border-borderline text-xs font-medium text-secondarytext hover:text-primarytext whitespace-nowrap">Clear</button>
            <button type="button" id="canvas-send-tryon-btn" class="tactile-btn min-h-[36px] px-3 py-1.5 rounded-xl bg-pillbg border border-borderline hover:border-coral text-xs font-semibold text-primarytext whitespace-nowrap">Try On</button>
          </div>
        </div>

        <div
          id="ai-closet-outfit-stage"
          class="relative w-full min-h-[320px] sm:min-h-[370px] rounded-2xl bg-sheetbg border border-borderline overflow-hidden"
          style="background-image: radial-gradient(circle, rgb(var(--color-borderline)) 1.1px, transparent 1.3px); background-size: 18px 18px;"
        >
          ${canvasItemsHtml}
        </div>

        ${
          selectedLayer && selectedItem
            ? `
              <div class="bg-sheetbg border border-borderline rounded-2xl p-2.5 space-y-2">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-xs font-semibold text-primarytext truncate">${escapeHtml(selectedItem.name)}</span>
                  <div class="flex items-center gap-1 flex-shrink-0">
                    <button type="button" data-canvas-ctrl="rotate-left" class="tactile-btn min-h-[32px] px-2 rounded-lg bg-cardbg border border-borderline text-[11px] font-semibold text-primarytext" title="Rotate left">-15°</button>
                    <button type="button" data-canvas-ctrl="rotate-right" class="tactile-btn min-h-[32px] px-2 rounded-lg bg-cardbg border border-borderline text-[11px] font-semibold text-primarytext" title="Rotate right">+15°</button>
                    <button type="button" data-canvas-ctrl="back" class="tactile-btn min-h-[32px] px-2 rounded-lg bg-cardbg border border-borderline text-[11px] font-semibold text-primarytext">Back</button>
                    <button type="button" data-canvas-ctrl="front" class="tactile-btn min-h-[32px] px-2 rounded-lg bg-cardbg border border-borderline text-[11px] font-semibold text-primarytext">Front</button>
                    <button type="button" data-canvas-ctrl="remove" class="tactile-btn min-h-[32px] px-2 rounded-lg bg-cardbg border border-borderline text-[11px] font-semibold text-red-400">Remove</button>
                  </div>
                </div>
                <div class="flex items-center gap-2.5">
                  <span class="text-[11px] text-secondarytext whitespace-nowrap">Size</span>
                  <input id="canvas-scale-slider" type="range" min="0.48" max="1.65" step="0.04" value="${selectedLayer.scale || 0.92}" class="flex-1 accent-coral" />
                  <span class="text-[11px] text-primarytext tabular-nums w-9 text-right">${Math.round((selectedLayer.scale || 0.92) * 100)}%</span>
                </div>
              </div>
            `
            : ''
        }

        <!-- Closet Picker Tray -->
        <div class="space-y-2">
          <div class="flex items-center justify-between">
            <span class="text-[11px] font-semibold text-secondarytext">Tap pieces to place or remove</span>
            <button type="button" id="canvas-toggle-tray-btn" class="text-[11px] font-medium text-coral">${ui.closetTrayOpen ? 'Hide tray' : 'Show tray'}</button>
          </div>
          ${
            ui.closetTrayOpen
              ? `<div class="flex items-stretch gap-2 overflow-x-auto no-scrollbar pb-1">${trayPiecesHtml}</div>`
              : ''
          }
        </div>

        <!-- Save Outfit Bar -->
        <form id="canvas-save-outfit-form" class="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-2 border-t border-borderline/70">
          <input
            id="canvas-outfit-name"
            type="text"
            required
            value="${escapeHtml(ui.outfitNameInput)}"
            placeholder="Name this outfit..."
            class="sm:col-span-5 min-h-[42px] bg-sheetbg border border-borderline focus:border-coral rounded-xl px-3 py-2 text-xs text-primarytext placeholder-mutedtext focus:outline-none"
          />
          <select id="canvas-outfit-season" class="sm:col-span-2 min-h-[42px] bg-sheetbg border border-borderline focus:border-coral rounded-xl px-2.5 py-2 text-xs text-primarytext focus:outline-none">
            ${CLOSET_SEASONS.map((s) => `<option value="${escapeHtml(s)}" ${ui.outfitSeasonInput === s ? 'selected' : ''}>${s === 'All' ? 'All-Season' : escapeHtml(s)}</option>`).join('')}
          </select>
          <input
            id="canvas-outfit-occasion"
            type="text"
            value="${escapeHtml(ui.outfitOccasionInput)}"
            placeholder="Occasion"
            class="sm:col-span-3 min-h-[42px] bg-sheetbg border border-borderline focus:border-coral rounded-xl px-3 py-2 text-xs text-primarytext placeholder-mutedtext focus:outline-none"
          />
          <button type="submit" class="sm:col-span-2 tactile-btn min-h-[42px] px-3 py-2 rounded-xl bg-coral text-onaccent text-xs font-semibold whitespace-nowrap">${ui.editingOutfitId ? 'Update' : 'Save Look'}</button>
        </form>
      </section>

      <!-- AI Outfit Stylist -->
      <section class="bg-cardbg border border-borderline rounded-[24px] p-3.5 space-y-3">
        <div>
          <h3 class="font-display text-sm font-bold text-primarytext">AI Outfit Stylist</h3>
          <p class="text-[11px] text-secondarytext">Describe your plans, weather, or mood to generate combinations strictly from your closet.</p>
        </div>
        <form id="closet-stylist-form" class="flex flex-col sm:flex-row gap-2">
          <input
            id="closet-stylist-prompt"
            type="text"
            value="${escapeHtml(ui.stylistPrompt)}"
            placeholder="e.g. Rainy architecture studio day, smart casual coffee"
            class="flex-1 min-h-[42px] bg-sheetbg border border-borderline focus:border-coral rounded-xl px-3.5 py-2 text-xs text-primarytext placeholder-mutedtext focus:outline-none"
          />
          <button
            type="submit"
            ${ui.stylistLoading ? 'disabled' : ''}
            class="tactile-btn min-h-[42px] px-4 py-2 rounded-xl bg-coral text-onaccent text-xs font-semibold whitespace-nowrap shrink-0 disabled:opacity-60"
          >${ui.stylistLoading ? 'Styling...' : 'Suggest Outfits'}</button>
        </form>
        ${ui.stylistError ? `<p class="text-xs text-coral">${escapeHtml(ui.stylistError)}</p>` : ''}
        ${suggestionsHtml}
      </section>

      <!-- Saved Lookbook -->
      <section class="space-y-2.5">
        <div class="flex items-center justify-between">
          <h3 class="font-display text-sm font-bold text-primarytext">Saved Lookbook</h3>
          <span class="text-xs text-secondarytext tabular-nums">${data.outfits.length} saved</span>
        </div>
        ${lookbookHtml}
      </section>
    </div>
  `;
}

function addPieceToOutfitCanvas(itemId) {
  const data = getClosetData();
  const itemsMap = new Map(data.items.map((i) => [String(i.id), i]));
  const existingIdx = ui.canvasLayers.findIndex((l) => String(l.itemId) === String(itemId));
  if (existingIdx >= 0) {
    ui.canvasLayers.splice(existingIdx, 1);
    ui.selectedCanvasLayerIdx = -1;
    return;
  }
  const [suggested] = buildSuggestedCanvasLayout([itemId], itemsMap);
  const maxZ = ui.canvasLayers.reduce((m, l) => Math.max(m, l.zIndex || 1), 0);
  suggested.zIndex = maxZ + 1;
  ui.canvasLayers.push(suggested);
  ui.selectedCanvasLayerIdx = ui.canvasLayers.length - 1;
}

function loadOutfitOntoCanvas(outfitId) {
  const data = getClosetData();
  const outfit = data.outfits.find((o) => String(o.id) === String(outfitId));
  if (!outfit) return;
  ui.editingOutfitId = outfit.id;
  ui.outfitNameInput = outfit.name;
  ui.outfitSeasonInput = outfit.season || 'All';
  ui.outfitOccasionInput = outfit.occasion || 'Smart Casual';
  ui.canvasLayers = outfit.items.map((l) => ({ ...l }));
  ui.selectedCanvasLayerIdx = -1;
}

async function hydrateCanvasTransparentLayers() {
  const data = getClosetData();
  const itemsMap = new Map(data.items.map((i) => [String(i.id), i]));
  const idsNeeded = new Set([
    ...ui.canvasLayers.map((l) => String(l.itemId)),
    ...data.outfits.flatMap((o) => o.items.map((l) => String(l.itemId))),
  ]);

  let changed = false;
  for (const id of idsNeeded) {
    if (transparentCutoutCache.has(id)) continue;
    const item = itemsMap.get(id);
    if (!item) continue;
    const src = resolveItemImageSrc(item);
    if (!src) continue;
    await getTransparentLayerUrl(id, src);
    changed = true;
  }
  if (changed && ui.activeTab === 'outfits') {
    renderClosetWorkspace();
  }
}

function bindOutfitsTabEvents() {
  const stage = document.getElementById('ai-closet-outfit-stage');
  if (stage) {
    stage.addEventListener('pointerdown', (e) => {
      const layerEl = e.target.closest('[data-canvas-layer-idx]');
      if (!layerEl) {
        if (ui.selectedCanvasLayerIdx !== -1) {
          ui.selectedCanvasLayerIdx = -1;
          renderClosetWorkspace();
        }
        return;
      }
      e.preventDefault();
      const idx = Number(layerEl.getAttribute('data-canvas-layer-idx'));
      if (!Number.isInteger(idx) || !ui.canvasLayers[idx]) return;

      ui.selectedCanvasLayerIdx = idx;
      const rect = stage.getBoundingClientRect();
      const startX = e.clientX;
      const startY = e.clientY;
      const origX = ui.canvasLayers[idx].x;
      const origY = ui.canvasLayers[idx].y;
      let moved = false;

      layerEl.setPointerCapture(e.pointerId);

      const onMove = (me) => {
        const dxPct = ((me.clientX - startX) / Math.max(1, rect.width)) * 100;
        const dyPct = ((me.clientY - startY) / Math.max(1, rect.height)) * 100;
        if (Math.abs(me.clientX - startX) > 2 || Math.abs(me.clientY - startY) > 2) moved = true;
        ui.canvasLayers[idx].x = clampNum(origX + dxPct, 8, 92, origX);
        ui.canvasLayers[idx].y = clampNum(origY + dyPct, 8, 92, origY);
        layerEl.style.left = `${ui.canvasLayers[idx].x}%`;
        layerEl.style.top = `${ui.canvasLayers[idx].y}%`;
      };

      const onUp = () => {
        layerEl.removeEventListener('pointermove', onMove);
        layerEl.removeEventListener('pointerup', onUp);
        layerEl.removeEventListener('pointercancel', onUp);
        if (!moved || ui.selectedCanvasLayerIdx === idx) {
          renderClosetWorkspace();
        }
      };

      layerEl.addEventListener('pointermove', onMove);
      layerEl.addEventListener('pointerup', onUp);
      layerEl.addEventListener('pointercancel', onUp);
    });
  }

  document.querySelectorAll('[data-canvas-toggle-piece]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-canvas-toggle-piece');
      addPieceToOutfitCanvas(id);
      playClosetSfx('tick');
      renderClosetWorkspace();
    });
  });

  document.getElementById('canvas-toggle-tray-btn')?.addEventListener('click', () => {
    ui.closetTrayOpen = !ui.closetTrayOpen;
    renderClosetWorkspace();
  });

  document.getElementById('canvas-clear-btn')?.addEventListener('click', () => {
    ui.canvasLayers = [];
    ui.selectedCanvasLayerIdx = -1;
    ui.editingOutfitId = null;
    ui.outfitNameInput = '';
    playClosetSfx('tick');
    renderClosetWorkspace();
  });

  document.getElementById('canvas-send-tryon-btn')?.addEventListener('click', () => {
    if (ui.canvasLayers.length === 0) {
      notifyToast('Place at least one piece on the canvas first.', 'warn');
      return;
    }
    const itemIds = ui.canvasLayers.map((l) => String(l.itemId));
    openPiecesInTryOn(itemIds, ui.outfitNameInput || 'Canvas Look', ui.editingOutfitId);
  });

  document.getElementById('canvas-scale-slider')?.addEventListener('input', (e) => {
    const layer = ui.canvasLayers[ui.selectedCanvasLayerIdx];
    if (!layer) return;
    layer.scale = Number(e.target.value) || 0.92;
    const layerEl = document.querySelector(`[data-canvas-layer-idx="${ui.selectedCanvasLayerIdx}"]`);
    if (layerEl) {
      layerEl.style.width = `${Math.round(118 * layer.scale)}px`;
    }
  });

  document.querySelectorAll('[data-canvas-ctrl]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const layer = ui.canvasLayers[ui.selectedCanvasLayerIdx];
      if (!layer) return;
      const action = btn.getAttribute('data-canvas-ctrl');
      if (action === 'rotate-left') layer.rotation = clampNum((layer.rotation || 0) - 15, -45, 45, 0);
      else if (action === 'rotate-right') layer.rotation = clampNum((layer.rotation || 0) + 15, -45, 45, 0);
      else if (action === 'front') {
        const maxZ = ui.canvasLayers.reduce((m, l) => Math.max(m, l.zIndex || 1), 1);
        layer.zIndex = maxZ + 1;
      } else if (action === 'back') {
        const minZ = ui.canvasLayers.reduce((m, l) => Math.min(m, l.zIndex || 1), 1);
        layer.zIndex = Math.max(1, minZ - 1);
      } else if (action === 'remove') {
        ui.canvasLayers.splice(ui.selectedCanvasLayerIdx, 1);
        ui.selectedCanvasLayerIdx = -1;
      }
      playClosetSfx('tick');
      renderClosetWorkspace();
    });
  });

  document.getElementById('canvas-outfit-name')?.addEventListener('input', (e) => {
    ui.outfitNameInput = e.target.value;
  });
  document.getElementById('canvas-outfit-season')?.addEventListener('change', (e) => {
    ui.outfitSeasonInput = e.target.value;
  });
  document.getElementById('canvas-outfit-occasion')?.addEventListener('input', (e) => {
    ui.outfitOccasionInput = e.target.value;
  });

  document.getElementById('canvas-save-outfit-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = ui.outfitNameInput.trim();
    if (!name) return;
    if (ui.canvasLayers.length === 0) {
      notifyToast('Add at least one piece to the canvas before saving.', 'warn');
      return;
    }

    const data = getClosetData();
    if (ui.editingOutfitId) {
      const target = data.outfits.find((o) => String(o.id) === String(ui.editingOutfitId));
      if (target) {
        target.name = name;
        target.season = ui.outfitSeasonInput || 'All';
        target.occasion = ui.outfitOccasionInput.trim() || 'Everyday';
        target.items = ui.canvasLayers.map((l) => ({ ...l }));
      }
      notifyToast(`Updated "${name}"`, 'ok');
    } else {
      data.outfits.unshift({
        id: `outfit-${Date.now()}`,
        name,
        season: ui.outfitSeasonInput || 'All',
        occasion: ui.outfitOccasionInput.trim() || 'Everyday',
        notes: '',
        wearCount: 0,
        createdAt: new Date().toISOString(),
        items: ui.canvasLayers.map((l) => ({ ...l })),
      });
      notifyToast(`Saved "${name}" to Lookbook`, 'ok');
    }
    commitClosetData(data);
    playClosetSfx('create');
    ui.editingOutfitId = null;
    ui.outfitNameInput = '';
    renderClosetWorkspace();
  });

  document.getElementById('closet-stylist-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    ui.stylistPrompt = document.getElementById('closet-stylist-prompt')?.value.trim() || '';
    const data = getClosetData();
    if (data.items.length < 2) {
      ui.stylistError = 'Add at least 2 garments to your closet for outfit recommendations.';
      renderClosetWorkspace();
      return;
    }

    ui.stylistLoading = true;
    ui.stylistError = '';
    renderClosetWorkspace();

    try {
      const res = await fetch('/api/closet/suggest-outfits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: ui.stylistPrompt,
          season: ui.outfitSeasonInput,
          occasion: ui.outfitOccasionInput,
          items: data.items.map((i) => ({
            id: i.id,
            name: i.name,
            category: i.category,
            color: i.color,
            season: i.season,
            occasion: i.occasion,
            material: i.material,
          })),
        }),
      });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload?.error || `Stylist request failed (${res.status})`);
      ui.stylistSuggestions = Array.isArray(payload.suggestions) ? payload.suggestions : [];
      if (ui.stylistSuggestions.length === 0) {
        ui.stylistError = 'No matching combinations returned. Try broadening your request.';
      } else {
        playClosetSfx('select');
      }
    } catch (err) {
      ui.stylistError = err?.message || 'Unable to reach AI Stylist right now.';
    } finally {
      ui.stylistLoading = false;
      renderClosetWorkspace();
    }
  });

  document.querySelectorAll('[data-stylist-load-canvas]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-stylist-load-canvas'));
      const s = ui.stylistSuggestions[idx];
      if (!s) return;
      const data = getClosetData();
      const itemsMap = new Map(data.items.map((i) => [String(i.id), i]));
      ui.editingOutfitId = null;
      ui.outfitNameInput = s.title;
      ui.outfitSeasonInput = s.season || 'All';
      ui.outfitOccasionInput = s.occasion || 'Everyday';
      ui.canvasLayers = buildSuggestedCanvasLayout(s.itemIds, itemsMap);
      ui.selectedCanvasLayerIdx = -1;
      playClosetSfx('select');
      notifyToast(`Loaded "${s.title}" onto canvas`, 'ok');
      renderClosetWorkspace();
    });
  });

  document.querySelectorAll('[data-stylist-tryon]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-stylist-tryon'));
      const s = ui.stylistSuggestions[idx];
      if (!s) return;
      openPiecesInTryOn(s.itemIds, s.title, null);
    });
  });

  document.querySelectorAll('[data-lookbook-edit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-lookbook-edit');
      loadOutfitOntoCanvas(id);
      playClosetSfx('tick');
      renderClosetWorkspace();
      document.getElementById('ai-closet-outfit-stage')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });

  document.querySelectorAll('[data-lookbook-tryon]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-lookbook-tryon');
      const data = getClosetData();
      const outfit = data.outfits.find((o) => String(o.id) === String(id));
      if (!outfit) return;
      openPiecesInTryOn(
        outfit.items.map((l) => String(l.itemId)),
        outfit.name,
        outfit.id
      );
    });
  });

  document.querySelectorAll('[data-lookbook-wear]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-lookbook-wear');
      const data = getClosetData();
      const outfit = data.outfits.find((o) => String(o.id) === String(id));
      if (!outfit) return;
      outfit.wearCount = (Number(outfit.wearCount) || 0) + 1;
      outfit.items.forEach((l) => {
        const piece = data.items.find((i) => String(i.id) === String(l.itemId));
        if (piece) {
          piece.wearCount = (Number(piece.wearCount) || 0) + 1;
          piece.lastWornAt = new Date().toISOString();
        }
      });
      commitClosetData(data);
      playClosetSfx('select');
      notifyToast(`Logged wear for "${outfit.name}" & all pieces`, 'ok');
      renderClosetWorkspace();
    });
  });

  document.querySelectorAll('[data-lookbook-delete]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-lookbook-delete');
      const data = getClosetData();
      data.outfits = data.outfits.filter((o) => String(o.id) !== String(id));
      if (String(ui.editingOutfitId) === String(id)) {
        ui.editingOutfitId = null;
      }
      commitClosetData(data);
      playClosetSfx('delete');
      renderClosetWorkspace();
    });
  });
}

// ============================================================================
// TAB 3: VIRTUAL TRY-ON FITTING STUDIO + AI FIT CHECK + DRIVE HISTORY
// ============================================================================
function openPiecesInTryOn(itemIds, outfitName = '', outfitId = null) {
  const data = getClosetData();
  const itemsMap = new Map(data.items.map((i) => [String(i.id), i]));
  ui.activeTab = 'tryon';
  ui.tryOnActiveOutfitId = outfitId;
  ui.tryOnActiveOutfitName = outfitName;
  ui.tryOnLayers = buildTryOnDefaultLayout(itemIds, itemsMap);
  ui.selectedTryOnLayerIdx = ui.tryOnLayers.length > 0 ? 0 : -1;
  ui.tryOnFeedback = null;
  ui.tryOnFeedbackError = '';
  playClosetSfx('select');
  renderClosetWorkspace();
}

function renderTryOnTabHtml(data, connected) {
  const itemsMap = new Map(data.items.map((i) => [String(i.id), i]));
  const refPhoto = data.tryOn?.referencePhoto || null;
  const refUrl = refPhoto?.driveFileId ? resolveDriveFileSrc(refPhoto.driveFileId) : '';

  const selectedLayer =
    ui.selectedTryOnLayerIdx >= 0 && ui.selectedTryOnLayerIdx < ui.tryOnLayers.length
      ? ui.tryOnLayers[ui.selectedTryOnLayerIdx]
      : null;
  const selectedItem = selectedLayer ? itemsMap.get(String(selectedLayer.itemId)) : null;

  const tryOnLayersHtml = ui.tryOnLayers
    .map((layer, idx) => {
      const item = itemsMap.get(String(layer.itemId));
      if (!item) return '';
      const rawSrc = resolveItemImageSrc(item);
      const displaySrc = transparentCutoutCache.get(item.id) || rawSrc;
      const isSelected = idx === ui.selectedTryOnLayerIdx;
      const wPx = Math.round(132 * (layer.scale || 0.95));

      return `
        <div
          data-tryon-layer-idx="${idx}"
          style="left:${layer.x}%; top:${layer.y}%; width:${wPx}px; opacity:${layer.opacity ?? 0.94}; z-index:${layer.zIndex || idx + 1}; transform:translate(-50%,-50%) rotate(${layer.rotation || 0}deg);"
          class="absolute touch-none select-none cursor-grab active:cursor-grabbing rounded-xl ${
            isSelected ? 'ring-2 ring-coral' : 'hover:ring-1 hover:ring-borderline'
          }"
        >
          ${
            displaySrc
              ? `<img src="${escapeHtml(displaySrc)}" alt="${escapeHtml(item.name)}" draggable="false" referrerpolicy="no-referrer" class="w-full h-auto block pointer-events-none drop-shadow-md rounded-lg" />`
              : `<div class="w-full aspect-[3/4] rounded-xl bg-pillbg/90 border border-borderline flex items-center justify-center p-2 pointer-events-none">${garmentFallbackSvg(item.category)}</div>`
          }
        </div>
      `;
    })
    .join('');

  const selectorBody =
    ui.tryOnMode === 'outfits'
      ? data.outfits.length === 0
        ? `<p class="text-xs text-secondarytext py-2">No saved outfits yet. Switch to Pick Pieces to select individual garments.</p>`
        : `<div class="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">${data.outfits
            .map((o) => {
              const active = String(ui.tryOnActiveOutfitId) === String(o.id);
              return `
                <button
                  type="button"
                  data-tryon-select-outfit="${escapeHtml(o.id)}"
                  class="tactile-btn min-h-[38px] px-3.5 py-2 rounded-xl border text-xs whitespace-nowrap shrink-0 transition ${
                    active
                      ? 'bg-coral text-onaccent border-coral font-semibold'
                      : 'bg-sheetbg border-borderline text-primarytext hover:border-coral font-medium'
                  }"
                >${escapeHtml(o.name)} · ${o.items.length}</button>
              `;
            })
            .join('')}</div>`
      : `<div class="flex items-stretch gap-2 overflow-x-auto no-scrollbar pb-1">${data.items
          .map((item) => {
            const placed = ui.tryOnLayers.some((l) => String(l.itemId) === String(item.id));
            const src = resolveItemImageSrc(item);
            return `
              <button
                type="button"
                data-tryon-toggle-piece="${escapeHtml(item.id)}"
                class="tactile-btn w-18 flex-shrink-0 rounded-xl border p-1.5 text-left transition ${
                  placed ? 'bg-coral/15 border-coral' : 'bg-sheetbg border-borderline hover:border-coral/60'
                }"
              >
                <div class="w-14 aspect-[3/4] rounded-lg overflow-hidden bg-pillbg flex items-center justify-center">
                  ${src ? `<img src="${escapeHtml(src)}" alt="${escapeHtml(item.name)}" referrerpolicy="no-referrer" class="w-full h-full object-cover" />` : garmentFallbackSvg(item.category)}
                </div>
                <p class="text-[10px] font-semibold text-primarytext truncate mt-1 max-w-[56px]">${escapeHtml(item.name)}</p>
              </button>
            `;
          })
          .join('')}</div>`;

  const feedbackHtml = ui.tryOnFeedback
    ? `
      <div class="bg-sheetbg border border-borderline rounded-2xl p-3.5 space-y-2">
        <div class="flex items-center justify-between gap-2">
          <h4 class="font-display text-sm font-bold text-primarytext">${escapeHtml(ui.tryOnFeedback.headline)}</h4>
          <span class="text-[11px] font-medium text-coral whitespace-nowrap">${escapeHtml(ui.tryOnFeedback.occasionVerdict)}</span>
        </div>
        <p class="text-xs text-primarytext leading-relaxed"><span class="text-secondarytext font-medium">Palette:</span> ${escapeHtml(ui.tryOnFeedback.colorHarmony)}</p>
        <p class="text-xs text-primarytext leading-relaxed"><span class="text-secondarytext font-medium">Proportion:</span> ${escapeHtml(ui.tryOnFeedback.silhouetteNotes)}</p>
        ${
          ui.tryOnFeedback.pairingSuggestions?.length
            ? `<ul class="space-y-1 pt-1 border-t border-borderline/60">${ui.tryOnFeedback.pairingSuggestions
                .map((tip) => `<li class="text-xs text-secondarytext">· ${escapeHtml(tip)}</li>`)
                .join('')}</ul>`
            : ''
        }
      </div>
    `
    : '';

  const historyList = data.tryOn?.history || [];
  const historyHtml =
    historyList.length === 0
      ? `<p class="text-xs text-secondarytext text-center py-6 bg-cardbg border border-borderline rounded-2xl">Saved Try-On looks will appear here and stay backed up in your Structured AI Closet Drive folder.</p>`
      : `
        <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
          ${historyList
            .map((entry) => {
              const url = resolveDriveFileSrc(entry.driveFileId);
              const dateLabel = new Date(entry.createdAt).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
              });
              return `
                <article class="bg-cardbg border border-borderline rounded-2xl overflow-hidden flex flex-col">
                  <button
                    type="button"
                    data-tryon-open-history="${escapeHtml(entry.id)}"
                    class="w-full aspect-[3/4] bg-pillbg flex items-center justify-center overflow-hidden"
                  >
                    ${
                      url
                        ? `<img src="${escapeHtml(url)}" alt="${escapeHtml(entry.outfitName)}" referrerpolicy="no-referrer" class="w-full h-full object-cover" />`
                        : `<div class="p-3 text-center space-y-1"><span class="text-xs font-medium text-primarytext block">${connected ? 'Loading...' : 'Stored in Drive'}</span><span class="text-[10.5px] text-secondarytext">${connected ? 'Fetching from Drive' : 'Sign in to view'}</span></div>`
                    }
                  </button>
                  <div class="p-2.5 flex items-center justify-between gap-2">
                    <div class="min-w-0">
                      <p class="text-xs font-semibold text-primarytext truncate">${escapeHtml(entry.outfitName)}</p>
                      <p class="text-[10.5px] text-secondarytext">${escapeHtml(dateLabel)} · Drive</p>
                    </div>
                    <button type="button" data-tryon-delete-history="${escapeHtml(entry.id)}" class="tactile-btn p-1.5 rounded-lg text-secondarytext hover:text-red-400 flex-shrink-0" title="Delete from Drive">
                      <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
                    </button>
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>
      `;

  return `
    <div class="space-y-4">
      <!-- Reference Portrait & Look Picker -->
      <section class="bg-cardbg border border-borderline rounded-[24px] p-3.5 space-y-3">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div class="min-w-0">
            <h3 class="font-display text-sm font-bold text-primarytext">Try-On Fitting Studio</h3>
            <p class="text-[11px] text-secondarytext">${refPhoto ? `Reference: ${escapeHtml(refPhoto.name)} (in Google Drive)` : 'Add a portrait or full-body photo to your Drive to fit outfits.'}</p>
          </div>
          <div class="flex items-center gap-2 flex-wrap">
            <label class="tactile-btn cursor-pointer min-h-[38px] px-3 py-1.5 rounded-xl bg-sheetbg border border-borderline hover:border-coral text-xs font-semibold text-primarytext inline-flex items-center gap-1.5 whitespace-nowrap">
              <span>${ui.tryOnRefUploading ? 'Uploading...' : refPhoto ? 'Replace Photo' : 'Upload Portrait'}</span>
              <input id="tryon-ref-upload-input" type="file" accept="image/*" class="hidden" ${ui.tryOnRefUploading ? 'disabled' : ''} />
            </label>
            <button type="button" id="tryon-pick-ref-drive-btn" class="tactile-btn min-h-[38px] px-3 py-1.5 rounded-xl bg-sheetbg border border-borderline hover:border-coral text-xs font-semibold text-primarytext inline-flex items-center gap-1.5 whitespace-nowrap">
              ${googleGIconSvg()}
              <span>From Drive</span>
            </button>
          </div>
        </div>

        <div class="flex items-center gap-1.5 p-1 bg-sheetbg border border-borderline rounded-xl w-fit">
          <button type="button" data-tryon-mode="outfits" class="tactile-btn min-h-[32px] px-3 py-1 rounded-lg text-xs whitespace-nowrap ${ui.tryOnMode === 'outfits' ? 'bg-coral text-onaccent font-semibold' : 'text-secondarytext hover:text-primarytext font-medium'}">Saved Outfits</button>
          <button type="button" data-tryon-mode="pieces" class="tactile-btn min-h-[32px] px-3 py-1 rounded-lg text-xs whitespace-nowrap ${ui.tryOnMode === 'pieces' ? 'bg-coral text-onaccent font-semibold' : 'text-secondarytext hover:text-primarytext font-medium'}">Pick Pieces</button>
        </div>

        ${selectorBody}

        <!-- Interactive Fitting Viewport -->
        <div class="mx-auto w-full max-w-[360px]">
          <div
            id="ai-closet-tryon-stage"
            class="relative w-full aspect-[3/4] rounded-2xl bg-sheetbg border border-borderline overflow-hidden"
          >
            ${
              refUrl
                ? `<img src="${escapeHtml(refUrl)}" alt="Reference portrait" referrerpolicy="no-referrer" class="absolute inset-0 w-full h-full object-cover pointer-events-none select-none" />`
                : `<div class="absolute inset-0 flex flex-col items-center justify-center p-6 text-center pointer-events-none select-none" style="background-image: radial-gradient(circle, rgb(var(--color-borderline)) 1px, transparent 1.2px); background-size: 18px 18px;">
                    <svg class="w-10 h-10 text-mutedtext mb-2" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"/></svg>
                    <p class="text-xs font-semibold text-primarytext">${refPhoto && !connected ? 'Sign in with Google to load your Drive portrait' : 'Upload or pick a reference portrait'}</p>
                    <p class="text-[11px] text-secondarytext mt-1">Then drag and scale garments directly onto your frame.</p>
                  </div>`
            }
            ${tryOnLayersHtml}
          </div>
        </div>

        ${
          selectedLayer && selectedItem
            ? `
              <div class="bg-sheetbg border border-borderline rounded-2xl p-2.5 space-y-2">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-xs font-semibold text-primarytext truncate">${escapeHtml(selectedItem.name)}</span>
                  <div class="flex items-center gap-1 flex-shrink-0">
                    <button type="button" data-tryon-ctrl="rotate-left" class="tactile-btn min-h-[32px] px-2 rounded-lg bg-cardbg border border-borderline text-[11px] font-semibold text-primarytext">-10°</button>
                    <button type="button" data-tryon-ctrl="rotate-right" class="tactile-btn min-h-[32px] px-2 rounded-lg bg-cardbg border border-borderline text-[11px] font-semibold text-primarytext">+10°</button>
                    <button type="button" data-tryon-ctrl="front" class="tactile-btn min-h-[32px] px-2 rounded-lg bg-cardbg border border-borderline text-[11px] font-semibold text-primarytext">Front</button>
                    <button type="button" data-tryon-ctrl="remove" class="tactile-btn min-h-[32px] px-2 rounded-lg bg-cardbg border border-borderline text-[11px] font-semibold text-red-400">Remove</button>
                  </div>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div class="flex items-center gap-2">
                    <span class="text-[11px] text-secondarytext whitespace-nowrap">Scale</span>
                    <input id="tryon-scale-slider" type="range" min="0.4" max="1.7" step="0.04" value="${selectedLayer.scale || 0.95}" class="flex-1 accent-coral" />
                  </div>
                  <div class="flex items-center gap-2">
                    <span class="text-[11px] text-secondarytext whitespace-nowrap">Opacity</span>
                    <input id="tryon-opacity-slider" type="range" min="0.45" max="1" step="0.05" value="${selectedLayer.opacity ?? 0.94}" class="flex-1 accent-coral" />
                  </div>
                </div>
              </div>
            `
            : ''
        }

        <div class="flex flex-col sm:flex-row gap-2 pt-1">
          <button
            type="button"
            id="tryon-ai-feedback-btn"
            ${ui.tryOnFeedbackLoading ? 'disabled' : ''}
            class="tactile-btn flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-sheetbg border border-borderline hover:border-coral text-xs font-semibold text-primarytext whitespace-nowrap disabled:opacity-60"
          >${ui.tryOnFeedbackLoading ? 'Evaluating fit...' : 'AI Fit & Style Check'}</button>
          <button
            type="button"
            id="tryon-save-drive-btn"
            ${ui.tryOnSaving ? 'disabled' : ''}
            class="tactile-btn flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-coral text-onaccent text-xs font-semibold whitespace-nowrap disabled:opacity-60"
          >${ui.tryOnSaving ? 'Saving to Google Drive...' : 'Save Try-On to Drive'}</button>
        </div>

        ${ui.tryOnFeedbackError ? `<p class="text-xs text-coral">${escapeHtml(ui.tryOnFeedbackError)}</p>` : ''}
        ${feedbackHtml}
      </section>

      <!-- Try-On History Gallery -->
      <section class="space-y-2.5">
        <div class="flex items-center justify-between">
          <h3 class="font-display text-sm font-bold text-primarytext">Try-On History</h3>
          <span class="text-xs text-secondarytext tabular-nums">${historyList.length} in Drive</span>
        </div>
        ${historyHtml}
      </section>
    </div>
  `;
}

async function hydrateTryOnTransparentLayers() {
  const data = getClosetData();
  const itemsMap = new Map(data.items.map((i) => [String(i.id), i]));
  let changed = false;
  for (const l of ui.tryOnLayers) {
    const id = String(l.itemId);
    if (transparentCutoutCache.has(id)) continue;
    const item = itemsMap.get(id);
    if (!item) continue;
    const src = resolveItemImageSrc(item);
    if (!src) continue;
    await getTransparentLayerUrl(id, src);
    changed = true;
  }
  if (changed && ui.activeTab === 'tryon') {
    renderClosetWorkspace();
  }
}

async function renderTryOnCompositeCanvas() {
  const data = getClosetData();
  const itemsMap = new Map(data.items.map((i) => [String(i.id), i]));
  const outW = 720;
  const outH = 960;
  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');

  // Matte studio backdrop
  ctx.fillStyle = '#232325';
  ctx.fillRect(0, 0, outW, outH);

  const refPhoto = data.tryOn?.referencePhoto;
  const refUrl = refPhoto?.driveFileId ? resolveDriveFileSrc(refPhoto.driveFileId) : '';
  if (refUrl) {
    try {
      const refImg = await loadImageElement(refUrl);
      // Object-fit cover onto 720x960
      const imgRatio = refImg.naturalWidth / Math.max(1, refImg.naturalHeight);
      const boxRatio = outW / outH;
      let sx = 0;
      let sy = 0;
      let sw = refImg.naturalWidth;
      let sh = refImg.naturalHeight;
      if (imgRatio > boxRatio) {
        sw = refImg.naturalHeight * boxRatio;
        sx = (refImg.naturalWidth - sw) / 2;
      } else {
        sh = refImg.naturalWidth / boxRatio;
        sy = (refImg.naturalHeight - sh) / 2;
      }
      ctx.drawImage(refImg, sx, sy, sw, sh, 0, 0, outW, outH);
    } catch (_) {}
  }

  const ordered = [...ui.tryOnLayers].sort((a, b) => (a.zIndex || 1) - (b.zIndex || 1));
  for (const layer of ordered) {
    const item = itemsMap.get(String(layer.itemId));
    if (!item) continue;
    const rawSrc = resolveItemImageSrc(item);
    const src = transparentCutoutCache.get(item.id) || rawSrc;
    if (!src) continue;
    try {
      const img = await loadImageElement(src);
      const targetW = outW * 0.37 * (layer.scale || 0.95);
      const targetH = targetW * (img.naturalHeight / Math.max(1, img.naturalWidth));
      const cx = (layer.x / 100) * outW;
      const cy = (layer.y / 100) * outH;
      ctx.save();
      ctx.globalAlpha = layer.opacity ?? 0.94;
      ctx.translate(cx, cy);
      ctx.rotate(((layer.rotation || 0) * Math.PI) / 180);
      ctx.shadowColor = 'rgba(0, 0, 0, 0.25)';
      ctx.shadowBlur = 16;
      ctx.drawImage(img, -targetW / 2, -targetH / 2, targetW, targetH);
      ctx.restore();
    } catch (_) {}
  }

  return canvas;
}

function bindTryOnTabEvents() {
  const stage = document.getElementById('ai-closet-tryon-stage');
  if (stage) {
    stage.addEventListener('pointerdown', (e) => {
      const layerEl = e.target.closest('[data-tryon-layer-idx]');
      if (!layerEl) {
        if (ui.selectedTryOnLayerIdx !== -1) {
          ui.selectedTryOnLayerIdx = -1;
          renderClosetWorkspace();
        }
        return;
      }
      e.preventDefault();
      const idx = Number(layerEl.getAttribute('data-tryon-layer-idx'));
      if (!Number.isInteger(idx) || !ui.tryOnLayers[idx]) return;

      ui.selectedTryOnLayerIdx = idx;
      const rect = stage.getBoundingClientRect();
      const startX = e.clientX;
      const startY = e.clientY;
      const origX = ui.tryOnLayers[idx].x;
      const origY = ui.tryOnLayers[idx].y;

      layerEl.setPointerCapture(e.pointerId);

      const onMove = (me) => {
        const dxPct = ((me.clientX - startX) / Math.max(1, rect.width)) * 100;
        const dyPct = ((me.clientY - startY) / Math.max(1, rect.height)) * 100;
        ui.tryOnLayers[idx].x = clampNum(origX + dxPct, 6, 94, origX);
        ui.tryOnLayers[idx].y = clampNum(origY + dyPct, 6, 94, origY);
        layerEl.style.left = `${ui.tryOnLayers[idx].x}%`;
        layerEl.style.top = `${ui.tryOnLayers[idx].y}%`;
      };

      const onUp = () => {
        layerEl.removeEventListener('pointermove', onMove);
        layerEl.removeEventListener('pointerup', onUp);
        layerEl.removeEventListener('pointercancel', onUp);
        renderClosetWorkspace();
      };

      layerEl.addEventListener('pointermove', onMove);
      layerEl.addEventListener('pointerup', onUp);
      layerEl.addEventListener('pointercancel', onUp);
    });
  }

  document.getElementById('tryon-ref-upload-input')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!isDriveConnected()) {
      const ok = await connectGoogleDriveInline();
      if (!ok) return;
    }
    ui.tryOnRefUploading = true;
    renderClosetWorkspace();
    try {
      const uploaded = await window.GoogleIntegrations.uploadClosetImageToDrive({
        blob: file,
        filename: `tryon-reference-${Date.now()}.${(file.type || '').includes('png') ? 'png' : 'jpg'}`,
        mimeType: file.type || 'image/jpeg',
        description: 'Structured AI Closet Reference Portrait',
      });
      const data = getClosetData();
      data.tryOn.referencePhoto = {
        driveFileId: uploaded.id,
        name: uploaded.name,
        mimeType: uploaded.mimeType,
        webViewLink: uploaded.webViewLink,
      };
      commitClosetData(data);
      notifyToast('Reference portrait saved to Google Drive', 'ok');
    } catch (err) {
      notifyToast(err?.message || 'Unable to upload portrait to Drive.', 'error');
    } finally {
      ui.tryOnRefUploading = false;
      renderClosetWorkspace();
    }
  });

  document.getElementById('tryon-pick-ref-drive-btn')?.addEventListener('click', () => {
    openDriveImagePicker('tryon-ref');
  });

  document.querySelectorAll('[data-tryon-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.tryOnMode = btn.getAttribute('data-tryon-mode') || 'outfits';
      playClosetSfx('tick');
      renderClosetWorkspace();
    });
  });

  document.querySelectorAll('[data-tryon-select-outfit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-tryon-select-outfit');
      const data = getClosetData();
      const outfit = data.outfits.find((o) => String(o.id) === String(id));
      if (!outfit) return;
      openPiecesInTryOn(
        outfit.items.map((l) => String(l.itemId)),
        outfit.name,
        outfit.id
      );
    });
  });

  document.querySelectorAll('[data-tryon-toggle-piece]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = String(btn.getAttribute('data-tryon-toggle-piece'));
      const existing = ui.tryOnLayers.findIndex((l) => String(l.itemId) === id);
      if (existing >= 0) {
        ui.tryOnLayers.splice(existing, 1);
        ui.selectedTryOnLayerIdx = -1;
      } else {
        const data = getClosetData();
        const itemsMap = new Map(data.items.map((i) => [String(i.id), i]));
        const [added] = buildTryOnDefaultLayout([id], itemsMap);
        const maxZ = ui.tryOnLayers.reduce((m, l) => Math.max(m, l.zIndex || 1), 0);
        added.zIndex = maxZ + 1;
        ui.tryOnLayers.push(added);
        ui.selectedTryOnLayerIdx = ui.tryOnLayers.length - 1;
        ui.tryOnActiveOutfitId = null;
        ui.tryOnActiveOutfitName = 'Custom Fit';
      }
      playClosetSfx('tick');
      renderClosetWorkspace();
    });
  });

  document.getElementById('tryon-scale-slider')?.addEventListener('input', (e) => {
    const layer = ui.tryOnLayers[ui.selectedTryOnLayerIdx];
    if (!layer) return;
    layer.scale = Number(e.target.value) || 0.95;
    const el = document.querySelector(`[data-tryon-layer-idx="${ui.selectedTryOnLayerIdx}"]`);
    if (el) el.style.width = `${Math.round(132 * layer.scale)}px`;
  });

  document.getElementById('tryon-opacity-slider')?.addEventListener('input', (e) => {
    const layer = ui.tryOnLayers[ui.selectedTryOnLayerIdx];
    if (!layer) return;
    layer.opacity = Number(e.target.value) || 0.94;
    const el = document.querySelector(`[data-tryon-layer-idx="${ui.selectedTryOnLayerIdx}"]`);
    if (el) el.style.opacity = String(layer.opacity);
  });

  document.querySelectorAll('[data-tryon-ctrl]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const layer = ui.tryOnLayers[ui.selectedTryOnLayerIdx];
      if (!layer) return;
      const action = btn.getAttribute('data-tryon-ctrl');
      if (action === 'rotate-left') layer.rotation = clampNum((layer.rotation || 0) - 10, -45, 45, 0);
      else if (action === 'rotate-right') layer.rotation = clampNum((layer.rotation || 0) + 10, -45, 45, 0);
      else if (action === 'front') {
        const maxZ = ui.tryOnLayers.reduce((m, l) => Math.max(m, l.zIndex || 1), 1);
        layer.zIndex = maxZ + 1;
      } else if (action === 'remove') {
        ui.tryOnLayers.splice(ui.selectedTryOnLayerIdx, 1);
        ui.selectedTryOnLayerIdx = -1;
      }
      playClosetSfx('tick');
      renderClosetWorkspace();
    });
  });

  document.getElementById('tryon-ai-feedback-btn')?.addEventListener('click', async () => {
    if (ui.tryOnLayers.length === 0) {
      ui.tryOnFeedbackError = 'Pick a saved outfit or at least one piece first.';
      renderClosetWorkspace();
      return;
    }
    const data = getClosetData();
    const itemsMap = new Map(data.items.map((i) => [String(i.id), i]));
    const selectedItems = ui.tryOnLayers.map((l) => itemsMap.get(String(l.itemId))).filter(Boolean);

    ui.tryOnFeedbackLoading = true;
    ui.tryOnFeedbackError = '';
    renderClosetWorkspace();

    try {
      const composite = await renderTryOnCompositeCanvas();
      const imageBase64 = composite.toDataURL('image/jpeg', 0.8);
      const res = await fetch('/api/closet/tryon-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64,
          mimeType: 'image/jpeg',
          outfitName: ui.tryOnActiveOutfitName || 'Custom Try-On',
          items: selectedItems.map((i) => ({
            name: i.name,
            category: i.category,
            color: i.color,
            material: i.material,
          })),
        }),
      });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload?.error || `Stylist check failed (${res.status})`);
      ui.tryOnFeedback = payload;
      playClosetSfx('select');
    } catch (err) {
      ui.tryOnFeedbackError = err?.message || 'Unable to run AI Fit & Style Check.';
    } finally {
      ui.tryOnFeedbackLoading = false;
      renderClosetWorkspace();
    }
  });

  document.getElementById('tryon-save-drive-btn')?.addEventListener('click', async () => {
    if (ui.tryOnLayers.length === 0) {
      notifyToast('Select an outfit or pieces to compose a Try-On first.', 'warn');
      return;
    }
    if (!isDriveConnected()) {
      const ok = await connectGoogleDriveInline();
      if (!ok) return;
    }

    ui.tryOnSaving = true;
    renderClosetWorkspace();
    try {
      const composite = await renderTryOnCompositeCanvas();
      const blob = await canvasToBlob(composite, 'image/png', 0.92);
      const title = ui.tryOnActiveOutfitName || 'Virtual Try-On';
      const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'tryon';
      const uploaded = await window.GoogleIntegrations.uploadClosetImageToDrive({
        blob,
        filename: `tryon-${slug}-${Date.now()}.png`,
        mimeType: 'image/png',
        description: `Structured AI Closet Try-On • ${title}`,
      });

      const data = getClosetData();
      data.tryOn.history.unshift({
        id: `tryon-${Date.now()}`,
        driveFileId: uploaded.id,
        outfitId: ui.tryOnActiveOutfitId || null,
        outfitName: title,
        itemIds: ui.tryOnLayers.map((l) => String(l.itemId)),
        feedbackSummary: ui.tryOnFeedback?.headline || '',
        createdAt: new Date().toISOString(),
        webViewLink: uploaded.webViewLink,
      });
      commitClosetData(data);
      playClosetSfx('create');
      notifyToast(`Saved "${title}" Try-On to Google Drive`, 'ok');
    } catch (err) {
      notifyToast(err?.message || 'Failed to save Try-On to Google Drive.', 'error');
    } finally {
      ui.tryOnSaving = false;
      renderClosetWorkspace();
    }
  });

  document.querySelectorAll('[data-tryon-open-history]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.lightboxHistoryId = btn.getAttribute('data-tryon-open-history');
      renderTryOnLightboxModal();
    });
  });

  document.querySelectorAll('[data-tryon-delete-history]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const hid = btn.getAttribute('data-tryon-delete-history');
      deleteTryOnHistoryEntry(hid);
    });
  });
}

function deleteTryOnHistoryEntry(historyId) {
  const data = getClosetData();
  const entry = data.tryOn?.history?.find((h) => String(h.id) === String(historyId));
  if (!entry) return;

  const removeLocal = () => {
    const fresh = getClosetData();
    fresh.tryOn.history = (fresh.tryOn.history || []).filter((h) => String(h.id) !== String(historyId));
    commitClosetData(fresh);
    if (String(ui.lightboxHistoryId) === String(historyId)) {
      closeTryOnLightboxModal();
    }
    playClosetSfx('delete');
    notifyToast('Deleted Try-On look', 'info');
    renderClosetWorkspace();
  };

  if (entry.driveFileId && isDriveConnected()) {
    window.GoogleIntegrations.requestDeleteClosetDriveFile({
      fileId: entry.driveFileId,
      label: `${entry.outfitName} Try-On`,
      onConfirmed: removeLocal,
      onError: (err) => notifyToast(`Drive delete failed: ${err?.message || 'Error'}`, 'error'),
    });
  } else {
    removeLocal();
  }
}

function closeTryOnLightboxModal() {
  ui.lightboxHistoryId = null;
  document.getElementById('ai-closet-lightbox-modal')?.classList.add('hidden');
}

function renderTryOnLightboxModal() {
  const modal = document.getElementById('ai-closet-lightbox-modal');
  const body = document.getElementById('ai-closet-lightbox-body');
  if (!modal || !body) return;
  const data = getClosetData();
  const entry = data.tryOn?.history?.find((h) => String(h.id) === String(ui.lightboxHistoryId));
  if (!entry) {
    modal.classList.add('hidden');
    return;
  }
  modal.classList.remove('hidden');
  const url = resolveDriveFileSrc(entry.driveFileId);
  body.innerHTML = `
    <div class="space-y-3">
      <div class="w-full max-w-[360px] mx-auto aspect-[3/4] rounded-2xl overflow-hidden bg-pillbg border border-borderline flex items-center justify-center">
        ${
          url
            ? `<img src="${escapeHtml(url)}" alt="${escapeHtml(entry.outfitName)}" referrerpolicy="no-referrer" class="w-full h-full object-cover" />`
            : `<p class="text-xs text-secondarytext p-4 text-center">Connect Google Drive to load this saved Try-On render.</p>`
        }
      </div>
      <div class="flex items-center justify-between gap-2">
        <div class="min-w-0">
          <p class="font-display text-sm font-bold text-primarytext truncate">${escapeHtml(entry.outfitName)}</p>
          ${entry.feedbackSummary ? `<p class="text-xs text-secondarytext truncate">${escapeHtml(entry.feedbackSummary)}</p>` : ''}
        </div>
        <div class="flex items-center gap-2 flex-shrink-0">
          ${
            entry.webViewLink
              ? `<a href="${escapeHtml(entry.webViewLink)}" target="_blank" rel="noopener noreferrer" class="tactile-btn min-h-[38px] px-3 py-1.5 rounded-xl bg-pillbg border border-borderline hover:border-coral text-xs font-semibold text-primarytext inline-flex items-center whitespace-nowrap">Open in Drive</a>`
              : ''
          }
          <button type="button" id="lightbox-delete-btn" class="tactile-btn min-h-[38px] px-3 py-1.5 rounded-xl bg-pillbg border border-borderline hover:border-red-500/70 text-xs font-semibold text-red-400 whitespace-nowrap">Delete</button>
        </div>
      </div>
    </div>
  `;
  document.getElementById('lightbox-delete-btn')?.addEventListener('click', () => {
    deleteTryOnHistoryEntry(entry.id);
  });
}

// ============================================================================
// PUBLIC BRIDGE & GLOBAL WIRING
// ============================================================================
function setClosetTab(tabName) {
  if (tabName !== 'closet' && tabName !== 'outfits' && tabName !== 'tryon') return;
  ui.activeTab = tabName;
  playClosetSfx('tick');
  renderClosetWorkspace();
}

function wireClosetShellControls() {
  document.getElementById('ai-closet-tab-closet')?.addEventListener('click', () => setClosetTab('closet'));
  document.getElementById('ai-closet-tab-outfits')?.addEventListener('click', () => setClosetTab('outfits'));
  document.getElementById('ai-closet-tab-tryon')?.addEventListener('click', () => setClosetTab('tryon'));

  document.getElementById('ai-closet-drive-header-btn')?.addEventListener('click', async () => {
    if (!isDriveConnected()) {
      await connectGoogleDriveInline();
      return;
    }
    try {
      const folder = await window.GoogleIntegrations.ensureClosetDriveFolder();
      ui.folderInfo = folder;
      notifyToast('Google Drive connected · Structured AI Closet folder synced', 'ok');
      renderClosetWorkspace();
    } catch (err) {
      notifyToast(err?.message || 'Drive sync check failed', 'warn');
    }
  });

  document.getElementById('ai-closet-detail-close-btn')?.addEventListener('click', closeGarmentDetailModal);
  document.getElementById('ai-closet-detail-modal')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeGarmentDetailModal();
  });

  document.getElementById('ai-closet-drive-picker-close-btn')?.addEventListener('click', closeDriveImagePicker);
  document.getElementById('ai-closet-drive-picker-modal')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeDriveImagePicker();
  });

  document.getElementById('ai-closet-lightbox-close-btn')?.addEventListener('click', closeTryOnLightboxModal);
  document.getElementById('ai-closet-lightbox-modal')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeTryOnLightboxModal();
  });

  window.addEventListener('structured-drive-auth-changed', (ev) => {
    const connected = Boolean(ev?.detail?.connected);
    if (!connected) {
      ui.folderInfo = null;
      resolvedDriveUrls.clear();
      pendingDriveFetches.clear();
    } else {
      void ensureFolderLinkReady();
    }
    renderClosetWorkspace();
  });
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', wireClosetShellControls);
  } else {
    wireClosetShellControls();
  }
}

if (typeof window !== 'undefined') {
  window.AICloset = {
    createDefaultClosetState,
    normalizeClosetState,
    render: renderClosetWorkspace,
    openAddPieceModal,
    closeAddPieceModal,
    openDriveImagePicker,
    setTab: setClosetTab,
    getActiveTab: () => ui.activeTab,
  };
}
