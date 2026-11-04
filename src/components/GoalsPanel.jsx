import { useState } from 'react';
import { goalProgress, monthlySaveNeeded } from '../lib/finance.js';
import { formatIDR } from '../lib/money.js';
import AmountInput from './AmountInput.jsx';

function GoalItem({ goal, today, onAddSavings, onDelete }) {
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const percent = goalProgress(goal);
  const reached = goal.saved_amount >= goal.target_amount;
  const perMonth = monthlySaveNeeded(goal, today);

  async function addSavings() {
    if (!amount) return;
    try {
      await onAddSavings(goal, amount);
      setAmount('');
      setError('');
    } catch (e) {
      setError(e.message);
    }
  }

  async function remove() {
    if (!window.confirm(`Delete the goal "${goal.name}"?`)) return;
    try {
      await onDelete(goal.id);
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <li className="goal">
      <div className="goal-head">
        <strong>{goal.name}</strong>
        <span className="goal-percent">{reached ? 'Goal reached' : `${percent}%`}</span>
      </div>
      <div className="meter meter-gold" role="img" aria-label={`${goal.name}: ${percent}% saved`}>
        <span style={{ width: `${percent}%` }} />
      </div>
      <p className="budget-figures">
        {formatIDR(goal.saved_amount)} of {formatIDR(goal.target_amount)}
        {perMonth ? `. Save about ${formatIDR(perMonth)} a month to finish by ${new Date(`${goal.deadline}T00:00:00`).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}.` : ''}
      </p>
      {!reached && (
        <div className="goal-add">
          <AmountInput ariaLabel={`Savings to add to ${goal.name}`} value={amount} onChange={setAmount} />
          <button type="button" className="btn btn-ghost-dark" onClick={addSavings}>
            Add savings
          </button>
        </div>
      )}
      {error && <p className="form-status error">{error}</p>}
      <button type="button" className="link-btn" onClick={remove}>
        Delete goal
      </button>
    </li>
  );
}

export default function GoalsPanel({ goals, today, onAdd, onAddSavings, onDelete }) {
  const [name, setName] = useState('');
  const [target, setTarget] = useState('');
  const [deadline, setDeadline] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (!name.trim() || !target) {
      setError('Give the goal a name and a target amount.');
      return;
    }
    setBusy(true);
    try {
      await onAdd({ name: name.trim(), target_amount: target, deadline: deadline || null });
      setName('');
      setTarget('');
      setDeadline('');
      setError('');
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="section" aria-labelledby="goals-title">
      <h2 id="goals-title">Savings goals</h2>

      {goals.length === 0 ? (
        <p className="section-intro">No goals yet. Add one below, such as a new laptop or an emergency fund.</p>
      ) : (
        <ul className="goal-list">
          {goals.map((goal) => (
            <GoalItem key={goal.id} goal={goal} today={today} onAddSavings={onAddSavings} onDelete={onDelete} />
          ))}
        </ul>
      )}

      <form className="goal-form" onSubmit={submit}>
        <div className="field">
          <label htmlFor="goal-name">Goal name</label>
          <input id="goal-name" type="text" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} placeholder="New laptop" />
        </div>
        <div className="field">
          <label htmlFor="goal-target">Target amount</label>
          <AmountInput id="goal-target" value={target} onChange={setTarget} />
        </div>
        <div className="field">
          <label htmlFor="goal-deadline">Deadline (optional)</label>
          <input id="goal-deadline" type="date" min={today} value={deadline} onChange={(e) => setDeadline(e.target.value)} />
        </div>
        <button type="submit" className="btn btn-ink" disabled={busy}>
          {busy ? 'Adding…' : 'Add goal'}
        </button>
        {error && <p className="form-status error">{error}</p>}
      </form>
    </section>
  );
}
