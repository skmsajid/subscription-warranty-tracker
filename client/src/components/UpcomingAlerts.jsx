const dateOptions = { timeZone: 'UTC', day: '2-digit', month: 'short', year: 'numeric' };
const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 });

function alertCopy(alert) {
  if (alert.itemType === 'warranty') {
    return alert.daysRemaining === 0
      ? 'Warranty expires today'
      : `Warranty expires in ${alert.daysRemaining} days`;
  }
  return alert.daysRemaining === 0 ? 'Renews today' : `Renews in ${alert.daysRemaining} days`;
}

export default function UpcomingAlerts({ alerts = [] }) {
  return (
    <section className="panel alerts-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">KEEP AN EYE ON</p>
          <h2>Upcoming alerts</h2>
        </div>
        <span className="heading-count">{alerts.length}</span>
      </div>
      {alerts.length ? (
        <ul className="alert-list">
          {alerts.map((alert) => (
            <li className="alert-row" key={alert.id}>
              <span className={`alert-indicator alert-indicator-${alert.urgency}`} aria-hidden="true" />
              <div className="alert-copy">
                <strong>{alert.name}</strong>
                <span>{alertCopy(alert)} · {new Date(alert.dueDate).toLocaleDateString(undefined, dateOptions)}</span>
              </div>
              <span className={`badge ${alert.urgency === 'urgent' ? 'badge-danger' : 'badge-warning'}`}>
                {alert.urgency === 'urgent' ? 'Urgent' : 'Upcoming'}
              </span>
              <span className="alert-amount">{currency.format(alert.amount)}</span>
            </li>
          ))}
        </ul>
      ) : (
        <div className="empty-state empty-state-compact">
          <span className="empty-icon" aria-hidden="true">✓</span>
          <p>All clear. Nothing is due in the next 30 days.</p>
        </div>
      )}
    </section>
  );
}
