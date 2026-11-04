import { CATEGORIES } from './categories.js';
import { formatIDR } from './money.js';

/* ---------- Dates (all plain "YYYY-MM-DD" / "YYYY-MM" strings, local time) ---------- */

export const pad = (n) => String(n).padStart(2, '0');

export const toDateString = (d = new Date()) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const monthOf = (dateString) => dateString.slice(0, 7);

export function shiftMonth(key, delta) {
  const [y, m] = key.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
}

export function daysInMonth(key) {
  const [y, m] = key.split('-').map(Number);
  return new Date(y, m, 0).getDate();
}

export function monthLabel(key, { short = false } = {}) {
  const [y, m] = key.split('-').map(Number);
  const date = new Date(y, m - 1, 1);
  return short
    ? date.toLocaleDateString('en-US', { month: 'short' })
    : date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function formatDay(dateString) {
  const [y, m, d] = dateString.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

/* ---------- Totals ---------- */

export const sum = (obj) => Object.values(obj).reduce((a, b) => a + b, 0);

export function sortExpenses(list) {
  return [...list].sort(
    (a, b) =>
      b.spent_on.localeCompare(a.spent_on) ||
      String(b.created_at).localeCompare(String(a.created_at)),
  );
}

export function spentByCategory(expenses, month) {
  const totals = {};
  for (const e of expenses) {
    if (monthOf(e.spent_on) === month) totals[e.category] = (totals[e.category] || 0) + e.amount;
  }
  return totals;
}

/** Totals for the `count` months ending at `endMonth` (oldest first). */
export function monthlyTotals(expenses, endMonth, count = 6) {
  const keys = Array.from({ length: count }, (_, i) => shiftMonth(endMonth, i - (count - 1)));
  const totals = Object.fromEntries(keys.map((k) => [k, 0]));
  for (const e of expenses) {
    const key = monthOf(e.spent_on);
    if (key in totals) totals[key] += e.amount;
  }
  return keys.map((key) => ({ key, label: monthLabel(key, { short: true }), total: totals[key] }));
}

/* ---------- Budgets and pace ---------- */

/** 'none' without a budget, 'warning' from 80% used, 'over' above 100%. */
export function budgetStatus(spent, budget) {
  if (!budget) return 'none';
  const ratio = spent / budget;
  if (ratio > 1) return 'over';
  if (ratio >= 0.8) return 'warning';
  return 'ok';
}

/**
 * How the month is going compared with the total budget.
 * state: 'nobudget' | 'over' | 'fast' (ahead of an even pace) | 'ontrack'
 */
export function paceInfo({ totalBudget, totalSpent, month, today }) {
  const days = daysInMonth(month);
  const current = monthOf(today);
  const isCurrent = month === current;

  let elapsed = 0;
  if (month < current) elapsed = days;
  else if (isCurrent) elapsed = Number(today.slice(8, 10));

  const daysLeft = month < current ? 0 : isCurrent ? days - elapsed + 1 : days;
  const left = totalBudget - totalSpent;
  const dailySafe = daysLeft > 0 && left > 0 ? Math.floor(left / daysLeft) : 0;

  let state = 'ontrack';
  if (!totalBudget) state = 'nobudget';
  else if (left < 0) state = 'over';
  else if (isCurrent && elapsed >= 5 && totalSpent / totalBudget - elapsed / days > 0.15) {
    state = 'fast';
  }

  return {
    left,
    daysLeft,
    dailySafe,
    state,
    isCurrent,
    elapsedShare: elapsed / days,
    expectedSpent: (totalBudget * elapsed) / days,
  };
}

/** Warnings shown above the dashboard, most serious first. */
export function buildAlerts({ budgets, spent, pace, totalBudget, totalSpent }) {
  const alerts = [];
  for (const { id } of CATEGORIES) {
    const budget = budgets[id];
    const used = spent[id] || 0;
    const status = budgetStatus(used, budget);
    if (status === 'over') {
      alerts.push({ id: `over-${id}`, level: 'over', text: `${id} is ${formatIDR(used - budget)} over its budget.` });
    } else if (status === 'warning') {
      alerts.push({ id: `warn-${id}`, level: 'warning', text: `${id} has used ${Math.round((used / budget) * 100)}% of its budget.` });
    }
  }
  if (pace.state === 'fast') {
    alerts.push({
      id: 'pace',
      level: 'pace',
      text: `You have used ${Math.round((totalSpent / totalBudget) * 100)}% of your budget and only ${Math.round(pace.elapsedShare * 100)}% of the month has passed.`,
    });
  }
  const rank = { over: 0, pace: 1, warning: 2 };
  return alerts.sort((a, b) => rank[a.level] - rank[b.level]);
}

/* ---------- Savings goals ---------- */

export const goalProgress = (goal) =>
  Math.min(100, Math.round((goal.saved_amount / goal.target_amount) * 100));

/** Monthly amount needed to hit the deadline, or null if there is no deadline to chase. */
export function monthlySaveNeeded(goal, today) {
  if (!goal.deadline || goal.saved_amount >= goal.target_amount) return null;
  if (goal.deadline < today) return null;
  const [y1, m1] = monthOf(today).split('-').map(Number);
  const [y2, m2] = monthOf(goal.deadline).split('-').map(Number);
  const months = Math.max(1, (y2 - y1) * 12 + (m2 - m1));
  return Math.ceil((goal.target_amount - goal.saved_amount) / months);
}

/* ---------- CSV ---------- */

const csvCell = (value) => {
  const text = String(value ?? '');
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

export function toCsv(expenses) {
  const rows = expenses.map((e) => [e.spent_on, e.category, e.note, e.amount].map(csvCell).join(','));
  return ['date,category,note,amount', ...rows].join('\n');
}
