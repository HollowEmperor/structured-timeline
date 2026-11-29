import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createDefaultClosetState,
  normalizeClosetState,
  filterClosetItems,
  buildSuggestedCanvasLayout,
  buildTryOnDefaultLayout,
} from './ai-closet-logic.js';

test('createDefaultClosetState seeds 6 studio pieces and 2 starter outfits', () => {
  const state = createDefaultClosetState();
  assert.equal(state.items.length, 6);
  assert.equal(state.outfits.length, 2);
  assert.equal(state.tryOn.referencePhoto, null);
  assert.deepEqual(state.tryOn.history, []);
});

test('normalizeClosetState preserves Drive references without losing metadata', () => {
  const normalized = normalizeClosetState({
    items: [
      {
        id: 'drive-1',
        name: 'Vintage Denim Jacket',
        category: 'Outerwear',
        color: 'Indigo',
        season: 'Spring',
        occasion: 'Weekend',
        wearCount: 4,
        imageSource: 'drive',
        driveFileId: 'file_abc123',
        driveWebViewLink: 'https://drive.google.com/file/d/file_abc123/view',
        hasStudioCutout: true,
      },
    ],
    outfits: [],
    tryOn: {
      referencePhoto: {
        driveFileId: 'ref_999',
        name: 'portrait.jpg',
        mimeType: 'image/jpeg',
      },
      history: [
        {
          id: 'hist-1',
          driveFileId: 'render_888',
          outfitName: 'Spring Indigo',
          itemIds: ['drive-1'],
        },
      ],
    },
  });

  assert.equal(normalized.items.length, 1);
  assert.equal(normalized.items[0].imageSource, 'drive');
  assert.equal(normalized.items[0].driveFileId, 'file_abc123');
  assert.equal(normalized.tryOn.referencePhoto.driveFileId, 'ref_999');
  assert.equal(normalized.tryOn.history.length, 1);
  assert.equal(normalized.tryOn.history[0].driveFileId, 'render_888');
});

test('filterClosetItems filters by category, season, and search query', () => {
  const { items } = createDefaultClosetState();
  assert.equal(filterClosetItems(items, { category: 'Tops' }).length, 2);
  assert.equal(filterClosetItems(items, { season: 'Fall' }).length, 6);
  assert.equal(filterClosetItems(items, { query: 'merino' }).length, 1);
  assert.equal(filterClosetItems(items, { category: 'Shoes', query: 'loafers' }).length, 1);
});

test('buildSuggestedCanvasLayout and buildTryOnDefaultLayout produce bounded coordinates', () => {
  const { items } = createDefaultClosetState();
  const map = new Map(items.map((i) => [i.id, i]));
  const ids = items.slice(0, 4).map((i) => i.id);

  const canvasLayout = buildSuggestedCanvasLayout(ids, map);
  assert.equal(canvasLayout.length, 4);
  canvasLayout.forEach((l) => {
    assert.ok(l.x >= 10 && l.x <= 90);
    assert.ok(l.y >= 10 && l.y <= 90);
  });

  const tryOnLayout = buildTryOnDefaultLayout(ids, map);
  assert.equal(tryOnLayout.length, 4);
  tryOnLayout.forEach((l) => {
    assert.ok(l.opacity > 0 && l.opacity <= 1);
  });
});
