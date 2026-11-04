import { CATEGORIES } from '../lib/categories.js';
import { monthLabel, shiftMonth } from '../lib/finance.js';
import { formatIDR } from '../lib/money.js';

const STATE_LABEL = {
  ontrack: { text: 'On track', className: 'chip-good' },
  fast: { text: 'Spending faster than planned', className: 'chip-warn' },
  over: { text: 'Over budget', className: 'chip-bad' },
};

function SpendBar({ spent, totalBudget, totalSpent, pace }) {
  const scale = Math.max(totalBudget, totalSpent, 1);
  const segments = CATEGORIES.filter((c) => spent[c.id] > 0);
  const showPace = pace.isCurrent && totalBudget > 0;
  const overspent = totalBudget > 0 && totalSpent > totalBudget;

  return (
    <div className="bar-block">
      <div className="bar-wrap">
        <div
          className="bar"
          role="img"
          aria-label={`Spent ${formatIDR(totalSpent)}${totalBudget ? ` of a ${formatIDR(totalBudget)} budget` : ''}`}
        >
          {segments.map((c) => (
            <span
              key={c.id}
              className="bar-seg"
              style={{ width: `${(spent[c.id] / scale) * 100}%`, background: c.color }}
              title={`${c.id}: ${formatIDR(spent[c.id])}`}
            />
          ))}
        </div>
        {showPace && (
          <span className="marker" style={{ left: `${(pace.expectedSpent / scale) * 100}%` }}>
            <span className="marker-label">Even pace</span>
          </span>
        )}
        {overspent && (
          <span className="marker marker-budget" style={{ left: `${(totalBudget / scale) * 100}%` }}>
            <span className="marker-label">Budget</span>
          </span>
        )}
      </div>

      {segments.length > 0 && (
        <ul className="legend">
          {segments.map((c) => (
            <li key={c.id}>
              <span className="dot" style={{ background: c.color }} aria-hidden="true" />
              {c.id} <strong>{formatIDR(spent[c.id])}</strong>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function Hero({ month, currentMonth, onMonthChange, spent, totalBudget, totalSpent, pace }) {
  const { state, left, dailySafe, daysLeft } = pace;
  const chip = STATE_LABEL[state];

  let figure = left;
  let unit = 'left to spend';
  let sub = '';

  if (state === 'nobudget') {
    figure = totalSpent;
    unit = `spent in ${monthLabel(month)}`;
    sub = 'Set a monthly budget for each category below to see how much you can spend per day.';
  } else if (state === 'over') {
    figure = -left;
    unit = 'over budget';
    sub = `You have spent ${formatIDR(totalSpent)} of your ${formatIDR(totalBudget)} budget.`;
  } else if (month < currentMonth) {
    sub = `You spent ${formatIDR(totalSpent)} of your ${formatIDR(totalBudget)} budget that month.`;
  } else {
    sub = `That is about ${formatIDR(dailySafe)} a day ${daysLeft === 1 ? 'for today' : `for the next ${daysLeft} days`}.`;
  }

  return (
    <section className="hero" aria-labelledby="month-title">
      <div className="month-switch">
        <button type="button" className="icon-btn" aria-label="Previous month" onClick={() => onMonthChange(shiftMonth(month, -1))}>
          ‹
        </button>
        <h1 id="month-title">{monthLabel(month)}</h1>
        <button
          type="button"
          className="icon-btn"
          aria-label="Next month"
          disabled={month >= currentMonth}
          onClick={() => onMonthChange(shiftMonth(month, 1))}
        >
          ›
        </button>
      </div>

      <p className="hero-figure">
        <span className="hero-amount">{formatIDR(figure)}</span>
        <span className="hero-unit">{unit}</span>
      </p>
      <p className="hero-sub">
        {sub} {chip && <span className={`chip ${chip.className}`}>{chip.text}</span>}
      </p>

      <SpendBar spent={spent} totalBudget={totalBudget} totalSpent={totalSpent} pace={pace} />
    </section>
  );
}
