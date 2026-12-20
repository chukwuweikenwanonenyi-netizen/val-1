import { CATEGORY_IDS, DEFAULT_BUDGET } from './constants.js';

export const STORAGE_KEY = 'daily-expense-tracker:v1';

export function createId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `exp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Three realistic sample expenses so the first visit looks alive. */
export function createSampleExpenses(now = Date.now()) {
  const hour = 3600 * 1000;
  return [
    {
      id: 'sample-1',
      description: 'Lunch at a local restaurant',
      amount: 3500,
      category: 'Food',
      createdAt: new Date(now - 2 * hour).toISOString(),
    },
    {
      id: 'sample-2',
      description: 'Fuel top-up',
      amount: 4500,
      category: 'Transport',
      createdAt: new Date(now - 26 * hour).toISOString(),
    },
    {
      id: 'sample-3',
      description: 'Internet data bundle',
      amount: 8000,
      category: 'Bills',
      createdAt: new Date(now - 50 * hour).toISOString(),
    },
  ];
}

/** Validate + coerce a stored expense record. Returns null if unusable. */
export function normalizeExpense(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const description = typeof raw.description === 'string' ? raw.description.trim().slice(0, 80) : '';
  const amount = Number(raw.amount);
  const created = new Date(raw.createdAt);
  if (!description || !Number.isFinite(amount) || amount <= 0) return null;
  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : createId(),
    description,
    amount: Math.round(amount * 100) / 100,
    category: CATEGORY_IDS.includes(raw.category) ? raw.category : 'Other',
    createdAt: Number.isNaN(created.getTime()) ? new Date().toISOString() : created.toISOString(),
  };
}

export function sortByNewest(expenses) {
  return [...expenses].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

/** Read persisted state from localStorage, seeding samples on first visit. */
export function loadState() {
  const fallback = { budget: DEFAULT_BUDGET, expenses: createSampleExpenses() };
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return fallback;
    const budget = Number(parsed.budget);
    const expenses = Array.isArray(parsed.expenses)
      ? parsed.expenses.map(normalizeExpense).filter(Boolean)
      : [];
    return {
      budget: Number.isFinite(budget) && budget > 0 ? Math.round(budget * 100) / 100 : DEFAULT_BUDGET,
      expenses,
    };
  } catch {
    return fallback;
  }
}

/** Persist state; silently degrades to in-memory if storage is unavailable. */
export function saveState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* private mode / quota exceeded: the app keeps working for this session */
  }
}
