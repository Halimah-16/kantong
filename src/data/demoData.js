import { daysInMonth, monthOf, pad, shiftMonth, sortExpenses } from '../lib/finance.js';

// Small seeded random generator so the demo looks the same on every visit.
function random(seed) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const NOTES = {
  Food: ['Lunch at warteg', 'Iced coffee', 'Dinner with friends', 'Groceries', 'Nasi goreng', 'Snacks'],
  Transport: ['Online motorbike taxi', 'Fuel', 'Bus ticket', 'Parking'],
  Education: ['Printing and photocopy', 'Textbook', 'Online course'],
  Entertainment: ['Movie ticket', 'Streaming subscription', 'Game top-up', 'Concert ticket'],
  Health: ['Pharmacy', 'Vitamins'],
  Shopping: ['T-shirt', 'Phone case', 'Backpack'],
  Other: ['Laundry', 'Gift', 'Haircut'],
};

// [category, chance per day, min amount, max amount]
const DAILY = [
  ['Food', 0.9, 12000, 40000],
  ['Transport', 0.5, 8000, 25000],
  ['Entertainment', 0.14, 35000, 95000],
  ['Shopping', 0.06, 60000, 220000],
  ['Health', 0.04, 20000, 70000],
  ['Other', 0.08, 10000, 40000],
];

export const DEMO_BUDGETS = {
  Food: 900000,
  Transport: 300000,
  Education: 250000,
  Housing: 900000,
  Entertainment: 200000,
  Health: 100000,
  Shopping: 150000,
  Other: 100000,
};

export function seedDemo(today) {
  const rand = random(2026);
  const pick = (list) => list[Math.floor(rand() * list.length)];
  const between = (min, max) => Math.round((min + rand() * (max - min)) / 500) * 500;

  const currentMonth = monthOf(today);
  const todayDay = Number(today.slice(8, 10));
  const expenses = [];
  let n = 0;
  const add = (category, amount, note, day, month) => {
    n += 1;
    expenses.push({
      id: `demo-${n}`,
      amount,
      category,
      note,
      spent_on: `${month}-${pad(day)}`,
      created_at: `${month}-${pad(day)}T08:${pad(n % 60)}:00Z`,
    });
  };

  for (let back = 3; back >= 0; back -= 1) {
    const month = shiftMonth(currentMonth, -back);
    const lastDay = back === 0 ? todayDay : daysInMonth(month);

    add('Housing', 850000, 'Boarding house rent', 1, month);
    if (lastDay >= 5) add('Education', between(150000, 230000), pick(NOTES.Education), 5, month);

    for (let day = 1; day <= lastDay; day += 1) {
      for (const [category, chance, min, max] of DAILY) {
        if (rand() < chance) add(category, between(min, max), pick(NOTES[category]), day, month);
      }
    }
  }

  const goals = [
    {
      id: 'demo-goal-1',
      name: 'Laptop fund',
      target_amount: 6000000,
      saved_amount: 2150000,
      deadline: `${shiftMonth(currentMonth, 5)}-28`,
      created_at: `${shiftMonth(currentMonth, -2)}-02T08:00:00Z`,
    },
    {
      id: 'demo-goal-2',
      name: 'Emergency fund',
      target_amount: 3000000,
      saved_amount: 900000,
      deadline: null,
      created_at: `${shiftMonth(currentMonth, -1)}-02T08:00:00Z`,
    },
  ];

  return { expenses: sortExpenses(expenses), budgets: { ...DEMO_BUDGETS }, goals };
}
