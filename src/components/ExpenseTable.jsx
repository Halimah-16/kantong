import { useState } from 'react';
import { categoryColor } from '../lib/categories.js';
import { downloadCsv } from '../lib/download.js';
import { formatDay, monthLabel, toCsv } from '../lib/finance.js';
import { formatIDR } from '../lib/money.js';

export default function ExpenseTable({ month, monthExpenses, allExpenses, onDelete }) {
  const [error, setError] = useState('');

  async function remove(expense) {
    if (!window.confirm('Delete this expense?')) return;
    try {
      await onDelete(expense.id);
      setError('');
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <section className="section" aria-labelledby="expenses-title">
      <div className="section-head">
        <h2 id="expenses-title">Expenses in {monthLabel(month)}</h2>
        <div className="export-actions">
          <button
            type="button"
            className="btn btn-ghost"
            disabled={!monthExpenses.length}
            onClick={() => downloadCsv(`kantong-${month}.csv`, toCsv(monthExpenses))}
          >
            Export this month
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            disabled={!allExpenses.length}
            onClick={() => downloadCsv('kantong-all-expenses.csv', toCsv(allExpenses))}
          >
            Export everything
          </button>
        </div>
      </div>

      {error && <p className="form-status error">{error}</p>}

      {monthExpenses.length === 0 ? (
        <p className="section-intro">No expenses in this month yet. Add the first one with the form.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">Category</th>
                <th scope="col">Note</th>
                <th scope="col" className="num">Amount</th>
                <th scope="col"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {monthExpenses.map((e) => (
                <tr key={e.id}>
                  <td>{formatDay(e.spent_on)}</td>
                  <td>
                    <span className="dot" style={{ background: categoryColor(e.category) }} aria-hidden="true" />
                    {e.category}
                  </td>
                  <td className="note-cell">{e.note || <span className="muted">No note</span>}</td>
                  <td className="num">{formatIDR(e.amount)}</td>
                  <td className="num">
                    <button type="button" className="link-btn" aria-label={`Delete ${e.note || e.category} expense of ${formatIDR(e.amount)}`} onClick={() => remove(e)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
