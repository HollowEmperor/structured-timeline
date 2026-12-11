// ============================================================================
// FUNDS (MONEYPIG BOOKKEEPING) ENGINE & UI CONTROLLER
// Inspired by com.glgjing.money.manager.bookkeeping.pro:
// Records (+ Calculator Keypad & Reimbursements), Statistics Charts,
// Assets/Accounts (Wallets, Transfers, Net Worth), Budgets & Categories.
// ============================================================================

export const FUNDS_TABS = ['records', 'statistics', 'assets', 'categories'];

export const CURRENCY_OPTIONS = [
  { code: 'USD', symbol: '$', label: 'USD ($)' },
  { code: 'BDT', symbol: '৳', label: 'BDT (৳)' },
  { code: 'EUR', symbol: '€', label: 'EUR (€)' },
  { code: 'GBP', symbol: '£', label: 'GBP (£)' },
  { code: 'JPY', symbol: '¥', label: 'JPY (¥)' },
  { code: 'INR', symbol: '₹', label: 'INR (₹)' },
];

export const ACCOUNT_TYPES = ['Cash', 'Bank', 'E-Wallet', 'Credit', 'Savings', 'Debt'];

export const DEFAULT_EXPENSE_CATEGORIES = [
  { id: 'cat-exp-food', name: 'Food & Dining', kind: 'expense', icon: 'utensils', builtin: true },
  { id: 'cat-exp-transport', name: 'Transport', kind: 'expense', icon: 'car', builtin: true },
  { id: 'cat-exp-shopping', name: 'Shopping', kind: 'expense', icon: 'bag', builtin: true },
  { id: 'cat-exp-bills', name: 'Bills & Housing', kind: 'expense', icon: 'home', builtin: true },
  { id: 'cat-exp-health', name: 'Health', kind: 'expense', icon: 'heart', builtin: true },
  { id: 'cat-exp-fun', name: 'Entertainment', kind: 'expense', icon: 'sparkles', builtin: true },
  { id: 'cat-exp-edu', name: 'Learning', kind: 'expense', icon: 'book', builtin: true },
  { id: 'cat-exp-sub', name: 'Subscriptions', kind: 'expense', icon: 'repeat', builtin: true },
  { id: 'cat-exp-gift', name: 'Gifts', kind: 'expense', icon: 'gift', builtin: true },
  { id: 'cat-exp-other', name: 'Other', kind: 'expense', icon: 'tag', builtin: true },
];

export const DEFAULT_INCOME_CATEGORIES = [
  { id: 'cat-inc-salary', name: 'Salary', kind: 'income', icon: 'briefcase', builtin: true },
  { id: 'cat-inc-freelance', name: 'Freelance', kind: 'income', icon: 'bolt', builtin: true },
  { id: 'cat-inc-bonus', name: 'Bonus', kind: 'income', icon: 'award', builtin: true },
  { id: 'cat-inc-invest', name: 'Investments', kind: 'income', icon: 'chart', builtin: true },
  { id: 'cat-inc-refund', name: 'Refunds', kind: 'income', icon: 'refund', builtin: true },
  { id: 'cat-inc-other', name: 'Other Income', kind: 'income', icon: 'wallet', builtin: true },
];

export const DEFAULT_ASSETS = [
  { id: 'asset-cash', name: 'Cash Wallet', type: 'Cash', balance: 0, initBalance: 0, includeInNetWorth: true, remark: 'Everyday pocket cash' },
  { id: 'asset-bank', name: 'Main Bank', type: 'Bank', balance: 0, initBalance: 0, includeInNetWorth: true, remark: 'Primary checking account' },
  { id: 'asset-card', name: 'Digital Card', type: 'E-Wallet', balance: 0, initBalance: 0, includeInNetWorth: true, remark: 'Mobile wallet & online payments' },
];

export const PIE_CHART_PALETTE = [
  '#FFFFFF',
  '#DCDCDC',
  '#BABABA',
  '#969696',
  '#737373',
  '#525252',
  '#363636',
  '#1F1F1F',
];

function getLocalTodayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function roundMoney(val) {
  const num = Number(val);
  if (!Number.isFinite(num)) return 0;
  return Math.round(num * 100) / 100;
}

export function formatMoney(amount, symbol = '$', opts = {}) {
  const num = roundMoney(amount);
  const abs = Math.abs(num);
  const formatted = abs.toLocaleString('en-US', {
    minimumFractionDigits: abs % 1 === 0 && !opts.alwaysDecimals ? 0 : 2,
    maximumFractionDigits: 2,
  });
  const sign = num < 0 ? '-' : opts.showPlus && num > 0 ? '+' : '';
  return `${sign}${symbol || '$'}${formatted}`;
}

/**
 * Safely evaluate a MoneyPig calculator keypad expression (+, -, *, /, decimals)
 * using recursive descent parsing (no eval).
 */
export function evaluateCalculatorExpression(rawExpr) {
  const cleaned = String(rawExpr || '')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/\s+/g, '');
  if (!cleaned) return { ok: false, value: 0, error: 'Empty expression' };
  if (!/^[0-9+\-*/().]+$/.test(cleaned)) {
    return { ok: false, value: 0, error: 'Invalid character' };
  }

  let pos = 0;
  function peek() {
    return cleaned[pos] || '';
  }
  function parseExpr() {
    let val = parseTerm();
    while (peek() === '+' || peek() === '-') {
      const op = cleaned[pos++];
      const rhs = parseTerm();
      val = op === '+' ? val + rhs : val - rhs;
    }
    return val;
  }
  function parseTerm() {
    let val = parseFactor();
    while (peek() === '*' || peek() === '/') {
      const op = cleaned[pos++];
      const rhs = parseFactor();
      if (op === '/' && Math.abs(rhs) < 1e-12) {
        throw new Error('Division by zero');
      }
      val = op === '*' ? val * rhs : val / rhs;
    }
    return val;
  }
  function parseFactor() {
    if (peek() === '+' || peek() === '-') {
      const sign = cleaned[pos++] === '-' ? -1 : 1;
      return sign * parseFactor();
    }
    if (peek() === '(') {
      pos++;
      const val = parseExpr();
      if (peek() !== ')') throw new Error('Mismatched parenthesis');
      pos++;
      return val;
    }
    const start = pos;
    let dots = 0;
    while (pos < cleaned.length && ((cleaned[pos] >= '0' && cleaned[pos] <= '9') || cleaned[pos] === '.')) {
      if (cleaned[pos] === '.') dots++;
      if (dots > 1) throw new Error('Invalid decimal');
      pos++;
    }
    if (pos === start) throw new Error('Expected number');
    const num = Number(cleaned.slice(start, pos));
    if (!Number.isFinite(num)) throw new Error('Invalid number');
    return num;
  }

  try {
    const result = parseExpr();
    if (pos !== cleaned.length || !Number.isFinite(result)) {
      return { ok: false, value: 0, error: 'Syntax error' };
    }
    return { ok: true, value: roundMoney(result), error: null };
  } catch (err) {
    return { ok: false, value: 0, error: err?.message || 'Syntax error' };
  }
}

export function createDefaultFundsState(todayKey = getLocalTodayKey()) {
  const monthKey = String(todayKey).slice(0, 7);
  return {
    activeTab: 'records',
    currencySymbol: '$',
    selectedMonthKey: monthKey,
    monthlyBudget: 0,
    statsPeriod: 'month',
    statsKind: 'expense',
    searchQuery: '',
    reimburseOnly: false,
    categories: [
      ...DEFAULT_EXPENSE_CATEGORIES.map((c) => ({ ...c })),
      ...DEFAULT_INCOME_CATEGORIES.map((c) => ({ ...c })),
    ],
    assets: DEFAULT_ASSETS.map((a) => ({ ...a })),
    records: [],
    adjustments: [],
  };
}

