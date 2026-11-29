import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createDefaultInventoryHubState,
  normalizeInventoryHubState,
  computeExpiryStatus,
  computeCartSummary,
  filterTools,
  filterCareItems,
  filterCartItems,
  enqueueRestockToCart,
  purchaseCartItemToInventory,
  sanitizeExternalUrl,
  getTotalInventoryCount,
} from './inventory-hub-logic.js';

test('default & normalized inventory hub state preserves all 4 sections and starter data', () => {
  const def = createDefaultInventoryHubState();
  assert.equal(def.activeSection, 'fashion');
  assert.ok(def.tools.length >= 3);
  assert.ok(def.care.length >= 3);
  assert.ok(def.cart.length >= 2);

  const normalized = normalizeInventoryHubState({
    activeSection: 'care',
    tools: [{ name: 'Hex Wrench', category: 'InvalidCat', status: 'BadStatus', quantity: -2 }],
    care: [{ name: 'Lip Balm', stockLevel: 'Running Low', expiryDate: '2027-02-10' }],
    cart: [{ name: 'Tote', targetSection: 'fashion', estimatedPrice: 45.556, url: 'javascript:alert(1)' }],
  });
  assert.equal(normalized.activeSection, 'care');
  assert.equal(normalized.tools[0].category, 'Hardware');
  assert.equal(normalized.tools[0].status, 'Ready');
  assert.equal(normalized.tools[0].quantity, 1);
  assert.equal(normalized.cart[0].estimatedPrice, 45.56);
  assert.equal(normalized.cart[0].url, '');
});

test('sanitizeExternalUrl blocks dangerous protocols and normalizes valid domains', () => {
  assert.equal(sanitizeExternalUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeExternalUrl('data:text/html,hi'), '');
  assert.equal(sanitizeExternalUrl('https://example.com/item'), 'https://example.com/item');
  assert.equal(sanitizeExternalUrl('store.example.com/p/1'), 'https://store.example.com/p/1');
});

test('computeExpiryStatus classifies expired, soon, and ok dates accurately', () => {
  const ref = new Date(2026, 10, 28); // Nov 28, 2026
  assert.equal(computeExpiryStatus('2026-11-20', ref).state, 'expired');
  assert.equal(computeExpiryStatus('2026-12-10', ref).state, 'soon');
  assert.equal(computeExpiryStatus('2027-06-01', ref).state, 'ok');
  assert.equal(computeExpiryStatus('', ref).state, 'none');
});

test('enqueueRestockToCart adds new restock item and deduplicates by incrementing quantity', () => {
  const base = createDefaultInventoryHubState();
  const careItem = { id: 'care-custom-9', name: 'Zinc Cream', category: 'Skincare', stockLevel: 'Out', brand: 'Aveeno' };

  const first = enqueueRestockToCart(base, { targetSection: 'care', sourceItem: careItem });
  assert.equal(first.added, true);
  assert.equal(first.incremented, false);
  assert.equal(first.cartItem.priority, 'Need Now');
  assert.equal(first.cartItem.quantity, 1);

  const second = enqueueRestockToCart(first.state, { targetSection: 'care', sourceItem: careItem });
  assert.equal(second.added, false);
  assert.equal(second.incremented, true);
  assert.equal(second.cartItem.quantity, 2);
});

test('purchaseCartItemToInventory transfers items to Fashion, Tools, and restocks Care & Health', () => {
  const base = createDefaultInventoryHubState();

  // 1. Restock existing Care item linked via starter cart-starter-1 -> care-starter-2
  const careTransfer = purchaseCartItemToInventory(base, 'cart-starter-1');
  assert.equal(careTransfer.destination, 'care');
  const restocked = careTransfer.hubState.care.find((c) => c.id === 'care-starter-2');
  assert.equal(restocked.stockLevel, 'In Stock');
  assert.equal(careTransfer.hubState.cart.some((c) => c.id === 'cart-starter-1'), false);

  // 2. Move new tool from cart-starter-2 into Tools
  const toolTransfer = purchaseCartItemToInventory(careTransfer.hubState, 'cart-starter-2');
  assert.equal(toolTransfer.destination, 'tools');
  assert.ok(toolTransfer.hubState.tools.some((t) => t.name === 'Braided USB-C 2m Cable'));

  // 3. Move fashion cart item into AI Closet output object
  const withFashionCart = normalizeInventoryHubState({
    ...toolTransfer.hubState,
    cart: [
      {
        id: 'cart-f-1',
        name: 'Black Wool Beanie',
        targetSection: 'fashion',
        category: 'Accessories',
        quantity: 1,
        estimatedPrice: 35,
        driveFileId: 'drive-abc-123',
      },
    ],
  });
  const fashionTransfer = purchaseCartItemToInventory(withFashionCart, 'cart-f-1');
  assert.equal(fashionTransfer.destination, 'fashion');
  assert.equal(fashionTransfer.closetItemToAdd.name, 'Black Wool Beanie');
  assert.equal(fashionTransfer.closetItemToAdd.category, 'Accessories');
  assert.equal(fashionTransfer.closetItemToAdd.driveFileId, 'drive-abc-123');
});

test('filtering, cart summary, and total inventory counts work cleanly', () => {
  const base = createDefaultInventoryHubState();
  assert.equal(filterTools(base.tools, { category: 'Hardware' }).length, 2);
  assert.equal(filterCareItems(base.care, { stockFilter: 'LowOrOut' }).length, 1);
  assert.equal(filterCartItems(base.cart, { targetFilter: 'tools' }).length, 1);

  const summary = computeCartSummary(base.cart);
  assert.equal(summary.lineCount, 2);
  assert.equal(summary.totalEstimated, 32);

  const total = getTotalInventoryCount(base, { items: [1, 2, 3, 4, 5, 6] });
  assert.equal(total, 6 + 3 + 3 + 2);
});
