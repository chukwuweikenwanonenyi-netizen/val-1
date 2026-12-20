import { useEffect, useMemo, useState } from 'react';
import BudgetOverview from './components/BudgetOverview.jsx';
import ExpenseForm from './components/ExpenseForm.jsx';
import ExpenseList from './components/ExpenseList.jsx';
import { Wallet } from './components/Icons.jsx';
import { DEFAULT_BUDGET } from './lib/constants.js';
import { createId, loadState, saveState, sortByNewest } from './lib/data.js';
import { downloadCsv, formatToday } from './lib/utils.js';

export default function App() {
  const [state, setState] = useState(loadState);
  const { budget, expenses } = state;
  const today = useMemo(() => formatToday(), []);

  // Persist every change to localStorage.
  useEffect(() => {
    saveState(state);
  }, [state]);

  const sorted = useMemo(() => sortByNewest(expenses), [expenses]);
  const totalSpent = useMemo(() => expenses.reduce((sum, item) => sum + item.amount, 0), [expenses]);

  function addExpense(expense) {
    const entry = { ...expense, id: createId(), createdAt: new Date().toISOString() };
    setState((prev) => ({ ...prev, expenses: [entry, ...prev.expenses] }));
  }

  function deleteExpense(id) {
    setState((prev) => ({ ...prev, expenses: prev.expenses.filter((item) => item.id !== id) }));
  }

  function updateBudget(value) {
    setState((prev) => ({ ...prev, budget: value }));
  }

  function resetMonth() {
    setState({ budget: DEFAULT_BUDGET, expenses: [] });
  }

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/85 backdrop-blur">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-emerald-500 to-indigo-600 text-white shadow-sm shadow-indigo-600/20">
              <Wallet className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <h1 className="text-sm font-bold leading-tight tracking-tight text-slate-900 sm:text-base">
                Daily Expense &amp; Budget Tracker
              </h1>
              <p className="truncate text-[11px] text-slate-500 sm:text-xs">{today}</p>
            </div>
          </div>
          <span className="hidden shrink-0 items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Saves on this device
          </span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl px-4 pb-16 pt-5 sm:px-6 sm:pt-7">
        <div className="space-y-4 sm:space-y-5">
          <BudgetOverview
            budget={budget}
            totalSpent={totalSpent}
            expenseCount={expenses.length}
            onBudgetChange={updateBudget}
          />
          <ExpenseForm onAdd={addExpense} />
          <ExpenseList expenses={sorted} onDelete={deleteExpense} onExport={() => downloadCsv(sorted)} onReset={resetMonth} />
        </div>

        <footer className="mt-8 text-center text-xs text-slate-400">
          Saved automatically in this browser — no account, no server, no data leaves your device.
        </footer>
      </main>
    </div>
  );
}
