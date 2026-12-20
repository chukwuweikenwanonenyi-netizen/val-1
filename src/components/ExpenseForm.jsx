import { useRef, useState } from 'react';
import { AlertTriangle, ChevronDown, Plus } from './Icons.jsx';
import { CATEGORIES } from '../lib/constants.js';

const fieldClass =
  'w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-500/15';

export default function ExpenseForm({ onAdd }) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [error, setError] = useState('');
  const descRef = useRef(null);
  const amountRef = useRef(null);

  function handleSubmit(event) {
    event.preventDefault();
    const desc = description.trim().replace(/\s+/g, ' ');
    const value = Number(amount);

    if (!desc) {
      setError('Add a short description for this expense.');
      descRef.current?.focus();
      return;
    }
    if (!amount.trim() || !Number.isFinite(value) || value <= 0) {
      setError('Enter an amount greater than ₦0.');
      amountRef.current?.focus();
      return;
    }
    if (value > 1_000_000_000) {
      setError('That amount looks too large — keep it under ₦1,000,000,000.');
      return;
    }

    onAdd({ description: desc.slice(0, 80), amount: Math.round(value * 100) / 100, category });
    setDescription('');
    setAmount('');
    setError('');
    descRef.current?.focus();
  }

  return (
    <section aria-labelledby="add-expense-heading" className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm shadow-slate-900/[0.03] sm:p-5">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 id="add-expense-heading" className="text-base font-semibold text-slate-900">
          Add Expense
        </h2>
        <p className="text-xs text-slate-400">Press Enter to save</p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
        <div className="sm:col-span-12 lg:col-span-5">
          <label htmlFor="expense-description" className="sr-only">
            Description
          </label>
          <input
            id="expense-description"
            ref={descRef}
            type="text"
            value={description}
            onChange={(event) => {
              setDescription(event.target.value);
              if (error) setError('');
            }}
            maxLength={80}
            placeholder="Description (e.g. Lunch, Fuel)"
            autoComplete="off"
            className={fieldClass}
          />
        </div>

        <div className="relative sm:col-span-6 lg:col-span-3">
          <label htmlFor="expense-amount" className="sr-only">
            Amount
          </label>
          <span aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">
            ₦
          </span>
          <input
            id="expense-amount"
            ref={amountRef}
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            value={amount}
            onChange={(event) => {
              setAmount(event.target.value);
              if (error) setError('');
            }}
            placeholder="0.00"
            className={`${fieldClass} pl-7 tabular-nums`}
          />
        </div>

        <div className="relative sm:col-span-6 lg:col-span-2">
          <label htmlFor="expense-category" className="sr-only">
            Category
          </label>
          <select
            id="expense-category"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className={`${fieldClass} cursor-pointer appearance-none pr-8`}
          >
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.id}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        </div>

        <button
          type="submit"
          className="focus-ring inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:bg-emerald-700 active:bg-emerald-800 sm:col-span-12 lg:col-span-2"
        >
          <Plus className="h-4 w-4" />
          Add
        </button>
      </form>

      {error && (
        <p role="alert" className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-rose-600">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
          {error}
        </p>
      )}
    </section>
  );
}
