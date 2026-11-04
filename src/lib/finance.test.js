import { describe, expect, it } from 'vitest';
import {
  budgetStatus,
  buildAlerts,
  daysInMonth,
  goalProgress,
  monthlySaveNeeded,
  monthlyTotals,
  paceInfo,
  shiftMonth,
  spentByCategory,
  sum,
  toCsv,
} from './finance.js';

const expenses = [
  { id: 1, amount: 25000, category: 'Food', note: 'Lunch', spent_on: '2026-10-03' },
  { id: 2, amount: 15000, category: 'Food', note: 'Coffee', spent_on: '2026-10-10' },
  { id: 3, amount: 40000, category: 'Transport', note: '', spent_on: '2026-10-11' },
  { id: 4, amount: 90000, category: 'Food', note: 'Last month', spent_on: '2026-09-28' },
];

describe('dates', () => {
  it('knows month lengths, including leap years', () => {
    expect(daysInMonth('2026-10')).toBe(31);
    expect(daysInMonth('2028-02')).toBe(29);
  });
  it('shifts across year boundaries', () => {
    expect(shiftMonth('2026-01', -1)).toBe('2025-12');
    expect(shiftMonth('2026-12', 1)).toBe('2027-01');
  });
});

describe('totals', () => {
  it('sums only the chosen month, per category', () => {
    const spent = spentByCategory(expenses, '2026-10');
    expect(spent).toEqual({ Food: 40000, Transport: 40000 });
    expect(sum(spent)).toBe(80000);
  });
  it('returns six months, oldest first, with empty months as zero', () => {
    const totals = monthlyTotals(expenses, '2026-10');
    expect(totals).toHaveLength(6);
    expect(totals[0].key).toBe('2026-05');
    expect(totals[5]).toMatchObject({ key: '2026-10', total: 80000 });
    expect(totals[4]).toMatchObject({ key: '2026-09', total: 90000 });
    expect(totals[1].total).toBe(0);
  });
});

describe('budgetStatus', () => {
  it('flags none, ok, warning and over', () => {
    expect(budgetStatus(10, 0)).toBe('none');
    expect(budgetStatus(50, 100)).toBe('ok');
    expect(budgetStatus(80, 100)).toBe('warning');
    expect(budgetStatus(100, 100)).toBe('warning');
    expect(budgetStatus(101, 100)).toBe('over');
  });
});

describe('paceInfo', () => {
  const base = { totalBudget: 3100000, month: '2026-10', today: '2026-10-16' };

  it('works out a safe daily amount for the rest of the month', () => {
    const pace = paceInfo({ ...base, totalSpent: 1000000 });
    expect(pace.daysLeft).toBe(16); // today included
    expect(pace.left).toBe(2100000);
    expect(pace.dailySafe).toBe(131250);
    expect(pace.state).toBe('ontrack');
  });
  it('warns when spending runs ahead of an even pace', () => {
    expect(paceInfo({ ...base, totalSpent: 2400000 }).state).toBe('fast');
  });
  it('reports over budget', () => {
    const pace = paceInfo({ ...base, totalSpent: 3200000 });
    expect(pace.state).toBe('over');
    expect(pace.dailySafe).toBe(0);
  });
  it('handles no budget, past months and future months', () => {
    expect(paceInfo({ ...base, totalBudget: 0, totalSpent: 5 }).state).toBe('nobudget');
    expect(paceInfo({ ...base, month: '2026-09', totalSpent: 1 }).daysLeft).toBe(0);
    expect(paceInfo({ ...base, month: '2026-11', totalSpent: 1 }).daysLeft).toBe(30);
  });
  it('does not raise a pace warning in the first days of the month', () => {
    const pace = paceInfo({ ...base, today: '2026-10-02', totalSpent: 1500000 });
    expect(pace.state).toBe('ontrack');
  });
});

describe('buildAlerts', () => {
  it('lists over-budget categories first, then close ones', () => {
    const budgets = { Food: 30000, Transport: 45000 };
    const spent = spentByCategory(expenses, '2026-10');
    const pace = paceInfo({ totalBudget: 75000, totalSpent: 80000, month: '2026-10', today: '2026-10-20' });
    const alerts = buildAlerts({ budgets, spent, pace, totalBudget: 75000, totalSpent: 80000 });
    expect(alerts[0].level).toBe('over');
    expect(alerts[0].text).toContain('Food');
    expect(alerts.some((a) => a.level === 'warning' && a.text.includes('Transport'))).toBe(true);
  });
});

describe('goals', () => {
  const goal = { target_amount: 6000000, saved_amount: 1500000, deadline: '2027-03-15' };
  it('reports progress as a capped percentage', () => {
    expect(goalProgress(goal)).toBe(25);
    expect(goalProgress({ ...goal, saved_amount: 9000000 })).toBe(100);
  });
  it('splits the remaining amount over the months left', () => {
    // Oct 2026 -> Mar 2027 = 5 months, 4.5M remaining
    expect(monthlySaveNeeded(goal, '2026-10-24')).toBe(900000);
  });
  it('returns null without a usable deadline', () => {
    expect(monthlySaveNeeded({ ...goal, deadline: null }, '2026-10-24')).toBeNull();
    expect(monthlySaveNeeded({ ...goal, deadline: '2026-01-01' }, '2026-10-24')).toBeNull();
    expect(monthlySaveNeeded({ ...goal, saved_amount: 6000000 }, '2026-10-24')).toBeNull();
  });
});

describe('toCsv', () => {
  it('writes a header and escapes commas and quotes', () => {
    const csv = toCsv([
      { spent_on: '2026-10-03', category: 'Food', note: 'Lunch, "warteg"', amount: 25000 },
    ]);
    expect(csv.split('\n')).toEqual([
      'date,category,note,amount',
      '2026-10-03,Food,"Lunch, ""warteg""",25000',
    ]);
  });
});
