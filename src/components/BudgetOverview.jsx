import { useEffect, useRef, useState } from 'react';
import { Check, CreditCard, Pencil, TrendingUp, Wallet, X } from './Icons.jsx';
import { formatNaira } from '../lib/utils.js';

const LEVELS = {
  safe: { bar: 'bg-emerald-500', chip: 'bg-emerald-50 text-emerald-700 ring-emerald-600/15', dot: 'bg-emerald-500', label: 'On track' },
  warn: { bar: 'bg-amber-500', chip: 'bg-amber-50 text-amber-700 ring-amber-600/15', dot: 'bg-amber-500', label: 'Getting close' },
  danger: { bar: 'bg-rose-500', chip: 'bg-rose-50 text-rose-700 ring-rose-600/15', dot: 'bg-rose-500', label: 'Near the limit' },
};

export default function BudgetOverview({ budget, totalSpent, expenseCount, onBudgetChange }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  const remaining = budget - totalSpent;
  const overBudget = remaining < 0;
  const percent = budget > 0 ? (totalSpent / budget) * 100 : totalSpent > 0 ? 100 : 0;
  const barWidth = Math.min(100, Math.max(0, percent));
  const level = percent >= 90 ? 'danger' : percent >= 75 ? 'warn' : 'safe';
  const lv = LEVELS[level];
  const chip = overBudget ? LEVELS.danger : lv;
  const chipLabel = overBudget ? 'Over budget' : lv.label;
  const percentText = Math.round(percent);

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing]);

  function startEdit() {
    setDraft(String(budget));
    setError('');
    setEditing(true);
  }

  function cancelEdit() {
    setEditing(false);
    setError('');
  }

  function saveEdit(event) {
    event?.preventDefault();
    const value = Number(draft);
    if (!draft || !Number.isFinite(value) || value <= 0) {
      setError('Enter a monthly budget above ₦0.');
      inputRef.current?.focus();
      return;
    }
    onBudgetChange(Math.round(value * 100) / 100);
    setEditing(false);
    setError('');
  }

  const metrics = [
    {
      label: 'Total Budget',
      value: formatNaira(budget),
      note: 'Monthly spending limit',
      icon: Wallet,
      tone: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Total Spent',
      value: formatNaira(totalSpent),
      note: `${expenseCount} ${expenseCount === 1 ? 'expense' : 'expenses'} recorded`,
      icon: CreditCard,
      tone: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Remaining Balance',
      value: formatNaira(remaining),
      note: overBudget
        ? `Over budget by ${formatNaira(Math.abs(remaining))}`
        : `${Math.max(0, 100 - percentText)}% of budget left`,
      icon: TrendingUp,
      tone: overBudget ? 'bg-rose-50 text-rose-600' : 'bg-sky-50 text-sky-600',
      valueTone: overBudget ? 'text-rose-600' : 'text-slate-900',
    },
  ];

  return (
    <section aria-labelledby="budget-heading" className="space-y-3 sm:space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-900/[0.03] sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p id="budget-heading" className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
              Monthly Budget
            </p>

            {editing ? (
              <form onSubmit={saveEdit} className="mt-2 flex flex-wrap items-center gap-2">
                <div className="relative">
                  <span aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-base font-semibold text-slate-400">
                    ₦
                  </span>
                  <input
                    ref={inputRef}
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="100"
                    value={draft}
                    onChange={(event) => {
                      setDraft(event.target.value);
                      if (error) setError('');
                    }}
                    onKeyDown={(event) => {
                      if (event.key === 'Escape') cancelEdit();
                    }}
                    aria-label="Monthly budget amount"
                    aria-invalid={Boolean(error)}
                    className="w-40 rounded-xl border border-slate-300 bg-white py-2 pl-8 pr-3 text-lg font-semibold text-slate-900 tabular-nums outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
                <button
                  type="submit"
                  aria-label="Save budget"
                  title="Save budget"
                  className="focus-ring grid h-10 w-10 place-items-center rounded-xl bg-indigo-600 text-white transition hover:bg-indigo-700"
                >
                  <Check className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={cancelEdit}
                  aria-label="Cancel budget edit"
                  title="Cancel"
                  className="focus-ring grid h-10 w-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </form>
            ) : (
              <div className="mt-1.5 flex items-center gap-2">
                <p data-testid="monthly-budget" className="text-3xl font-bold tracking-tight text-slate-900 tabular-nums sm:text-4xl">
                  {formatNaira(budget)}
                </p>
                <button
                  type="button"
                  onClick={startEdit}
                  aria-label="Edit monthly budget"
                  title="Edit monthly budget"
                  className="focus-ring grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600"
                >
                  <Pencil className="h-4 w-4" />
                </button>
              </div>
            )}

            {error && (
              <p role="alert" className="mt-2 text-xs font-medium text-rose-600">
                {error}
              </p>
            )}
          </div>

          <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${chip.chip}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${chip.dot}`} />
            {chipLabel}
          </span>
        </div>

        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between gap-3 text-xs">
            <span className="font-medium text-slate-500">Budget used</span>
            <span className={`font-semibold tabular-nums ${percent >= 90 ? 'text-rose-600' : percent >= 75 ? 'text-amber-600' : 'text-emerald-600'}`}>
              {percentText}%
            </span>
          </div>
          <div
            role="progressbar"
            aria-label="Budget used"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.min(100, percentText)}
            data-level={overBudget ? 'danger' : level}
            className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
          >
            <div
              data-testid="budget-progress-fill"
              className={`h-full rounded-full transition-all duration-700 ease-out ${overBudget ? 'bg-rose-500' : lv.bar}`}
              style={{ width: `${barWidth}%` }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between gap-3 text-[11px] text-slate-400">
            <span className="tabular-nums">Spent {formatNaira(totalSpent)}</span>
            <span className="tabular-nums">Limit {formatNaira(budget)}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        {metrics.map(({ label, value, note, icon: Icon, tone, valueTone }) => (
          <div key={label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm shadow-slate-900/[0.03]">
            <div className="flex items-center gap-2">
              <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${tone}`}>
                <Icon className="h-4 w-4" />
              </span>
              <p className="text-xs font-medium text-slate-500">{label}</p>
            </div>
            <p className={`mt-3 text-xl font-bold tracking-tight tabular-nums sm:text-2xl ${valueTone || 'text-slate-900'}`}>
              {value}
            </p>
            <p className="mt-1 text-xs text-slate-400">{note}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
