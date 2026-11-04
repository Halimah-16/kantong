import { useCallback, useEffect, useMemo, useState } from 'react';
import { sortExpenses } from '../lib/finance.js';

/**
 * Loads expenses, budgets and goals through `api` and exposes actions that
 * update local state once the API call succeeds. Actions throw on failure
 * so the calling component can show the message.
 */
export function useFinance(api) {
  const [state, setState] = useState({ loading: true, error: '', expenses: [], budgets: {}, goals: [] });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: '' }));
    api
      .loadAll()
      .then((data) => !cancelled && setState({ loading: false, error: '', ...data }))
      .catch((e) => !cancelled && setState((s) => ({ ...s, loading: false, error: e.message })));
    return () => {
      cancelled = true;
    };
  }, [api, tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);

  const actions = useMemo(
    () => ({
      async addExpense(input) {
        const row = await api.addExpense(input);
        setState((s) => ({ ...s, expenses: sortExpenses([row, ...s.expenses]) }));
      },
      async deleteExpense(id) {
        await api.deleteExpense(id);
        setState((s) => ({ ...s, expenses: s.expenses.filter((e) => e.id !== id) }));
      },
      async saveBudget(category, amount) {
        await api.saveBudget(category, amount);
        setState((s) => ({ ...s, budgets: { ...s.budgets, [category]: amount } }));
      },
      async addGoal(input) {
        const row = await api.addGoal(input);
        setState((s) => ({ ...s, goals: [...s.goals, row] }));
      },
      async addSavings(goal, amount) {
        const row = await api.updateGoalSaved(goal.id, goal.saved_amount + amount);
        setState((s) => ({ ...s, goals: s.goals.map((g) => (g.id === goal.id ? row : g)) }));
      },
      async deleteGoal(id) {
        await api.deleteGoal(id);
        setState((s) => ({ ...s, goals: s.goals.filter((g) => g.id !== id) }));
      },
    }),
    [api],
  );

  return { ...state, reload, ...actions };
}
