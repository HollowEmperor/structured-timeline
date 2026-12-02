import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createDefaultFundsState,
  evaluateCalculatorExpression,
  addFundsRecord,
  deleteFundsRecord,
  settleFundsReimbursement,
  upsertFundsAsset,
  addFundsCategory,
  deleteFundsCategory,
  computeNetWorthSummary,
  computeMonthlySummary,
  computeFundsStatistics,
  filterAndGroupFundsRecords,
  exportFundsRecordsCsv,
} from './funds-moneypig-logic.js';

test('evaluateCalculatorExpression computes keypad arithmetic safely', () => {
  assert.deepEqual(evaluateCalculatorExpression('12.5+7.5-4'), { ok: true, value: 16, error: null });
  assert.deepEqual(evaluateCalculatorExpression('3×4.5+2÷2'), { ok: true, value: 14.5, error: null });
  assert.equal(evaluateCalculatorExpression('10/0').ok, false);
  assert.equal(evaluateCalculatorExpression('').ok, false);
});

test('expense, income, transfer, and delete keep wallet balances consistent', () => {
  let state = createDefaultFundsState('2026-12-02');
  state = upsertFundsAsset(state, { id: 'asset-cash', name: 'Cash Wallet', type: 'Cash', balance: 500 }, '2026-12-02').state;
  state = upsertFundsAsset(state, { id: 'asset-bank', name: 'Main Bank', type: 'Bank', balance: 1200 }, '2026-12-02').state;

  const exp = addFundsRecord(
    state,
    { id: 'r1', kind: 'expense', amount: 45.5, categoryId: 'cat-exp-food', assetId: 'asset-cash', dateKey: '2026-12-02', remark: 'Lunch', reimbursable: true },
    '2026-12-02'
  );
  state = exp.state;
  assert.equal(state.assets.find((a) => a.id === 'asset-cash').balance, 454.5);

  state = addFundsRecord(
    state,
    { id: 'r2', kind: 'income', amount: 200, categoryId: 'cat-inc-freelance', assetId: 'asset-bank', dateKey: '2026-12-02' },
    '2026-12-02'
  ).state;
  assert.equal(state.assets.find((a) => a.id === 'asset-bank').balance, 1400);

  state = addFundsRecord(
    state,
    { id: 'r3', kind: 'transfer', amount: 100, assetId: 'asset-bank', toAssetId: 'asset-cash', dateKey: '2026-12-02' },
    '2026-12-02'
  ).state;
  assert.equal(state.assets.find((a) => a.id === 'asset-bank').balance, 1300);
  assert.equal(state.assets.find((a) => a.id === 'asset-cash').balance, 554.5);

  state = settleFundsReimbursement(state, 'r1', '2026-12-02').state;
  assert.equal(state.assets.find((a) => a.id === 'asset-cash').balance, 600);
  assert.equal(computeMonthlySummary(state, '2026-12').expense, 0);

  state = deleteFundsRecord(state, 'r3', '2026-12-02').state;
  assert.equal(state.assets.find((a) => a.id === 'asset-bank').balance, 1400);
  assert.equal(state.assets.find((a) => a.id === 'asset-cash').balance, 500);
});

test('net worth, budget, statistics, search, and categories work accurately', () => {
  let state = createDefaultFundsState('2026-12-02');
  state.monthlyBudget = 500;
  state = upsertFundsAsset(state, { id: 'asset-cash', name: 'Cash Wallet', type: 'Cash', balance: 1000 }, '2026-12-02').state;
  state = upsertFundsAsset(state, { name: 'Credit Card', type: 'Credit', balance: 250 }, '2026-12-02').state;

  const nw = computeNetWorthSummary(state);
  assert.deepEqual(nw, { totalAssets: 1000, totalDebt: 250, netWorth: 750 });

  state = addFundsRecord(state, { kind: 'expense', amount: 150, categoryId: 'cat-exp-food', assetId: 'asset-cash', dateKey: '2026-12-01', remark: 'Groceries' }, '2026-12-02').state;
  state = addFundsRecord(state, { kind: 'expense', amount: 50, categoryId: 'cat-exp-transport', assetId: 'asset-cash', dateKey: '2026-12-02', remark: 'Taxi' }, '2026-12-02').state;

  const summary = computeMonthlySummary(state, '2026-12');
  assert.equal(summary.expense, 200);
  assert.equal(summary.budgetRemaining, 300);
  assert.equal(summary.budgetPct, 40);

  const stats = computeFundsStatistics(state, { period: 'month', kind: 'expense' });
  assert.equal(stats.totalForKind, 200);
  assert.equal(stats.breakdown[0].pct, 75);
  assert.equal(stats.trend.length, 2);

  const searchRes = filterAndGroupFundsRecords(state, { searchQuery: 'taxi' });
  assert.equal(searchRes.length, 1);
  assert.equal(searchRes[0].items[0].remark, 'Taxi');

  const addedCat = addFundsCategory(state, { kind: 'expense', name: 'Coffee' });
  assert.equal(addedCat.error, null);
  const customCat = addedCat.state.categories.find((c) => c.name === 'Coffee');
  assert.ok(customCat && !customCat.builtin);
  assert.equal(deleteFundsCategory(addedCat.state, 'cat-exp-food').deleted, false);
  assert.equal(deleteFundsCategory(addedCat.state, customCat.id).deleted, true);

  const csv = exportFundsRecordsCsv(state);
  assert.match(csv, /Groceries/);
  assert.match(csv, /Taxi/);
});
