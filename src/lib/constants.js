import { Car, MoreHorizontal, Receipt, ShoppingBag, Utensils } from '../components/Icons.jsx';

export const DEFAULT_BUDGET = 100000;

export const CATEGORIES = [
  {
    id: 'Food',
    icon: Utensils,
    badge: 'bg-emerald-50 text-emerald-700 ring-emerald-600/15',
    iconWrap: 'bg-emerald-50 text-emerald-600',
  },
  {
    id: 'Transport',
    icon: Car,
    badge: 'bg-indigo-50 text-indigo-700 ring-indigo-600/15',
    iconWrap: 'bg-indigo-50 text-indigo-600',
  },
  {
    id: 'Bills',
    icon: Receipt,
    badge: 'bg-amber-50 text-amber-700 ring-amber-600/15',
    iconWrap: 'bg-amber-50 text-amber-600',
  },
  {
    id: 'Shopping',
    icon: ShoppingBag,
    badge: 'bg-violet-50 text-violet-700 ring-violet-600/15',
    iconWrap: 'bg-violet-50 text-violet-600',
  },
  {
    id: 'Other',
    icon: MoreHorizontal,
    badge: 'bg-slate-100 text-slate-600 ring-slate-500/15',
    iconWrap: 'bg-slate-100 text-slate-500',
  },
];

export const CATEGORY_IDS = CATEGORIES.map((c) => c.id);
export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));
export const FILTERS = ['All', ...CATEGORY_IDS];
