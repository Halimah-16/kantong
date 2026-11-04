import { sortExpenses } from '../lib/finance.js';
import { seedDemo } from './demoData.js';

/** In-memory version of the data layer. Nothing is saved after a page reload. */
export function createDemoApi(today) {
  const data = seedDemo(today);
  let counter = 1000;
  const nextId = () => `demo-new-${counter++}`;
  const clone = (value) => JSON.parse(JSON.stringify(value));

  return {
    async loadAll() {
      return clone(data);
    },

    async addExpense(input) {
      const row = { id: nextId(), created_at: new Date().toISOString(), ...input };
      data.expenses = sortExpenses([row, ...data.expenses]);
      return clone(row);
    },

    async deleteExpense(id) {
      data.expenses = data.expenses.filter((e) => e.id !== id);
    },

    async saveBudget(category, amount) {
      data.budgets[category] = amount;
    },

    async addGoal(input) {
      const row = { id: nextId(), saved_amount: 0, created_at: new Date().toISOString(), ...input };
      data.goals.push(row);
      return clone(row);
    },

    async updateGoalSaved(id, savedAmount) {
      const goal = data.goals.find((g) => g.id === id);
      goal.saved_amount = savedAmount;
      return clone(goal);
    },

    async deleteGoal(id) {
      data.goals = data.goals.filter((g) => g.id !== id);
    },
  };
}
