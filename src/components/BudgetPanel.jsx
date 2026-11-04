import { useEffect, useState } from 'react';
import { CATEGORIES } from '../lib/categories.js';
import { budgetStatus } from '../lib/finance.js';
import { formatIDR } from '../lib/money.js';
import AmountInput from './AmountInput.jsx';

function BudgetRow({ category, color, budget, spent, onSave }) {
  const [draft, setDraft] = useState(budget || '');
  useEffect(() => setDraft(budget || ''), [budget]);

  const status = budgetStatus(spent, budget);
  const percent = budget ? Math.min(100, (spent / budget) * 100) : 0;

  function commit() {
    const next = draft || 0;
    if (next !== (budget || 0)) onSave(category, next);
  }

  return (
    <li className="budget-row">
      <div className="budget-main">
        <div className="budget-head">
          <span className="dot" style={{ background: color }} aria-hidden="true" />
          <strong>{category}</strong>
          {status === 'over' && <span className="badge badge-over">Over by {formatIDR(spent - budget)}</span>}
          {status === 'warning' && <span className="badge badge-warn">{Math.round((spent / budget) * 100)}% used</span>}
        </div>
        <div
          className="meter"
          role="img"
          aria-label={budget ? `${category}: ${Math.round((spent / budget) * 100)}% of budget used` : `${category}: no budget set`}
        >
          <span className={status === 'over' ? 'is-over' : ''} style={{ width: `${percent}%`, background: status === 'over' ? undefined : color }} />
        </div>
        <p className="budget-figures">
          {formatIDR(spent)} {budget ? `of ${formatIDR(budget)}` : 'spent, no budget set'}
        </p>
      </div>
      <div className="budget-edit">
        <span className="small-label">Monthly budget</span>
        <AmountInput ariaLabel={`Monthly budget for ${category}`} value={draft} onChange={setDraft} onBlur={commit} />
      </div>
    </li>
  );
}

export default function BudgetPanel({ budgets, spent, onSave }) {
  const [message, setMessage] = useState({ type: '', text: '' });

  async function save(category, amount) {
    try {
      await onSave(category, amount);
      setMessage({ type: 'ok', text: `${category} budget saved.` });
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    }
  }

  return (
    <section className="section" aria-labelledby="budgets-title">
      <h2 id="budgets-title">Budgets by category</h2>
      <p className="section-intro">Each budget applies to every month. Click away from a field to save it.</p>
      <ul className="budget-list">
        {CATEGORIES.map((c) => (
          <BudgetRow key={c.id} category={c.id} color={c.color} budget={budgets[c.id]} spent={spent[c.id] || 0} onSave={save} />
        ))}
      </ul>
      <p role="status" className={`form-status ${message.type}`}>
        {message.text}
      </p>
    </section>
  );
}
