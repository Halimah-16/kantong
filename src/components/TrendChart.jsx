import { formatCompact, formatIDR } from '../lib/money.js';

const W = 560;
const H = 230;
const PAD_TOP = 26;
const PAD_BOTTOM = 30;
const PAD_X = 12;

export default function TrendChart({ data, selected, budget }) {
  const max = Math.max(...data.map((d) => d.total), budget, 1) * 1.12;
  const slot = (W - PAD_X * 2) / data.length;
  const barWidth = slot * 0.56;
  const y = (value) => PAD_TOP + (H - PAD_TOP - PAD_BOTTOM) * (1 - value / max);

  return (
    <section className="section" aria-labelledby="trend-title">
      <h2 id="trend-title">Spending over six months</h2>
      <p className="section-intro">
        {budget > 0
          ? 'Bars above the dashed line went over your total monthly budget.'
          : 'Set category budgets to compare each month with a limit.'}
      </p>
      <svg
        className="trend"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Monthly spending: ${data.map((d) => `${d.label} ${formatIDR(d.total)}`).join(', ')}`}
      >
        {budget > 0 && (
          <>
            <line className="trend-budget" x1={PAD_X} x2={W - PAD_X} y1={y(budget)} y2={y(budget)} />
            <text className="trend-note" x={W - PAD_X} y={y(budget) - 6} textAnchor="end">
              Total budget {formatCompact(budget)}
            </text>
          </>
        )}
        {data.map((d, i) => {
          const x = PAD_X + slot * i + (slot - barWidth) / 2;
          const top = y(d.total);
          const over = budget > 0 && d.total > budget;
          const tone = over ? 'bar-over' : d.key === selected ? 'bar-selected' : 'bar-muted';
          return (
            <g key={d.key}>
              <rect
                className={`${tone}${d.key === selected ? ' is-selected' : ''}`}
                x={x}
                y={top}
                width={barWidth}
                height={H - PAD_BOTTOM - top}
                rx="6"
              >
                <title>{`${d.label}: ${formatIDR(d.total)}`}</title>
              </rect>
              <text className="trend-value" x={x + barWidth / 2} y={top - 6} textAnchor="middle">
                {d.total ? formatCompact(d.total) : ''}
              </text>
              <text className="trend-label" x={x + barWidth / 2} y={H - 10} textAnchor="middle">
                {d.label}
              </text>
            </g>
          );
        })}
      </svg>
    </section>
  );
}