export function normalizeFundsState(raw, todayKey = getLocalTodayKey()) {
  const base = createDefaultFundsState(todayKey);
  if (!raw || typeof raw !== 'object') return base;

  const categories = Array.isArray(raw.categories) && raw.categories.length > 0
    ? raw.categories
        .filter((c) => c && c.id && c.name)
        .map((c) => ({
          id: String(c.id),
          name: String(c.name).trim(),
          kind: c.kind === 'income' ? 'income' : 'expense',
          icon: String(c.icon || 'tag'),
          builtin: Boolean(c.builtin),
        }))
    : base.categories;

  const assets = Array.isArray(raw.assets) && raw.assets.length > 0
    ? raw.assets
        .filter((a) => a && a.id && a.name)
        .map((a) => ({
          id: String(a.id),
          name: String(a.name).trim(),
          type: ACCOUNT_TYPES.includes(a.type) ? a.type : 'Cash',
          balance: roundMoney(a.balance),
          initBalance: roundMoney(a.initBalance ?? a.balance),
          includeInNetWorth: a.includeInNetWorth !== false,
          remark: String(a.remark || '').trim(),
        }))
    : base.assets;

  const records = Array.isArray(raw.records)
    ? raw.records
        .filter((r) => r && r.id && Number(r.amount) > 0)
        .map((r) => ({
          id: String(r.id),
          kind: r.kind === 'income' ? 'income' : r.kind === 'transfer' ? 'transfer' : 'expense',
          amount: Math.abs(roundMoney(r.amount)),
          categoryId: r.categoryId ? String(r.categoryId) : '',
          assetId: r.assetId ? String(r.assetId) : assets[0]?.id || '',
          toAssetId: r.toAssetId ? String(r.toAssetId) : '',
          dateKey: /^\d{4}-\d{2}-\d{2}$/.test(String(r.dateKey || '')) ? String(r.dateKey) : todayKey,
          timeLabel: String(r.timeLabel || ''),
          remark: String(r.remark || '').trim(),
          reimbursable: r.kind === 'expense' && Boolean(r.reimbursable),
          reimbursed: r.kind === 'expense' && Boolean(r.reimbursed),
          reimbursedAmount: roundMoney(r.reimbursedAmount || 0),
          reimbursedDateKey: r.reimbursedDateKey ? String(r.reimbursedDateKey) : null,
          createdAt: String(r.createdAt || new Date().toISOString()),
        }))
    : [];

  const adjustments = Array.isArray(raw.adjustments) ? raw.adjustments.slice(0, 100) : [];

  return {
    activeTab: FUNDS_TABS.includes(raw.activeTab) ? raw.activeTab : 'records',
    currencySymbol: typeof raw.currencySymbol === 'string' && raw.currencySymbol.trim() ? raw.currencySymbol.trim().slice(0, 3) : '$',
    selectedMonthKey: /^\d{4}-\d{2}$/.test(String(raw.selectedMonthKey || '')) ? String(raw.selectedMonthKey) : base.selectedMonthKey,
    monthlyBudget: Math.max(0, roundMoney(raw.monthlyBudget || 0)),
    statsPeriod: ['month', 'year', 'all'].includes(raw.statsPeriod) ? raw.statsPeriod : 'month',
    statsKind: raw.statsKind === 'income' ? 'income' : 'expense',
    searchQuery: String(raw.searchQuery || ''),
    reimburseOnly: Boolean(raw.reimburseOnly),
    categories,
    assets,
    records,
    adjustments,
  };
}

function applyAssetBalanceDelta(assets, assetId, delta) {
  if (!assetId || !delta) return assets;
  return assets.map((a) => (a.id === assetId ? { ...a, balance: roundMoney(a.balance + delta) } : a));
}

function applyRecordEffectToAssets(assets, rec, direction = 1) {
  const amt = roundMoney(rec.amount) * direction;
  if (rec.kind === 'expense') {
    let next = applyAssetBalanceDelta(assets, rec.assetId, -amt);
    if (rec.reimbursed && rec.reimbursedAmount > 0) {
      next = applyAssetBalanceDelta(next, rec.assetId, roundMoney(rec.reimbursedAmount) * direction);
    }
    return next;
  }
  if (rec.kind === 'income') {
    return applyAssetBalanceDelta(assets, rec.assetId, amt);
  }
  if (rec.kind === 'transfer') {
    let next = applyAssetBalanceDelta(assets, rec.assetId, -amt);
    next = applyAssetBalanceDelta(next, rec.toAssetId, amt);
    return next;
  }
  return assets;
}

export function addFundsRecord(fundsState, input, todayKey = getLocalTodayKey()) {
  const state = normalizeFundsState(fundsState, todayKey);
  const amount = Math.abs(roundMoney(input?.amount));
  if (!(amount > 0)) return { state, added: null, error: 'Enter an amount greater than 0' };

  const kind = input.kind === 'income' ? 'income' : input.kind === 'transfer' ? 'transfer' : 'expense';
  const assetId = String(input.assetId || state.assets[0]?.id || '');
  const toAssetId = kind === 'transfer' ? String(input.toAssetId || '') : '';

  if (kind === 'transfer' && (!toAssetId || toAssetId === assetId)) {
    return { state, added: null, error: 'Pick two different accounts for transfer' };
  }

  const defaultCat = state.categories.find((c) => c.kind === (kind === 'income' ? 'income' : 'expense'));
  const record = {
    id: String(input.id || `rec-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`),
    kind,
    amount,
    categoryId: kind === 'transfer' ? '' : String(input.categoryId || defaultCat?.id || ''),
    assetId,
    toAssetId,
    dateKey: /^\d{4}-\d{2}-\d{2}$/.test(String(input.dateKey || '')) ? String(input.dateKey) : todayKey,
    timeLabel: String(input.timeLabel || new Date().toTimeString().slice(0, 5)),
    remark: String(input.remark || '').trim(),
    reimbursable: kind === 'expense' && Boolean(input.reimbursable),
    reimbursed: false,
    reimbursedAmount: 0,
    reimbursedDateKey: null,
    createdAt: new Date().toISOString(),
  };

  const nextAssets = applyRecordEffectToAssets(state.assets, record, 1);
  return {
    state: {
      ...state,
      assets: nextAssets,
      records: [record, ...state.records],
    },
    added: record,
    error: null,
  };
}

export function deleteFundsRecord(fundsState, recordId, todayKey = getLocalTodayKey()) {
  const state = normalizeFundsState(fundsState, todayKey);
  const target = state.records.find((r) => r.id === String(recordId));
  if (!target) return { state, deleted: false };
  const nextAssets = applyRecordEffectToAssets(state.assets, target, -1);
  return {
    state: {
      ...state,
      assets: nextAssets,
      records: state.records.filter((r) => r.id !== target.id),
    },
    deleted: true,
  };
}

export function settleFundsReimbursement(fundsState, recordId, todayKey = getLocalTodayKey()) {
  const state = normalizeFundsState(fundsState, todayKey);
  const target = state.records.find((r) => r.id === String(recordId));
  if (!target || target.kind !== 'expense' || !target.reimbursable) {
    return { state, updated: false };
  }
  const willSettle = !target.reimbursed;
  const delta = willSettle ? target.amount : -roundMoney(target.reimbursedAmount || target.amount);
  const nextAssets = applyAssetBalanceDelta(state.assets, target.assetId, delta);
  const nextRecords = state.records.map((r) =>
    r.id === target.id
      ? {
          ...r,
          reimbursed: willSettle,
          reimbursedAmount: willSettle ? target.amount : 0,
          reimbursedDateKey: willSettle ? todayKey : null,
        }
      : r
  );
  return {
    state: { ...state, assets: nextAssets, records: nextRecords },
    updated: true,
  };
}

