const dateOptions = { timeZone: 'UTC', day: '2-digit', month: 'short', year: 'numeric' };
const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 });
const cycleLabels = { monthly: 'per month', quarterly: 'per quarter', yearly: 'per year', one_time: 'one time' };

export default function ItemCard({ item, busy = false, onEdit, onDelete, onStatusChange }) {
  const canCancel = item.itemType === 'subscription' && item.status !== 'cancelled' && item.status !== 'expired';
  const canReactivate = item.itemType === 'subscription' && item.status === 'cancelled';
  const canPause = item.itemType === 'subscription' && item.status === 'active';
  const canResume = item.itemType === 'subscription' && item.status === 'paused';
  const dueDate = new Date(item.dueDate);
  const formattedDate = Number.isNaN(dueDate.getTime())
    ? 'Date unavailable'
    : dueDate.toLocaleDateString(undefined, dateOptions);

  return (
    <article className={`item-card item-card-${item.status}`}>
      <div className="item-card-head">
        <div className="item-title-group">
          <span className={`type-badge type-badge-${item.itemType}`}>{item.itemType}</span>
          <h3>{item.name}</h3>
        </div>
        <span className={`badge status-badge status-${item.status}`}>{item.status}</span>
      </div>
      <div className="item-details">
        <span className="category-pill">{item.category}</span>
        <strong className="item-amount">{currency.format(item.amount)} <small>{cycleLabels[item.billingCycle] || item.billingCycle}</small></strong>
      </div>
      <p className="item-due"><span>{item.itemType === 'warranty' ? 'Warranty expires' : 'Next renewal'}</span><strong>{formattedDate}</strong></p>
      {item.notes && <p className="item-notes">{item.notes}</p>}
      <div className="item-actions">
        {canPause && <button className="button button-quiet" type="button" disabled={busy} onClick={() => onStatusChange(item, 'paused')}>Pause</button>}
        {canResume && <button className="button button-quiet" type="button" disabled={busy} onClick={() => onStatusChange(item, 'active')}>Resume</button>}
        {canCancel && <button className="button button-quiet button-danger-text" type="button" disabled={busy} onClick={() => onStatusChange(item, 'cancelled')}>Cancel</button>}
        {canReactivate && <button className="button button-quiet" type="button" disabled={busy} onClick={() => onStatusChange(item, 'active')}>Reactivate</button>}
        <span className="action-spacer" />
        <button className="button button-quiet" type="button" disabled={busy} onClick={() => onEdit(item)}>Edit</button>
        <button className="button button-quiet button-danger-text" type="button" disabled={busy} onClick={() => onDelete(item)}>Delete</button>
      </div>
    </article>
  );
}
