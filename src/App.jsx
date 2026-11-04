import { useMemo, useState } from 'react';
import Alerts from './components/Alerts.jsx';
import AuthScreen from './components/AuthScreen.jsx';
import BudgetPanel from './components/BudgetPanel.jsx';
import ExpenseForm from './components/ExpenseForm.jsx';
import ExpenseTable from './components/ExpenseTable.jsx';
import GoalsPanel from './components/GoalsPanel.jsx';
import Hero from './components/Hero.jsx';
import TrendChart from './components/TrendChart.jsx';
import { createDemoApi } from './data/demoApi.js';
import { createSupabaseApi } from './data/supabaseApi.js';
import { useFinance } from './hooks/useFinance.js';
import { useSession } from './hooks/useSession.js';
import {
  buildAlerts,
  monthOf,
  monthlyTotals,
  paceInfo,
  spentByCategory,
  sum,
  toDateString,
} from './lib/finance.js';
import { supabase } from './lib/supabase.js';

export default function App() {
  const { session, ready } = useSession();
  const [demo, setDemo] = useState(false);

  if (!ready) return <p className="boot">Loading…</p>;
  if (demo) return <Dashboard key="demo" mode="demo" onExit={() => setDemo(false)} />;
  if (session) {
    return <Dashboard key={session.user.id} mode="live" userId={session.user.id} onExit={() => supabase.auth.signOut()} />;
  }
  return <AuthScreen onDemo={() => setDemo(true)} />;
}

function Dashboard({ mode, userId, onExit }) {
  const today = useMemo(() => toDateString(), []);
  const currentMonth = monthOf(today);
  const [month, setMonth] = useState(currentMonth);

  const api = useMemo(
    () => (mode === 'demo' ? createDemoApi(today) : createSupabaseApi(supabase, userId)),
    [mode, userId, today],
  );
  const finance = useFinance(api);

  const view = useMemo(() => {
    const spent = spentByCategory(finance.expenses, month);
    const totalSpent = sum(spent);
    const totalBudget = sum(finance.budgets);
    const pace = paceInfo({ totalBudget, totalSpent, month, today });
    return {
      spent,
      totalSpent,
      totalBudget,
      pace,
      alerts: buildAlerts({ budgets: finance.budgets, spent, pace, totalBudget, totalSpent }),
      trend: monthlyTotals(finance.expenses, month),
      monthExpenses: finance.expenses.filter((e) => monthOf(e.spent_on) === month),
    };
  }, [finance.expenses, finance.budgets, month, today]);

  return (
    <div className="shell">
      <header className="topbar">
        <span className="wordmark">
          <span className="coin" aria-hidden="true">K</span>
          Kantong
        </span>
        <button type="button" className="link-btn" onClick={onExit}>
          {mode === 'demo' ? 'Exit demo' : 'Sign out'}
        </button>
      </header>

      {mode === 'demo' && (
        <p className="demo-note">
          You are viewing sample data. Changes stay in this tab and disappear when you leave.
        </p>
      )}

      <main>
        {finance.loading && <p className="boot">Loading your data…</p>}

        {finance.error && (
          <div className="state-error" role="alert">
            <h2>Could not load your data</h2>
            <p>{finance.error}</p>
            <button type="button" className="btn btn-ink" onClick={finance.reload}>
              Try again
            </button>
          </div>
        )}

        {!finance.loading && !finance.error && (
          <>
            <Hero
              month={month}
              currentMonth={currentMonth}
              onMonthChange={setMonth}
              spent={view.spent}
              totalBudget={view.totalBudget}
              totalSpent={view.totalSpent}
              pace={view.pace}
            />
            <Alerts alerts={view.alerts} />

            <div className="grid">
              <div className="col-side">
                <ExpenseForm today={today} onAdd={finance.addExpense} />
                <GoalsPanel
                  goals={finance.goals}
                  today={today}
                  onAdd={finance.addGoal}
                  onAddSavings={finance.addSavings}
                  onDelete={finance.deleteGoal}
                />
              </div>
              <div className="col-main">
                <BudgetPanel budgets={finance.budgets} spent={view.spent} onSave={finance.saveBudget} />
                <TrendChart data={view.trend} selected={month} budget={view.totalBudget} />
                <ExpenseTable
                  month={month}
                  monthExpenses={view.monthExpenses}
                  allExpenses={finance.expenses}
                  onDelete={finance.deleteExpense}
                />
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
