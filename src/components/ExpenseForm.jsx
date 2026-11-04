import { useState } from 'react';
import { CATEGORIES } from '../lib/categories.js';
import AmountInput from './AmountInput.jsx';

export default function ExpenseForm({ today, onAdd }) {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(today);
  const [status, setStatus] = useState({ type: '', text: '' });
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (!amount) {
      setStatus({ type: 'error', text: 'Enter an amount first.' });
      return;
    }
    setBusy(true);
    try {
      await onAdd({ amount, category, note: note.trim(), spent_on: date });
      setAmount('');
      setNote('');
      setStatus({ type: 'ok', text: 'Expense added.' });
    } catch (error) {
      setStatus({ type: 'error', text: error.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="panel-dark" onSubmit={submit}>
      <h2>Add an expense</h2>

      <div className="field">
        <label htmlFor="expense-amount">Amount</label>
        <AmountInput id="expense-amount" value={amount} onChange={setAmount} />
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="expense-category">Category</label>
          <select id="expense-category" value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => (
              <option key={c.id}>{c.id}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="expense-date">Date</label>
          <input id="expense-date" type="date" value={date} max={today} required onChange={(e) => setDate(e.target.value)} />
        </div>
      </div>

      <div className="field">
        <label htmlFor="expense-note">Note (optional)</label>
        <input id="expense-note" type="text" maxLength={80} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Lunch at the canteen" />
      </div>

      <button type="submit" className="btn btn-gold btn-block" disabled={busy}>
        {busy ? 'Adding…' : 'Add expense'}
      </button>
      <p role="status" className={`form-status ${status.type}`}>
        {status.text}
      </p>
    </form>
  );
}
