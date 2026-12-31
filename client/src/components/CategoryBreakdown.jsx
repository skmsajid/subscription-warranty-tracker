const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 });

export default function CategoryBreakdown({ categories = [] }) {
  return (
    <section className="panel category-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">WHERE IT GOES</p>
          <h2>Monthly by category</h2>
        </div>
      </div>
      {categories.length ? (
        <ul className="category-list">
          {categories.map((entry) => (
            <li className="category-row" key={entry.category}>
              <div className="category-meta">
                <strong>{entry.category}</strong>
                <span>{currency.format(entry.monthlySpend)} <span className="muted">· {entry.percentage}%</span></span>
              </div>
              <div
                className="progress-track"
                role="progressbar"
                aria-label={`${entry.category} share`}
                aria-valuemin="0"
                aria-valuemax="100"
                aria-valuenow={entry.percentage}
              >
                <span className="progress-fill" style={{ width: `${Math.min(100, Math.max(0, entry.percentage))}%` }} />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="empty-state empty-state-compact">
          <span className="empty-icon" aria-hidden="true">◌</span>
          <p>Your active subscriptions will appear here.</p>
        </div>
      )}
    </section>
  );
}
