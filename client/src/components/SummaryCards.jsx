const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
});

export default function SummaryCards({ summary = {} }) {
  const cards = [
    { label: 'Active monthly spend', value: currency.format(summary.activeMonthlySpend || 0), icon: '₹', tone: 'blue' },
    { label: 'Projected yearly spend', value: currency.format(summary.projectedYearlySpend || 0), icon: '↗', tone: 'violet' },
    { label: 'Yearly savings', value: currency.format(summary.yearlySavings || 0), icon: '✓', tone: 'green' },
    { label: 'Expiring / renewing soon', value: summary.expiringSoonCount || 0, icon: '!', tone: 'amber' },
  ];

  return (
    <section className="summary-grid" aria-label="Spending summary">
      {cards.map((card) => (
        <article className={`summary-card summary-card-${card.tone}`} key={card.label}>
          <div className="summary-card-top">
            <span className="summary-label">{card.label}</span>
            <span className="summary-icon" aria-hidden="true">{card.icon}</span>
          </div>
          <strong className="summary-value">{card.value}</strong>
        </article>
      ))}
    </section>
  );
}