export function upsertFundsAsset(fundsState, input, todayKey = getLocalTodayKey()) {
  const state = normalizeFundsState(fundsState, todayKey);
  const name = String(input?.name || '').trim();
  if (!name) return { state, error: 'Account name is required' };
  const balance = roundMoney(input?.balance);
  const type = ACCOUNT_TYPES.includes(input?.type) ? input.type : 'Cash';
  const includeInNetWorth = input?.includeInNetWorth !== false;
  const remark = String(input?.remark || '').trim();

  if (input?.id) {
    const prev = state.assets.find((a) => a.id === String(input.id));
    if (!prev) return { state, error: 'Account not found' };
    const delta = roundMoney(balance - prev.balance);
    const nextAssets = state.assets.map((a) =>
      a.id === prev.id ? { ...a, name, type, balance, includeInNetWorth, remark } : a
    );
    const nextAdjustments =
      Math.abs(delta) > 0.001
        ? [
            {
              id: `adj-${Date.now()}-${Math.random().toString(16).slice(2, 5)}`,
              assetId: prev.id,
              previousBalance: prev.balance,
              newBalance: balance,
              delta,
              note: remark || 'Balance updated',
              dateKey: todayKey,
              createdAt: new Date().toISOString(),
            },
            ...state.adjustments.slice(0, 99),
          ]
        : state.adjustments;
    return { state: { ...state, assets: nextAssets, adjustments: nextAdjustments }, error: null };
  }

  const created = {
    id: `asset-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
    name,
    type,
    balance,
    initBalance: balance,
    includeInNetWorth,
    remark,
  };
  return { state: { ...state, assets: [...state.assets, created] }, error: null };
}

export function deleteFundsAsset(fundsState, assetId, todayKey = getLocalTodayKey()) {
  const state = normalizeFundsState(fundsState, todayKey);
  if (state.assets.length <= 1) {
    return { state, deleted: false, error: 'Keep at least one account' };
  }
  const hasRecords = state.records.some((r) => r.assetId === assetId || r.toAssetId === assetId);
  if (hasRecords) {
    return { state, deleted: false, error: 'Delete or reassign its transactions first' };
  }
  return {
    state: { ...state, assets: state.assets.filter((a) => a.id !== assetId) },
    deleted: true,
    error: null,
  };
}

export function addFundsCategory(fundsState, input, todayKey = getLocalTodayKey()) {
  const state = normalizeFundsState(fundsState, todayKey);
  const name = String(input?.name || '').trim();
  const kind = input?.kind === 'income' ? 'income' : 'expense';
  if (!name) return { state, error: 'Category name is required' };
  const exists = state.categories.some(
    (c) => c.kind === kind && c.name.toLowerCase() === name.toLowerCase()
  );
  if (exists) return { state, error: 'Category already exists' };
  const created = {
    id: `cat-${kind}-${Date.now()}-${Math.random().toString(16).slice(2, 5)}`,
    name,
    kind,
    icon: String(input?.icon || (kind === 'income' ? 'wallet' : 'tag')),
    builtin: false,
  };
  return { state: { ...state, categories: [...state.categories, created] }, error: null };
}

export function deleteFundsCategory(fundsState, categoryId, todayKey = getLocalTodayKey()) {
  const state = normalizeFundsState(fundsState, todayKey);
  const cat = state.categories.find((c) => c.id === String(categoryId));
  if (!cat || cat.builtin) return { state, deleted: false };
  return {
    state: { ...state, categories: state.categories.filter((c) => c.id !== cat.id) },
    deleted: true,
  };
}

export function computeNetWorthSummary(fundsState) {
  const state = normalizeFundsState(fundsState);
  let totalAssets = 0;
  let totalDebt = 0;
  for (const acc of state.assets) {
    if (!acc.includeInNetWorth) continue;
    if (acc.type === 'Credit' || acc.type === 'Debt' || acc.balance < 0) {
      if (acc.type === 'Credit' || acc.type === 'Debt') {
        totalDebt += Math.abs(acc.balance);
      } else {
        totalDebt += Math.abs(acc.balance);
      }
    } else {
      totalAssets += acc.balance;
    }
  }
  return {
    totalAssets: roundMoney(totalAssets),
    totalDebt: roundMoney(totalDebt),
    netWorth: roundMoney(totalAssets - totalDebt),
  };
}

export function computeMonthlySummary(fundsState, monthKeyArg = null) {
  const state = normalizeFundsState(fundsState);
  const monthKey = monthKeyArg || state.selectedMonthKey;
  let expense = 0;
  let income = 0;
  let pendingReimburse = 0;
  let count = 0;

  for (const r of state.records) {
    if (r.kind === 'expense' && r.reimbursable && !r.reimbursed) {
      pendingReimburse += r.amount;
    }
    if (!String(r.dateKey || '').startsWith(monthKey)) continue;
    count += 1;
    if (r.kind === 'expense') {
      const effective = r.reimbursed ? Math.max(0, r.amount - (r.reimbursedAmount || 0)) : r.amount;
      expense += effective;
    } else if (r.kind === 'income') {
      income += r.amount;
    }
  }

  expense = roundMoney(expense);
  income = roundMoney(income);
  const net = roundMoney(income - expense);
  const budget = roundMoney(state.monthlyBudget);
  const budgetRemaining = roundMoney(budget - expense);
  const budgetPct = budget > 0 ? Math.min(100, Math.round((expense / budget) * 100)) : 0;

  return {
    monthKey,
    expense,
    income,
    net,
    count,
    budget,
    budgetRemaining,
    budgetPct,
    overBudget: budget > 0 && expense > budget,
    pendingReimburse: roundMoney(pendingReimburse),
  };
}

export function computeFundsStatistics(fundsState, opts = {}) {
  const state = normalizeFundsState(fundsState);
  const period = opts.period || state.statsPeriod || 'month';
  const kind = opts.kind || state.statsKind || 'expense';
  const monthKey = opts.monthKey || state.selectedMonthKey;
  const yearKey = monthKey.slice(0, 4);

  const inPeriod = state.records.filter((r) => {
    if (r.kind !== 'expense' && r.kind !== 'income') return false;
    if (period === 'month') return r.dateKey.startsWith(monthKey);
    if (period === 'year') return r.dateKey.startsWith(yearKey);
    return true;
  });

  const catMap = new Map(state.categories.map((c) => [c.id, c]));
  const bucket = new Map();
  let totalForKind = 0;
  let totalExpense = 0;
  let totalIncome = 0;

  for (const r of inPeriod) {
    const val =
      r.kind === 'expense' && r.reimbursed
        ? Math.max(0, roundMoney(r.amount - (r.reimbursedAmount || 0)))
        : r.amount;
    if (r.kind === 'expense') totalExpense += val;
    else totalIncome += val;
    if (r.kind !== kind) continue;
    totalForKind += val;
    const cat = catMap.get(r.categoryId);
    const catId = cat ? cat.id : `un-${kind}`;
    const prev = bucket.get(catId) || {
      categoryId: catId,
      name: cat ? cat.name : kind === 'income' ? 'Other Income' : 'Other',
      amount: 0,
      count: 0,
    };
    prev.amount = roundMoney(prev.amount + val);
    prev.count += 1;
    bucket.set(catId, prev);
  }

  totalForKind = roundMoney(totalForKind);
  const breakdown = Array.from(bucket.values())
    .sort((a, b) => b.amount - a.amount)
    .map((row, idx) => ({
      ...row,
      pct: totalForKind > 0 ? Math.round((row.amount / totalForKind) * 1000) / 10 : 0,
      color: PIE_CHART_PALETTE[idx % PIE_CHART_PALETTE.length],
    }));

  // Build daily/monthly trend bars
  const trendMap = new Map();
  for (const r of inPeriod) {
    if (r.kind !== kind) continue;
    const key = period === 'month' ? r.dateKey.slice(8, 10) : period === 'year' ? r.dateKey.slice(5, 7) : r.dateKey.slice(0, 7);
    const val =
      r.kind === 'expense' && r.reimbursed
        ? Math.max(0, roundMoney(r.amount - (r.reimbursedAmount || 0)))
        : r.amount;
    trendMap.set(key, roundMoney((trendMap.get(key) || 0) + val));
  }
  const trend = Array.from(trendMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([label, amount]) => ({ label, amount }));

  return {
    period,
    kind,
    totalForKind,
    totalExpense: roundMoney(totalExpense),
    totalIncome: roundMoney(totalIncome),
    breakdown,
    trend,
  };
}

export function filterAndGroupFundsRecords(fundsState, opts = {}) {
  const state = normalizeFundsState(fundsState);
  const monthKey = opts.monthKey || state.selectedMonthKey;
  const query = String(opts.searchQuery ?? state.searchQuery ?? '').trim().toLowerCase();
  const reimburseOnly = Boolean(opts.reimburseOnly ?? state.reimburseOnly);
  const assetFilterId = opts.assetId || null;

  const catMap = new Map(state.categories.map((c) => [c.id, c]));
  const accMap = new Map(state.assets.map((a) => [a.id, a]));

  const filtered = state.records
    .filter((r) => {
      if (assetFilterId && r.assetId !== assetFilterId && r.toAssetId !== assetFilterId) return false;
      if (reimburseOnly) return r.kind === 'expense' && r.reimbursable;
      if (!query && !assetFilterId && !String(r.dateKey || '').startsWith(monthKey)) return false;
      if (!query) return true;
      const catName = (catMap.get(r.categoryId)?.name || '').toLowerCase();
      const accName = (accMap.get(r.assetId)?.name || '').toLowerCase();
      const toAccName = (accMap.get(r.toAssetId)?.name || '').toLowerCase();
      return (
        catName.includes(query) ||
        accName.includes(query) ||
        toAccName.includes(query) ||
        String(r.remark || '').toLowerCase().includes(query) ||
        String(r.amount).includes(query)
      );
    })
    .sort((a, b) => b.dateKey.localeCompare(a.dateKey) || b.createdAt.localeCompare(a.createdAt));

  const groupsMap = new Map();
  for (const r of filtered) {
    const grp = groupsMap.get(r.dateKey) || { dateKey: r.dateKey, items: [], expense: 0, income: 0 };
    grp.items.push(r);
    if (r.kind === 'expense') grp.expense = roundMoney(grp.expense + r.amount);
    else if (r.kind === 'income') grp.income = roundMoney(grp.income + r.amount);
    groupsMap.set(r.dateKey, grp);
  }

  return Array.from(groupsMap.values());
}

export function exportFundsRecordsCsv(fundsState) {
  const state = normalizeFundsState(fundsState);
  const catMap = new Map(state.categories.map((c) => [c.id, c.name]));
  const accMap = new Map(state.assets.map((a) => [a.id, a.name]));
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = ['Date,Kind,Category,Account,ToAccount,Amount,Reimbursable,Reimbursed,Remark'];
  for (const r of state.records) {
    lines.push(
      [
        r.dateKey,
        r.kind,
        r.kind === 'transfer' ? 'Transfer' : catMap.get(r.categoryId) || 'Other',
        accMap.get(r.assetId) || '',
        accMap.get(r.toAssetId) || '',
        r.amount,
        r.reimbursable ? 'yes' : 'no',
        r.reimbursed ? 'yes' : 'no',
        r.remark,
      ]
        .map(esc)
        .join(',')
    );
  }
  return lines.join('\n');
}

// ============================================================================
// BROWSER UI CONTROLLER (Profile -> Funds)
// ============================================================================

const fundsModal = {
  open: false,
  mode: 'record', // 'record' | 'account' | 'budget' | 'category'
  recordKind: 'expense',
  expr: '0',
  categoryId: '',
  assetId: '',
  toAssetId: '',
  dateKey: '',
  remark: '',
  reimbursable: false,
  accountId: null,
  accName: '',
  accType: 'Cash',
  accBalance: '0',
  accInclude: true,
  accRemark: '',
  catKind: 'expense',
  catName: '',
  budgetVal: '0',
  selectedAssetFilterId: null,
};

function getHost() {
  return typeof window !== 'undefined' ? window.__StructuredFundsHost || null : null;
}

function getFundsState() {
  const host = getHost();
  if (host && typeof host.getFundsState === 'function') {
    return normalizeFundsState(host.getFundsState(), host.getTodayKey?.());
  }
  return createDefaultFundsState();
}

function commitFundsState(nextState) {
  const host = getHost();
  const normalized = normalizeFundsState(nextState, host?.getTodayKey?.());
  if (host && typeof host.setFundsState === 'function') {
    host.setFundsState(normalized);
    host.saveAndSync?.();
  }
  return normalized;
}

function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatMonthTitle(monthKey) {
  const [y, m] = String(monthKey || '').split('-').map(Number);
  if (!y || !m) return monthKey;
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

function shiftMonthKey(monthKey, delta) {
  const [y, m] = String(monthKey || '').split('-').map(Number);
  const dt = new Date(y || 2026, (m || 1) - 1 + delta, 1);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
}

function formatDateHeading(dateKey, todayKey) {
  if (dateKey === todayKey) return 'Today';
  const parts = String(dateKey).split('-').map(Number);
  if (parts.length !== 3) return dateKey;
  const dt = new Date(parts[0], parts[1] - 1, parts[2]);
  return dt.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

function renderRecordsTab(funds) {
  const todayKey = getHost()?.getTodayKey?.() || getLocalTodayKey();
  const summary = computeMonthlySummary(funds, funds.selectedMonthKey);
  const groups = filterAndGroupFundsRecords(funds, { assetId: fundsModal.selectedAssetFilterId });
  const catMap = new Map(funds.categories.map((c) => [c.id, c]));
  const accMap = new Map(funds.assets.map((a) => [a.id, a]));
  const sym = funds.currencySymbol;
  const activeAssetFilter = fundsModal.selectedAssetFilterId ? accMap.get(fundsModal.selectedAssetFilterId) : null;

  return `
    <div class="space-y-3.5">
      <div class="flex items-center justify-between gap-2 flex-wrap">
        <div class="inline-flex items-center gap-1 bg-cardbg/90 border border-borderline/75 rounded-xl p-1">
          <button type="button" data-funds-month-delta="-1" class="tactile-btn w-8 h-8 rounded-lg hover:bg-pillbg text-secondarytext hover:text-primarytext flex items-center justify-center transition" aria-label="Previous Month">‹</button>
          <span class="px-2 text-xs font-semibold text-primarytext tabular-nums">${escHtml(formatMonthTitle(funds.selectedMonthKey))}</span>
          <button type="button" data-funds-month-delta="1" class="tactile-btn w-8 h-8 rounded-lg hover:bg-pillbg text-secondarytext hover:text-primarytext flex items-center justify-center transition" aria-label="Next Month">›</button>
        </div>
        <div class="flex items-center gap-1.5 flex-wrap">
          <button type="button" data-funds-toggle-reimburse class="tactile-btn min-h-[34px] px-2.5 py-1 rounded-xl border text-xs font-semibold transition ${
            funds.reimburseOnly
              ? 'bg-coral text-onaccent border-coral'
              : 'bg-cardbg/90 border-borderline/75 text-secondarytext hover:text-primarytext'
          }">Reimburse${summary.pendingReimburse > 0 ? ` · ${escHtml(formatMoney(summary.pendingReimburse, sym))}` : ''}</button>
          <button type="button" data-funds-open-budget class="tactile-btn min-h-[34px] px-2.5 py-1 rounded-xl bg-cardbg/90 border border-borderline/75 hover:border-coral text-xs font-semibold text-primarytext transition">Budget</button>
          <button type="button" data-funds-open-add="record" class="tactile-btn min-h-[34px] px-3 py-1 rounded-xl bg-coral text-onaccent text-xs font-semibold transition">+ Record</button>
        </div>
      </div>

      ${
        activeAssetFilter
          ? `<div class="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-cardbg/90 border border-coral/45 text-xs">
              <span class="text-secondarytext">Filtered by account: <strong class="text-primarytext">${escHtml(activeAssetFilter.name)}</strong></span>
              <button type="button" data-funds-clear-asset-filter class="text-coral font-semibold hover:underline">Clear</button>
            </div>`
          : ''
      }

      <div class="bg-cardbg/90 border border-borderline/75 rounded-2xl p-4 space-y-3">
        <div class="grid grid-cols-3 gap-2">
          <div>
            <p class="text-[11px] text-secondarytext">Expense</p>
            <p class="font-display text-base font-bold text-coral tabular-nums">${escHtml(formatMoney(summary.expense, sym))}</p>
          </div>
          <div>
            <p class="text-[11px] text-secondarytext">Income</p>
            <p class="font-display text-base font-bold text-lime tabular-nums">${escHtml(formatMoney(summary.income, sym))}</p>
          </div>
          <div class="text-right">
            <p class="text-[11px] text-secondarytext">Net</p>
            <p class="font-display text-base font-bold text-primarytext tabular-nums">${escHtml(formatMoney(summary.net, sym, { showPlus: true }))}</p>
          </div>
        </div>
        ${
          summary.budget > 0
            ? `<div class="pt-2 border-t border-borderline/60 space-y-1.5">
                <div class="flex items-center justify-between text-[11px] tabular-nums">
                  <span class="text-secondarytext">Monthly Budget (${escHtml(formatMoney(summary.budget, sym))})</span>
                  <span class="font-semibold ${summary.overBudget ? 'text-primarytext underline' : 'text-primarytext'}">${
                    summary.overBudget
                      ? `Over by ${escHtml(formatMoney(Math.abs(summary.budgetRemaining), sym))}`
                      : `${escHtml(formatMoney(summary.budgetRemaining, sym))} left`
                  }</span>
                </div>
                <div class="w-full h-1.5 rounded-full bg-pillbg overflow-hidden">
                  <div class="h-full rounded-full ${summary.overBudget ? 'bg-primarytext' : 'bg-coral'} transition-all" style="width:${summary.budgetPct}%"></div>
                </div>
              </div>`
            : ''
        }
      </div>

      <input
        type="search"
        data-funds-search-input
        value="${escHtml(funds.searchQuery)}"
        placeholder="Search records by category, account, remark, or amount..."
        class="w-full min-h-[38px] bg-cardbg/90 border border-borderline/75 focus:border-coral rounded-xl px-3 py-2 text-xs text-primarytext placeholder-mutedtext focus:outline-none"
      />

      ${
        groups.length === 0
          ? `<div class="bg-cardbg/90 border border-borderline/75 rounded-2xl p-6 text-center space-y-2">
              <p class="font-display text-sm font-bold text-primarytext">No records for this view</p>
              <p class="text-xs text-secondarytext">Tap + Record to log an expense, income, or wallet transfer with the MoneyPig calculator keypad.</p>
            </div>`
          : groups
              .map(
                (grp) => `
              <div class="bg-cardbg/90 border border-borderline/75 rounded-2xl overflow-hidden">
                <div class="px-3.5 py-2 bg-pillbg/40 border-b border-borderline/60 flex items-center justify-between text-[11px] tabular-nums">
                  <span class="font-semibold text-primarytext">${escHtml(formatDateHeading(grp.dateKey, todayKey))}</span>
                  <span class="text-secondarytext">${
                    grp.income > 0 ? `+${escHtml(formatMoney(grp.income, sym))} ` : ''
                  }${grp.expense > 0 ? `-${escHtml(formatMoney(grp.expense, sym))}` : ''}</span>
                </div>
                <div class="divide-y divide-borderline/55">
                  ${grp.items
                    .map((item) => {
                      const catName = item.kind === 'transfer' ? 'Transfer' : catMap.get(item.categoryId)?.name || 'Other';
                      const accName = accMap.get(item.assetId)?.name || 'Account';
                      const toAccName = item.toAssetId ? accMap.get(item.toAssetId)?.name || '' : '';
                      const amtText =
                        item.kind === 'income'
                          ? formatMoney(item.amount, sym, { showPlus: true })
                          : item.kind === 'transfer'
                            ? formatMoney(item.amount, sym)
                            : formatMoney(-item.amount, sym);
                      const amtCls =
                        item.kind === 'income' ? 'text-lime' : item.kind === 'transfer' ? 'text-secondarytext' : 'text-coral';
                      return `
                        <div class="px-3.5 py-2.5 flex items-center justify-between gap-2.5">
                          <div class="min-w-0 flex-1">
                            <div class="flex items-center gap-1.5 flex-wrap">
                              <span class="text-xs font-semibold text-primarytext truncate">${escHtml(catName)}</span>
                              <span class="text-[10.5px] text-mutedtext truncate">${
                                item.kind === 'transfer' ? `${escHtml(accName)} → ${escHtml(toAccName)}` : escHtml(accName)
                              }</span>
                              ${
                                item.reimbursable
                                  ? `<button type="button" data-funds-settle-reimburse="${escHtml(item.id)}" class="px-1.5 py-0.5 rounded-full text-[10px] font-semibold border transition ${
                                      item.reimbursed
                                        ? 'bg-lime/15 text-lime border-lime/40'
                                        : 'bg-pillbg text-amber border-borderline hover:border-coral'
                                    }">${item.reimbursed ? 'Reimbursed ✓' : 'Settle'}</button>`
                                  : ''
                              }
                            </div>
                            ${item.remark ? `<p class="text-[11px] text-secondarytext truncate mt-0.5">${escHtml(item.remark)}</p>` : ''}
                          </div>
                          <div class="flex items-center gap-2 flex-shrink-0">
                            <span class="text-xs font-bold tabular-nums ${amtCls}">${escHtml(amtText)}</span>
                            <button type="button" data-funds-delete-record="${escHtml(item.id)}" class="w-7 h-7 rounded-lg hover:bg-pillbg text-mutedtext hover:text-coral flex items-center justify-center transition" aria-label="Delete record">×</button>
                          </div>
                        </div>
                      `;
                    })
                    .join('')}
                </div>
              </div>
            `
              )
              .join('')
      }
    </div>
  `;
}

function buildPieSvg(breakdown) {
  if (!breakdown.length) {
    return `<svg viewBox="0 0 120 120" class="w-28 h-28 flex-shrink-0"><circle cx="60" cy="60" r="46" fill="none" stroke="rgb(var(--color-pillbg))" stroke-width="16"/></svg>`;
  }
  const r = 44;
  const c = 2 * Math.PI * r;
  let offset = 0;
  const total = breakdown.reduce((acc, row) => acc + row.amount, 0) || 1;
  const slices = breakdown
    .map((row) => {
      const len = (row.amount / total) * c;
      const seg = `<circle cx="60" cy="60" r="${r}" fill="none" stroke="${row.color}" stroke-width="18" stroke-dasharray="${len.toFixed(2)} ${c.toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 60 60)"/>`;
      offset += len;
      return seg;
    })
    .join('');
  return `<svg viewBox="0 0 120 120" class="w-28 h-28 flex-shrink-0">${slices}<circle cx="60" cy="60" r="28" fill="rgb(var(--color-cardbg))"/></svg>`;
}

function renderStatisticsTab(funds) {
  const stats = computeFundsStatistics(funds);
  const sym = funds.currencySymbol;
  const maxTrend = stats.trend.reduce((mx, t) => Math.max(mx, t.amount), 0) || 1;

  return `
    <div class="space-y-3.5">
      <div class="flex items-center justify-between gap-2 flex-wrap">
        <div class="inline-flex items-center p-0.5 rounded-xl bg-cardbg border border-borderline/75">
          ${['month', 'year', 'all']
            .map(
              (p) => `<button type="button" data-funds-stats-period="${p}" class="tactile-btn px-2.5 py-1 rounded-lg text-xs font-semibold capitalize transition ${
                stats.period === p ? 'bg-pillbg text-primarytext' : 'text-secondarytext hover:text-primarytext'
              }">${p}</button>`
            )
            .join('')}
        </div>
        <div class="inline-flex items-center p-0.5 rounded-xl bg-cardbg border border-borderline/75">
          ${['expense', 'income']
            .map(
              (k) => `<button type="button" data-funds-stats-kind="${k}" class="tactile-btn px-2.5 py-1 rounded-lg text-xs font-semibold capitalize transition ${
                stats.kind === k ? 'bg-coral text-onaccent' : 'text-secondarytext hover:text-primarytext'
              }">${k}</button>`
            )
            .join('')}
        </div>
      </div>

      <div class="bg-cardbg/90 border border-borderline/75 rounded-2xl p-4 flex items-center gap-4">
        ${buildPieSvg(stats.breakdown)}
        <div class="min-w-0 flex-1 space-y-1.5">
          <p class="text-[11px] uppercase tracking-wide text-mutedtext font-semibold">${escHtml(stats.period)} ${escHtml(stats.kind)}</p>
          <p class="font-display text-xl font-bold text-primarytext tabular-nums">${escHtml(formatMoney(stats.totalForKind, sym))}</p>
          <p class="text-[11px] text-secondarytext tabular-nums">Expense ${escHtml(formatMoney(stats.totalExpense, sym))} · Income ${escHtml(formatMoney(stats.totalIncome, sym))}</p>
        </div>
      </div>

      <div class="bg-cardbg/90 border border-borderline/75 rounded-2xl p-4 space-y-2.5">
        <p class="text-xs font-semibold text-primarytext">Category Breakdown</p>
        ${
          stats.breakdown.length === 0
            ? `<p class="text-xs text-mutedtext py-2">No ${escHtml(stats.kind)} records in this period yet.</p>`
            : stats.breakdown
                .map(
                  (row) => `
                  <div class="space-y-1">
                    <div class="flex items-center justify-between text-xs gap-2">
                      <span class="flex items-center gap-2 min-w-0">
                        <span class="w-2.5 h-2.5 rounded-full flex-shrink-0" style="background:${row.color}"></span>
                        <span class="text-primarytext font-medium truncate">${escHtml(row.name)}</span>
                        <span class="text-[10.5px] text-mutedtext">(${row.count})</span>
                      </span>
                      <span class="font-semibold text-primarytext tabular-nums whitespace-nowrap">${escHtml(formatMoney(row.amount, sym))} · ${row.pct}%</span>
                    </div>
                    <div class="w-full h-1.5 rounded-full bg-pillbg overflow-hidden">
                      <div class="h-full rounded-full" style="width:${Math.min(100, row.pct)}%;background:${row.color}"></div>
                    </div>
                  </div>
                `
                )
                .join('')
        }
      </div>

      ${
        stats.trend.length > 0
          ? `<div class="bg-cardbg/90 border border-borderline/75 rounded-2xl p-4 space-y-2.5">
              <p class="text-xs font-semibold text-primarytext">Trend</p>
              <div class="flex items-end gap-1.5 h-24 pt-2 overflow-x-auto no-scrollbar">
                ${stats.trend
                  .map((pt) => {
                    const hPct = Math.max(8, Math.round((pt.amount / maxTrend) * 100));
                    return `
                      <div class="flex flex-col items-center justify-end gap-1 min-w-[26px] h-full flex-1">
                        <div class="w-full max-w-[22px] rounded-t-md bg-coral/85" style="height:${hPct}%" title="${escHtml(pt.label)}: ${escHtml(formatMoney(pt.amount, sym))}"></div>
                        <span class="text-[9.5px] text-mutedtext tabular-nums">${escHtml(pt.label)}</span>
                      </div>
                    `;
                  })
                  .join('')}
              </div>
            </div>`
          : ''
      }
    </div>
  `;
}

function renderAssetsTab(funds) {
  const nw = computeNetWorthSummary(funds);
  const sym = funds.currencySymbol;
  return `
    <div class="space-y-3.5">
      <div class="bg-cardbg/90 border border-borderline/75 rounded-2xl p-4 space-y-2.5">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <div>
            <p class="text-[11px] text-secondarytext">Net Worth</p>
            <p class="font-display text-xl font-bold text-primarytext tabular-nums">${escHtml(formatMoney(nw.netWorth, sym))}</p>
          </div>
          <div class="flex items-center gap-1.5">
            <button type="button" data-funds-open-transfer class="tactile-btn min-h-[34px] px-3 py-1 rounded-xl bg-pillbg border border-borderline hover:border-coral text-xs font-semibold text-primarytext transition">⇄ Transfer</button>
            <button type="button" data-funds-open-add="account" class="tactile-btn min-h-[34px] px-3 py-1 rounded-xl bg-coral text-onaccent text-xs font-semibold transition">+ Account</button>
          </div>
        </div>
        <div class="flex items-center gap-4 text-[11px] tabular-nums text-secondarytext pt-1 border-t border-borderline/60">
          <span>Assets: <strong class="text-lime">${escHtml(formatMoney(nw.totalAssets, sym))}</strong></span>
          <span>Liabilities: <strong class="text-coral">${escHtml(formatMoney(nw.totalDebt, sym))}</strong></span>
        </div>
      </div>

      <div class="bg-cardbg/90 border border-borderline/75 rounded-2xl divide-y divide-borderline/60 overflow-hidden">
        ${funds.assets
          .map(
            (acc) => `
            <div class="px-4 py-3 flex items-center justify-between gap-2">
              <div class="min-w-0 flex-1">
                <div class="flex items-center gap-2">
                  <span class="text-sm font-bold text-primarytext truncate">${escHtml(acc.name)}</span>
                  <span class="px-1.5 py-0.5 rounded-md bg-pillbg text-[10px] font-medium text-secondarytext">${escHtml(acc.type)}</span>
                </div>
                ${acc.remark ? `<p class="text-[11px] text-secondarytext truncate mt-0.5">${escHtml(acc.remark)}</p>` : ''}
              </div>
              <div class="flex items-center gap-1.5 flex-shrink-0">
                <span class="text-sm font-bold tabular-nums ${acc.balance < 0 ? 'text-coral' : 'text-primarytext'} mr-1">${escHtml(formatMoney(acc.balance, sym))}</span>
                <button type="button" data-funds-filter-asset="${escHtml(acc.id)}" class="px-2 py-1 rounded-lg bg-pillbg hover:border-coral border border-borderline text-[11px] text-secondarytext hover:text-primarytext transition">Ledger</button>
                <button type="button" data-funds-edit-asset="${escHtml(acc.id)}" class="px-2 py-1 rounded-lg bg-pillbg hover:border-coral border border-borderline text-[11px] text-primarytext transition">Edit</button>
              </div>
            </div>
          `
          )
          .join('')}
      </div>
    </div>
  `;
}

function renderCategoriesTab(funds) {
  const expenseCats = funds.categories.filter((c) => c.kind === 'expense');
  const incomeCats = funds.categories.filter((c) => c.kind === 'income');

  return `
    <div class="space-y-4">
      <div class="bg-cardbg/90 border border-borderline/75 rounded-2xl p-4 space-y-3">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <div>
            <p class="text-xs font-bold text-primarytext">Bookkeeping Preferences</p>
            <p class="text-[11px] text-secondarytext">Currency, monthly budget &amp; CSV backup</p>
          </div>
          <button type="button" data-funds-export-csv class="tactile-btn min-h-[32px] px-2.5 py-1 rounded-xl bg-pillbg border border-borderline hover:border-coral text-xs font-semibold text-primarytext transition">Export CSV</button>
        </div>
        <div class="flex items-center gap-1.5 flex-wrap">
          ${CURRENCY_OPTIONS.map(
            (opt) => `<button type="button" data-funds-currency="${escHtml(opt.symbol)}" class="tactile-btn px-2.5 py-1 rounded-lg border text-xs font-semibold transition ${
              funds.currencySymbol === opt.symbol
                ? 'bg-coral text-onaccent border-coral'
                : 'bg-pillbg border-borderline text-secondarytext hover:text-primarytext'
            }">${escHtml(opt.label)}</button>`
          ).join('')}
        </div>
      </div>

      ${['expense', 'income']
        .map((kind) => {
          const list = kind === 'expense' ? expenseCats : incomeCats;
          return `
            <div class="bg-cardbg/90 border border-borderline/75 rounded-2xl p-4 space-y-2.5">
              <div class="flex items-center justify-between">
                <p class="text-xs font-bold text-primarytext capitalize">${kind} Categories (${list.length})</p>
                <button type="button" data-funds-add-cat-kind="${kind}" class="text-xs font-semibold text-coral hover:underline">+ Add ${kind}</button>
              </div>
              <div class="flex flex-wrap gap-1.5">
                ${list
                  .map(
                    (c) => `
                    <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-pillbg border border-borderline text-xs text-primarytext">
                      <span>${escHtml(c.name)}</span>
                      ${
                        c.builtin
                          ? ''
                          : `<button type="button" data-funds-del-cat="${escHtml(c.id)}" class="text-mutedtext hover:text-coral font-bold ml-0.5" aria-label="Delete ${escHtml(c.name)}">×</button>`
                      }
                    </span>
                  `
                  )
                  .join('')}
              </div>
            </div>
          `;
        })
        .join('')}
    </div>
  `;
}

function renderFundsModalHtml(funds) {
  if (!fundsModal.open) return '';
  const sym = funds.currencySymbol;
  let bodyHtml = '';

  if (fundsModal.mode === 'record') {
    const kind = fundsModal.recordKind;
    const cats = funds.categories.filter((c) => c.kind === (kind === 'income' ? 'income' : 'expense'));
    const evalRes = evaluateCalculatorExpression(fundsModal.expr);
    const padKeys = ['7', '8', '9', '⌫', '4', '5', '6', '+', '1', '2', '3', '-', '.', '0', '=', 'SAVE'];

    bodyHtml = `
      <div class="space-y-3">
        <div class="flex items-center justify-between gap-2">
          <div class="inline-flex p-0.5 rounded-xl bg-pillbg border border-borderline">
            ${['expense', 'income', 'transfer']
              .map(
                (k) => `<button type="button" data-funds-modal-kind="${k}" class="px-2.5 py-1 rounded-lg text-xs font-semibold capitalize transition ${
                  kind === k ? 'bg-coral text-onaccent' : 'text-secondarytext hover:text-primarytext'
                }">${k}</button>`
              )
              .join('')}
          </div>
          <button type="button" data-funds-close-modal class="w-8 h-8 rounded-full hover:bg-pillbg text-secondarytext flex items-center justify-center">×</button>
        </div>

        <div class="bg-pillbg/75 border border-borderline rounded-xl px-3.5 py-2.5 flex items-baseline justify-between gap-2">
          <span class="text-xs text-secondarytext">Amount (${escHtml(sym)})</span>
          <div class="text-right">
            <span class="font-display text-lg font-bold text-primarytext tabular-nums">${escHtml(fundsModal.expr || '0')}</span>
            ${
              /[+\-*/]/.test(fundsModal.expr) && evalRes.ok
                ? `<span class="block text-[10.5px] text-coral tabular-nums">= ${escHtml(formatMoney(evalRes.value, sym))}</span>`
                : ''
            }
          </div>
        </div>

        ${
          kind === 'transfer'
            ? `<div class="grid grid-cols-2 gap-2">
                <label class="space-y-1 text-[11px] text-secondarytext">
                  <span>From Account</span>
                  <select data-funds-field="assetId" class="w-full min-h-[36px] bg-pillbg border border-borderline rounded-xl px-2.5 text-xs text-primarytext">
                    ${funds.assets.map((a) => `<option value="${escHtml(a.id)}" ${fundsModal.assetId === a.id ? 'selected' : ''}>${escHtml(a.name)}</option>`).join('')}
                  </select>
                </label>
                <label class="space-y-1 text-[11px] text-secondarytext">
                  <span>To Account</span>
                  <select data-funds-field="toAssetId" class="w-full min-h-[36px] bg-pillbg border border-borderline rounded-xl px-2.5 text-xs text-primarytext">
                    ${funds.assets.map((a) => `<option value="${escHtml(a.id)}" ${fundsModal.toAssetId === a.id ? 'selected' : ''}>${escHtml(a.name)}</option>`).join('')}
                  </select>
                </label>
              </div>`
            : `<div class="space-y-1.5">
                <p class="text-[11px] text-secondarytext">Category</p>
                <div class="grid grid-cols-3 gap-1.5 max-h-28 overflow-y-auto">
                  ${cats
                    .map(
                      (c) => `<button type="button" data-funds-pick-cat="${escHtml(c.id)}" class="px-2 py-1.5 rounded-xl border text-[11px] font-medium truncate transition ${
                        fundsModal.categoryId === c.id
                          ? 'bg-coral/20 border-coral text-primarytext font-semibold'
                          : 'bg-pillbg border-borderline text-secondarytext hover:text-primarytext'
                      }">${escHtml(c.name)}</button>`
                    )
                    .join('')}
                </div>
              </div>`
        }

        <div class="grid grid-cols-2 gap-2">
          ${
            kind !== 'transfer'
              ? `<label class="space-y-1 text-[11px] text-secondarytext">
                  <span>Account</span>
                  <select data-funds-field="assetId" class="w-full min-h-[34px] bg-pillbg border border-borderline rounded-xl px-2.5 text-xs text-primarytext">
                    ${funds.assets.map((a) => `<option value="${escHtml(a.id)}" ${fundsModal.assetId === a.id ? 'selected' : ''}>${escHtml(a.name)}</option>`).join('')}
                  </select>
                </label>`
              : ''
          }
          <label class="space-y-1 text-[11px] text-secondarytext">
            <span>Date</span>
            <input type="date" data-funds-field="dateKey" value="${escHtml(fundsModal.dateKey)}" class="w-full min-h-[34px] bg-pillbg border border-borderline rounded-xl px-2.5 text-xs text-primarytext"/>
          </label>
        </div>

        <div class="flex items-center gap-2">
          <input type="text" data-funds-field="remark" value="${escHtml(fundsModal.remark)}" placeholder="Remark / note..." class="flex-1 min-h-[34px] bg-pillbg border border-borderline rounded-xl px-3 text-xs text-primarytext placeholder-mutedtext"/>
          ${
            kind === 'expense'
              ? `<label class="inline-flex items-center gap-1.5 text-[11px] text-secondarytext whitespace-nowrap cursor-pointer">
                  <input type="checkbox" data-funds-field="reimbursable" ${fundsModal.reimbursable ? 'checked' : ''} class="accent-coral"/>
                  <span>Reimburse</span>
                </label>`
              : ''
          }
        </div>

        <div class="grid grid-cols-4 gap-1.5 pt-1">
          ${padKeys
            .map((k) => {
              const isSave = k === 'SAVE';
              return `<button type="button" data-funds-pad="${k}" class="tactile-btn h-10 rounded-xl border text-xs font-bold transition ${
                isSave
                  ? 'bg-coral border-coral text-onaccent'
                  : 'bg-pillbg border-borderline hover:border-coral text-primarytext'
              }">${k}</button>`;
            })
            .join('')}
        </div>
      </div>
    `;
  } else if (fundsModal.mode === 'account') {
    bodyHtml = `
      <div class="space-y-3">
        <div class="flex items-center justify-between">
          <p class="font-display text-sm font-bold text-primarytext">${fundsModal.accountId ? 'Edit Account' : 'Add Account'}</p>
          <button type="button" data-funds-close-modal class="w-8 h-8 rounded-full hover:bg-pillbg text-secondarytext">×</button>
        </div>
        <input type="text" data-funds-acc-field="accName" value="${escHtml(fundsModal.accName)}" placeholder="Account name (e.g. Visa, Cash)" class="w-full min-h-[38px] bg-pillbg border border-borderline rounded-xl px-3 text-xs text-primarytext"/>
        <div class="grid grid-cols-2 gap-2">
          <select data-funds-acc-field="accType" class="min-h-[38px] bg-pillbg border border-borderline rounded-xl px-2.5 text-xs text-primarytext">
            ${ACCOUNT_TYPES.map((t) => `<option value="${t}" ${fundsModal.accType === t ? 'selected' : ''}>${t}</option>`).join('')}
          </select>
          <input type="number" step="0.01" data-funds-acc-field="accBalance" value="${escHtml(fundsModal.accBalance)}" placeholder="Balance" class="min-h-[38px] bg-pillbg border border-borderline rounded-xl px-3 text-xs text-primarytext tabular-nums"/>
        </div>
        <input type="text" data-funds-acc-field="accRemark" value="${escHtml(fundsModal.accRemark)}" placeholder="Remark (optional)" class="w-full min-h-[36px] bg-pillbg border border-borderline rounded-xl px-3 text-xs text-primarytext"/>
        <div class="flex items-center justify-between gap-2 pt-1">
          ${
            fundsModal.accountId
              ? `<button type="button" data-funds-delete-account="${escHtml(fundsModal.accountId)}" class="px-3 py-2 rounded-xl border border-borderline hover:border-primarytext/60 text-xs font-semibold text-secondarytext hover:text-primarytext">Delete</button>`
              : '<span></span>'
          }
          <button type="button" data-funds-save-account class="tactile-btn px-4 py-2 rounded-xl bg-coral text-onaccent text-xs font-semibold">Save Account</button>
        </div>
      </div>
    `;
  } else if (fundsModal.mode === 'budget') {
    bodyHtml = `
      <div class="space-y-3">
        <div class="flex items-center justify-between">
          <p class="font-display text-sm font-bold text-primarytext">Monthly Budget</p>
          <button type="button" data-funds-close-modal class="w-8 h-8 rounded-full hover:bg-pillbg text-secondarytext">×</button>
        </div>
        <input type="number" step="1" min="0" data-funds-budget-input value="${escHtml(fundsModal.budgetVal)}" placeholder="Monthly budget limit (0 = off)" class="w-full min-h-[40px] bg-pillbg border border-borderline rounded-xl px-3 text-sm text-primarytext tabular-nums"/>
        <div class="flex justify-end gap-2">
          <button type="button" data-funds-close-modal class="px-3 py-1.5 rounded-xl bg-pillbg text-xs text-secondarytext">Cancel</button>
          <button type="button" data-funds-save-budget class="px-4 py-1.5 rounded-xl bg-coral text-onaccent text-xs font-semibold">Save</button>
        </div>
      </div>
    `;
  } else if (fundsModal.mode === 'category') {
    bodyHtml = `
      <div class="space-y-3">
        <div class="flex items-center justify-between">
          <p class="font-display text-sm font-bold text-primarytext capitalize">Add ${escHtml(fundsModal.catKind)} Category</p>
          <button type="button" data-funds-close-modal class="w-8 h-8 rounded-full hover:bg-pillbg text-secondarytext">×</button>
        </div>
        <input type="text" data-funds-cat-input value="${escHtml(fundsModal.catName)}" placeholder="Category name..." class="w-full min-h-[38px] bg-pillbg border border-borderline rounded-xl px-3 text-xs text-primarytext"/>
        <div class="flex justify-end gap-2">
          <button type="button" data-funds-close-modal class="px-3 py-1.5 rounded-xl bg-pillbg text-xs text-secondarytext">Cancel</button>
          <button type="button" data-funds-save-cat class="px-4 py-1.5 rounded-xl bg-coral text-onaccent text-xs font-semibold">Add Category</button>
        </div>
      </div>
    `;
  }

  return `
    <div class="fixed inset-0 z-50 bg-black/70 flex items-end sm:items-center justify-center p-3" data-funds-modal-backdrop>
      <div class="w-full max-w-md bg-sheetbg border border-borderline rounded-2xl p-4">
        ${bodyHtml}
      </div>
    </div>
  `;
}

export function renderFundsWorkspace() {
  if (typeof document === 'undefined') return;
  const hostEl = document.getElementById('funds-moneypig-workspace');
  if (!hostEl) return;
  wireFundsEvents();
  const funds = getFundsState();
  const nw = computeNetWorthSummary(funds);
  const summaryEl = document.getElementById('funds-header-summary');
  if (summaryEl) {
    summaryEl.textContent = `Net Worth ${formatMoney(nw.netWorth, funds.currencySymbol)} · ${funds.records.length} records`;
  }

  const tabsHtml = `
    <div class="border-b border-borderline/70 flex items-center gap-5 overflow-x-auto no-scrollbar">
      ${[
        ['records', 'Records'],
        ['statistics', 'Statistics'],
        ['assets', 'Assets'],
        ['categories', 'Categories'],
      ]
        .map(([id, label]) => {
          const active = funds.activeTab === id;
          return `<button type="button" data-funds-tab="${id}" class="tactile-btn min-h-[40px] pb-2.5 pt-1 text-[13px] whitespace-nowrap shrink-0 border-b-2 transition ${
            active
              ? 'border-coral text-primarytext font-semibold'
              : 'border-transparent text-secondarytext hover:text-primarytext font-medium'
          }">${label}</button>`;
        })
        .join('')}
    </div>
  `;

  let bodyHtml = '';
  if (funds.activeTab === 'records') bodyHtml = renderRecordsTab(funds);
  else if (funds.activeTab === 'statistics') bodyHtml = renderStatisticsTab(funds);
  else if (funds.activeTab === 'assets') bodyHtml = renderAssetsTab(funds);
  else bodyHtml = renderCategoriesTab(funds);

  hostEl.innerHTML = `${tabsHtml}${bodyHtml}${renderFundsModalHtml(funds)}`;
}

function openRecordModal(kind = 'expense') {
  const funds = getFundsState();
  const host = getHost();
  const cats = funds.categories.filter((c) => c.kind === (kind === 'income' ? 'income' : 'expense'));
  fundsModal.open = true;
  fundsModal.mode = 'record';
  fundsModal.recordKind = kind;
  fundsModal.expr = '0';
  fundsModal.categoryId = cats[0]?.id || '';
  fundsModal.assetId = funds.assets[0]?.id || '';
  fundsModal.toAssetId = funds.assets[1]?.id || funds.assets[0]?.id || '';
  fundsModal.dateKey = host?.getTodayKey?.() || getLocalTodayKey();
  fundsModal.remark = '';
  fundsModal.reimbursable = false;
  renderFundsWorkspace();
}

function wireFundsEvents() {
  if (typeof document === 'undefined') return;
  const hostEl = document.getElementById('funds-moneypig-workspace');
  if (!hostEl || hostEl.dataset.wired) return;
  hostEl.dataset.wired = 'true';

  hostEl.addEventListener('click', (e) => {
    const t = e.target.closest('button, [data-funds-modal-backdrop]');
    if (!t) return;
    const funds = getFundsState();
    const host = getHost();

    if (t.dataset.fundsTab) {
      commitFundsState({ ...funds, activeTab: t.dataset.fundsTab });
      renderFundsWorkspace();
      return;
    }
    if (t.dataset.fundsMonthDelta) {
      const nextMonth = shiftMonthKey(funds.selectedMonthKey, Number(t.dataset.fundsMonthDelta));
      commitFundsState({ ...funds, selectedMonthKey: nextMonth });
      renderFundsWorkspace();
      return;
    }
    if (t.hasAttribute('data-funds-toggle-reimburse')) {
      commitFundsState({ ...funds, reimburseOnly: !funds.reimburseOnly });
      renderFundsWorkspace();
      return;
    }
    if (t.hasAttribute('data-funds-clear-asset-filter')) {
      fundsModal.selectedAssetFilterId = null;
      renderFundsWorkspace();
      return;
    }
    if (t.dataset.fundsFilterAsset) {
      fundsModal.selectedAssetFilterId = t.dataset.fundsFilterAsset;
      commitFundsState({ ...funds, activeTab: 'records' });
      renderFundsWorkspace();
      return;
    }
    if (t.dataset.fundsOpenAdd === 'record') {
      openRecordModal('expense');
      return;
    }
    if (t.hasAttribute('data-funds-open-transfer')) {
      openRecordModal('transfer');
      return;
    }
    if (t.dataset.fundsOpenAdd === 'account' || t.dataset.fundsEditAsset) {
      const existing = t.dataset.fundsEditAsset ? funds.assets.find((a) => a.id === t.dataset.fundsEditAsset) : null;
      fundsModal.open = true;
      fundsModal.mode = 'account';
      fundsModal.accountId = existing?.id || null;
      fundsModal.accName = existing?.name || '';
      fundsModal.accType = existing?.type || 'Cash';
      fundsModal.accBalance = String(existing?.balance ?? 0);
      fundsModal.accRemark = existing?.remark || '';
      renderFundsWorkspace();
      return;
    }
    if (t.hasAttribute('data-funds-open-budget')) {
      fundsModal.open = true;
      fundsModal.mode = 'budget';
      fundsModal.budgetVal = String(funds.monthlyBudget || 0);
      renderFundsWorkspace();
      return;
    }
    if (t.dataset.fundsAddCatKind) {
      fundsModal.open = true;
      fundsModal.mode = 'category';
      fundsModal.catKind = t.dataset.fundsAddCatKind;
      fundsModal.catName = '';
      renderFundsWorkspace();
      return;
    }
    if (t.hasAttribute('data-funds-close-modal') || (t.hasAttribute('data-funds-modal-backdrop') && t === e.target)) {
      fundsModal.open = false;
      renderFundsWorkspace();
      return;
    }
    if (t.dataset.fundsModalKind) {
      const k = t.dataset.fundsModalKind;
      fundsModal.recordKind = k;
      const cats = funds.categories.filter((c) => c.kind === (k === 'income' ? 'income' : 'expense'));
      fundsModal.categoryId = cats[0]?.id || '';
      renderFundsWorkspace();
      return;
    }
    if (t.dataset.fundsPickCat) {
      fundsModal.categoryId = t.dataset.fundsPickCat;
      renderFundsWorkspace();
      return;
    }
    if (t.dataset.fundsPad) {
      const k = t.dataset.fundsPad;
      if (k === '⌫') {
        fundsModal.expr = fundsModal.expr.length > 1 ? fundsModal.expr.slice(0, -1) : '0';
      } else if (k === '=') {
        const res = evaluateCalculatorExpression(fundsModal.expr);
        if (res.ok) fundsModal.expr = String(res.value);
      } else if (k === 'SAVE') {
        const res = evaluateCalculatorExpression(fundsModal.expr);
        const added = addFundsRecord(
          funds,
          {
            kind: fundsModal.recordKind,
            amount: res.ok ? res.value : 0,
            categoryId: fundsModal.categoryId,
            assetId: fundsModal.assetId,
            toAssetId: fundsModal.toAssetId,
            dateKey: fundsModal.dateKey,
            remark: fundsModal.remark,
            reimbursable: fundsModal.reimbursable,
          },
          host?.getTodayKey?.()
        );
        if (added.error) {
          host?.showToast?.(added.error, 'neutral');
          return;
        }
        commitFundsState(added.state);
        fundsModal.open = false;
        host?.playSfx?.('complete');
        host?.showToast?.('Saved record', 'ok');
      } else {
        if (fundsModal.expr === '0' && /^[0-9]$/.test(k)) fundsModal.expr = k;
        else fundsModal.expr += k;
      }
      renderFundsWorkspace();
      return;
    }
    if (t.hasAttribute('data-funds-save-account')) {
      const res = upsertFundsAsset(
        funds,
        {
          id: fundsModal.accountId,
          name: fundsModal.accName,
          type: fundsModal.accType,
          balance: Number(fundsModal.accBalance),
          remark: fundsModal.accRemark,
        },
        host?.getTodayKey?.()
      );
      if (res.error) {
        host?.showToast?.(res.error, 'neutral');
        return;
      }
      commitFundsState(res.state);
      fundsModal.open = false;
      host?.playSfx?.('complete');
      renderFundsWorkspace();
      return;
    }
    if (t.dataset.fundsDeleteAccount) {
      const res = deleteFundsAsset(funds, t.dataset.fundsDeleteAccount);
      if (!res.deleted) {
        host?.showToast?.(res.error || 'Cannot delete account', 'neutral');
        return;
      }
      commitFundsState(res.state);
      fundsModal.open = false;
      host?.playSfx?.('delete');
      renderFundsWorkspace();
      return;
    }
    if (t.hasAttribute('data-funds-save-budget')) {
      commitFundsState({ ...funds, monthlyBudget: Math.max(0, roundMoney(fundsModal.budgetVal)) });
      fundsModal.open = false;
      host?.playSfx?.('complete');
      renderFundsWorkspace();
      return;
    }
    if (t.hasAttribute('data-funds-save-cat')) {
      const res = addFundsCategory(funds, { kind: fundsModal.catKind, name: fundsModal.catName });
      if (res.error) {
        host?.showToast?.(res.error, 'neutral');
        return;
      }
      commitFundsState(res.state);
      fundsModal.open = false;
      host?.playSfx?.('complete');
      renderFundsWorkspace();
      return;
    }
    if (t.dataset.fundsDelCat) {
      const res = deleteFundsCategory(funds, t.dataset.fundsDelCat);
      commitFundsState(res.state);
      host?.playSfx?.('delete');
      renderFundsWorkspace();
      return;
    }
    if (t.dataset.fundsDeleteRecord) {
      const res = deleteFundsRecord(funds, t.dataset.fundsDeleteRecord);
      commitFundsState(res.state);
      host?.playSfx?.('delete');
      renderFundsWorkspace();
      return;
    }
    if (t.dataset.fundsSettleReimburse) {
      const res = settleFundsReimbursement(funds, t.dataset.fundsSettleReimburse, host?.getTodayKey?.());
      commitFundsState(res.state);
      host?.playSfx?.('complete');
      renderFundsWorkspace();
      return;
    }
    if (t.dataset.fundsStatsPeriod) {
      commitFundsState({ ...funds, statsPeriod: t.dataset.fundsStatsPeriod });
      renderFundsWorkspace();
      return;
    }
    if (t.dataset.fundsStatsKind) {
      commitFundsState({ ...funds, statsKind: t.dataset.fundsStatsKind });
      renderFundsWorkspace();
      return;
    }
    if (t.dataset.fundsCurrency) {
      commitFundsState({ ...funds, currencySymbol: t.dataset.fundsCurrency });
      renderFundsWorkspace();
      return;
    }
    if (t.hasAttribute('data-funds-export-csv')) {
      const csv = exportFundsRecordsCsv(funds);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `moneypig-funds-${funds.selectedMonthKey}.csv`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      host?.showToast?.('Exported CSV', 'ok');
    }
  });

  hostEl.addEventListener('input', (e) => {
    const el = e.target;
    if (el.hasAttribute('data-funds-search-input')) {
      const funds = getFundsState();
      commitFundsState({ ...funds, searchQuery: el.value });
      renderFundsWorkspace();
      const restored = hostEl.querySelector('[data-funds-search-input]');
      if (restored) {
        restored.focus();
        const len = restored.value.length;
        restored.setSelectionRange(len, len);
      }
      return;
    }
    if (el.dataset.fundsField) {
      fundsModal[el.dataset.fundsField] = el.type === 'checkbox' ? el.checked : el.value;
    } else if (el.dataset.fundsAccField) {
      fundsModal[el.dataset.fundsAccField] = el.value;
    } else if (el.hasAttribute('data-funds-budget-input')) {
      fundsModal.budgetVal = el.value;
    } else if (el.hasAttribute('data-funds-cat-input')) {
      fundsModal.catName = el.value;
    }
  });

  hostEl.addEventListener('change', (e) => {
    const el = e.target;
    if (el.dataset.fundsField) {
      fundsModal[el.dataset.fundsField] = el.type === 'checkbox' ? el.checked : el.value;
    } else if (el.dataset.fundsAccField) {
      fundsModal[el.dataset.fundsAccField] = el.value;
    }
  });

  if (typeof window !== 'undefined' && typeof window.syncProfileActionCounts === 'function') {
    window.syncProfileActionCounts();
  }
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', wireFundsEvents);
  } else {
    wireFundsEvents();
  }
}

if (typeof window !== 'undefined') {
  window.FundsMoneyPig = {
    createDefaultFundsState,
    normalizeFundsState,
    evaluateCalculatorExpression,
    addFundsRecord,
    deleteFundsRecord,
    settleFundsReimbursement,
    upsertFundsAsset,
    deleteFundsAsset,
    addFundsCategory,
    deleteFundsCategory,
    computeNetWorthSummary,
    computeMonthlySummary,
    computeFundsStatistics,
    filterAndGroupFundsRecords,
    exportFundsRecordsCsv,
    formatMoney,
    render: renderFundsWorkspace,
    openAddRecordModal: openRecordModal,
    closeModal: () => {
      fundsModal.open = false;
      renderFundsWorkspace();
    },
  };
}
