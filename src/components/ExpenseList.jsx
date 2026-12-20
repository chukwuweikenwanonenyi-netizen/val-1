import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Download, RotateCcw, Trash, Wallet } from './Icons.jsx';
import { CATEGORY_MAP, DEFAULT_BUDGET, FILTERS } from '../lib/constants.js';
import { formatDate, formatNaira } from '../lib/utils.js';

const ghostButton =
  'focus-ring inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:bg-white';

export default function ExpenseList({ expenses, onDelete, onExport, onReset }) {
  const [filter, setFilter] = useState('All');
  const [confirming, setConfirming] = useState(false);
  const confirmRef = useRef(null);

  const counts = useMemo(() => {
    const map = { All: expenses.length };
    for (const expense of expenses) {
      map[expense.category] = (map[expense.category] || 0) + 1;
    }
    return map;
  }, [expenses]);

  const visible = useMemo(
    () => (filter === 'All' ? expenses : expenses.filter((expense) => expense.category === filter)),
    [expenses, filter]
  );

  useEffect(() => {
    if (!confirming) return undefined;
    confirmRef.current?.focus();
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setConfirming(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [confirming]);

  function confirmReset() {
    onReset();
    setConfirming(false);
    setFilter('All');
  }

  function handleExport() {
    if (!expenses.length) return;
    onExport();
  }

  return (
    <section aria-labelledby="expense-list-heading" className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm shadow-slate-900/[0.03] sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 id="expense-list-heading" className="text-base font-semibold text-slate-900">
            Recent Expenses
          </h2>
          <p className="text-xs text-slate-500">
            {expenses.length} {expenses.length === 1 ? 'item' : 'items'} this month
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={handleExport} disabled={!expenses.length} title="Download expenses as CSV" className={ghostButton}>
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => setConfirming(true)}
            title="Clear expenses and reset the budget"
            className={`${ghostButton} hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600`}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Month
          </button>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter expenses by category">
        {FILTERS.map((name) => {
          const active = filter === name;
          return (
            <button
              key={name}
              type="button"
              onClick={() => setFilter(name)}
              aria-pressed={active}
              aria-label={`Filter: ${name}`}
              className={`focus-ring inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/25'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-800'
              }`}
            >
              {name}
              <span className={`text-[11px] tabular-nums ${active ? 'text-indigo-100' : 'text-slate-400'}`}>
                {counts[name] || 0}
              </span>
            </button>
          );
        })}
      </div>

      {visible.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-10 text-center">
          <span className="mx-auto grid h-11 w-11 place-items-center rounded-xl bg-white text-slate-400 ring-1 ring-slate-200">
            <Wallet className="h-5 w-5" />
          </span>
          <p className="mt-3 text-sm font-semibold text-slate-800">
            {expenses.length === 0 ? 'No expenses yet' : `No ${filter.toLowerCase()} expenses yet`}
          </p>
          <p className="mx-auto mt-1 max-w-xs text-xs text-slate-500">
            {expenses.length === 0
              ? 'Add your first expense above and it will show up here instantly.'
              : 'Try another category or view everything you have logged.'}
          </p>
          {expenses.length > 0 && filter !== 'All' && (
            <button
              type="button"
              onClick={() => setFilter('All')}
              className="focus-ring mt-3 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Show all expenses
            </button>
          )}
        </div>
      ) : (
        <ul className="mt-3 divide-y divide-slate-100">
          {visible.map((expense) => {
            const cfg = CATEGORY_MAP[expense.category] || CATEGORY_MAP.Other;
            const Icon = cfg.icon;
            return (
              <li key={expense.id} className="flex items-center gap-3 py-3 first:pt-2 last:pb-0">
                <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${cfg.iconWrap}`}>
                  <Icon className="h-5 w-5" />
                </span>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900">{expense.description}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${cfg.badge}`}>
                      {expense.category}
                    </span>
                    <span className="text-xs text-slate-400">{formatDate(expense.createdAt)}</span>
                  </div>
                </div>

                <p className="shrink-0 text-sm font-bold text-slate-900 tabular-nums">{formatNaira(expense.amount)}</p>

                <button
                  type="button"
                  onClick={() => onDelete(expense.id)}
                  aria-label={`Delete ${expense.description}`}
                  title="Delete expense"
                  className="focus-ring grid h-9 w-9 shrink-0 place-items-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash className="h-4 w-4" />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {confirming && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-4 backdrop-blur-sm sm:items-center"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setConfirming(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="reset-title"
            aria-describedby="reset-desc"
            className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-5 shadow-xl"
          >
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-rose-50 text-rose-600">
                <AlertTriangle className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <h3 id="reset-title" className="text-base font-semibold text-slate-900">
                  Reset this month?
                </h3>
                <p id="reset-desc" className="mt-1 text-sm text-slate-500">
                  This clears all {expenses.length} {expenses.length === 1 ? 'expense' : 'expenses'} and sets your monthly budget back to{' '}
                  {formatNaira(DEFAULT_BUDGET)}. This cannot be undone.
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setConfirming(false)}
                className="focus-ring rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                ref={confirmRef}
                type="button"
                onClick={confirmReset}
                aria-label="Confirm reset month"
                className="focus-ring rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-rose-600/20 transition hover:bg-rose-700"
              >
                Reset Month
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
