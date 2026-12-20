/** Format a number as Nigerian Naira, e.g. 100000 -> ₦100,000 */
export function formatNaira(value) {
  const n = Number.isFinite(value) ? value : 0;
  const abs = Math.round(Math.abs(n) * 100) / 100;
  const hasFraction = Math.abs(abs % 1) > 0.0001;
  const str = abs.toLocaleString('en-NG', {
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: 2,
  });
  return `${n < 0 ? '-' : ''}₦${str}`;
}

const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

/** Friendly date label: "Today · 14:05", "Yesterday · 09:30", "12 Feb" / "12 Feb 2025" */
export function formatDate(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const now = new Date();
  const diffDays = Math.round((startOfDay(now) - startOfDay(date)) / 86400000);
  const time = date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

  if (diffDays === 0) return `Today · ${time}`;
  if (diffDays === 1) return `Yesterday · ${time}`;

  const sameYear = date.getFullYear() === now.getFullYear();
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    ...(sameYear ? {} : { year: 'numeric' }),
    ...(date.getFullYear() === now.getFullYear() ? {} : {}),
  });
}

/** Today's date, e.g. "Wednesday, 20 December" */
export function formatToday(date = new Date()) {
  return date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
}

function csvCell(value) {
  let s = value == null ? '' : String(value);
  // Guard spreadsheet apps against formula injection.
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** Build a CSV document (newest first) from the expense list. */
export function buildCsv(expenses) {
  const header = ['Date', 'Description', 'Category', 'Amount (NGN)'];
  const rows = [...expenses]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map((expense) => [
      new Date(expense.createdAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }),
      expense.description,
      expense.category,
      Number(expense.amount).toFixed(2),
    ]);
  return [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n');
}

/** Trigger a browser download of the expenses CSV. */
export function downloadCsv(expenses) {
  const csv = buildCsv(expenses);
  const blob = new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `expenses-${new Date().toISOString().slice(0, 10)}.csv`;
  link.rel = 'noopener';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
