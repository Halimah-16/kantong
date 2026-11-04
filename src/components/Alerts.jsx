const LABEL = { over: 'Over', warning: 'Close', pace: 'Pace' };

export default function Alerts({ alerts }) {
  if (!alerts.length) return null;
  return (
    <section className="alerts" aria-label="Budget alerts">
      <ul>
        {alerts.map((alert) => (
          <li key={alert.id} className={`alert alert-${alert.level}`}>
            <strong>{LABEL[alert.level]}</strong>
            <span>{alert.text}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
