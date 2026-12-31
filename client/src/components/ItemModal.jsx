import { useEffect, useState } from 'react';

const categories = ['Entertainment', 'Fitness', 'Cloud & Software', 'Utilities', 'Electronics', 'Other'];
const cycles = [
  { value: 'monthly', label: 'Monthly' },
  { value: 'quarterly', label: 'Quarterly' },
  { value: 'yearly', label: 'Yearly' },
];
const statuses = ['active', 'paused', 'cancelled'];

function dateInputValue(value) {
  if (!value) return '';
  const isoString = value instanceof Date ? value.toISOString() : String(value);
  return isoString.slice(0, 10);
}

function initialValues(item) {
  return item
    ? {
        name: item.name || '',
        itemType: item.itemType || 'subscription',
        category: item.category || 'Other',
        amount: String(item.amount ?? ''),
        billingCycle: item.billingCycle || 'monthly',
        dueDate: dateInputValue(item.dueDate),
        status: item.status || 'active',
        notes: item.notes || '',
      }
    : {
        name: '',
        itemType: 'subscription',
        category: 'Entertainment',
        amount: '',
        billingCycle: 'monthly',
        dueDate: '',
        status: 'active',
        notes: '',
      };
}

export default function ItemModal({ item, onClose, onSave }) {
  const [values, setValues] = useState(() => initialValues(item));
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const isWarranty = values.itemType === 'warranty';

  useEffect(() => {
    setValues(initialValues(item));
    setErrors({});
    setMessage('');
  }, [item]);

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => {
      const next = { ...current, [name]: value };
      if (name === 'itemType') {
        if (value === 'warranty') next.billingCycle = 'one_time';
        else if (current.billingCycle === 'one_time') next.billingCycle = 'monthly';
      }
      return next;
    });
    setErrors((current) => ({ ...current, [name]: '' }));
    if (name === 'itemType') setErrors((current) => ({ ...current, billingCycle: '' }));
    setMessage('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const amount = Number(values.amount);
    const nextErrors = {};
    if (values.name.trim().length < 2 || values.name.trim().length > 80) {
      nextErrors.name = 'Name must be between 2 and 80 characters.';
    }
    if (values.amount === '' || !Number.isFinite(amount) || amount < 0) {
      nextErrors.amount = 'Enter an amount of 0 or more.';
    }
    if (!values.dueDate || Number.isNaN(Date.parse(`${values.dueDate}T00:00:00Z`))) {
      nextErrors.dueDate = 'Choose a valid date.';
    }
    if (values.notes.length > 300) nextErrors.notes = 'Notes must be 300 characters or fewer.';
    if (isWarranty && values.billingCycle !== 'one_time') {
      nextErrors.billingCycle = 'Warranty items use a one-time billing cycle.';
    }
    if (!isWarranty && values.billingCycle === 'one_time') {
      nextErrors.billingCycle = 'Subscriptions cannot use a one-time billing cycle.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const payload = {
      ...values,
      name: values.name.trim(),
      amount,
      dueDate: values.dueDate,
    };
    setSaving(true);
    setMessage('');
    try {
      await onSave(payload);
    } catch (error) {
      const backendErrors = Object.fromEntries(
        (error.errors || []).map(({ field, message: errorMessage }) => [field, errorMessage]),
      );
      setErrors(backendErrors);
      setMessage(error.message || 'Unable to save this item.');
    } finally {
      setSaving(false);
    }
  }

  function fieldError(name) {
    return errors[name] ? <small className="field-error">{errors[name]}</small> : null;
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !saving) onClose();
    }}>
      <section className="item-modal" role="dialog" aria-modal="true" aria-labelledby="item-modal-title">
        <div className="modal-heading">
          <div>
            <p className="eyebrow">{item ? 'UPDATE YOUR TRACKER' : 'ADD TO YOUR TRACKER'}</p>
            <h2 id="item-modal-title">{item ? 'Edit item' : 'Add an item'}</h2>
          </div>
          <button className="icon-button" type="button" aria-label="Close dialog" disabled={saving} onClick={onClose}>×</button>
        </div>
        {message && <div className="form-banner form-banner-error" role="alert">{message}</div>}
        <form className="modal-form" onSubmit={handleSubmit} noValidate>
          <label className="field field-span">
            <span>Name</span>
            <input name="name" value={values.name} onChange={updateField} maxLength="80" autoFocus aria-invalid={Boolean(errors.name)} />
            {fieldError('name')}
          </label>
          <label className="field">
            <span>Item type</span>
            <select name="itemType" value={values.itemType} onChange={updateField}>
              <option value="subscription">Subscription</option>
              <option value="warranty">Warranty</option>
            </select>
          </label>
          <label className="field">
            <span>Category</span>
            <select name="category" value={values.category} onChange={updateField}>
              {categories.map((category) => <option key={category} value={category}>{category}</option>)}
            </select>
          </label>
          <label className="field">
            <span>{isWarranty ? 'Purchase Price (₹)' : 'Amount (₹)'}</span>
            <input name="amount" type="number" min="0" step="0.01" value={values.amount} onChange={updateField} aria-invalid={Boolean(errors.amount)} />
            {fieldError('amount')}
          </label>
          <label className="field">
            <span>Billing cycle</span>
            <select name="billingCycle" value={values.billingCycle} onChange={updateField} disabled={isWarranty}>
              {isWarranty && <option value="one_time">One time</option>}
              {cycles.map((cycle) => <option key={cycle.value} value={cycle.value}>{cycle.label}</option>)}
            </select>
            {fieldError('billingCycle')}
          </label>
          <label className="field">
            <span>{isWarranty ? 'Warranty Expiry Date' : 'Next Renewal Date'}</span>
            <input name="dueDate" type="date" value={values.dueDate} onChange={updateField} aria-invalid={Boolean(errors.dueDate)} />
            {fieldError('dueDate')}
          </label>
          <label className="field">
            <span>Status</span>
            <select name="status" value={values.status} onChange={updateField}>
              {values.status === 'expired' && <option value="expired" disabled>Expired</option>}
              {statuses.map((status) => <option key={status} value={status}>{status[0].toUpperCase() + status.slice(1)}</option>)}
            </select>
          </label>
          <label className="field field-span">
            <span>Notes <small className="muted">(optional)</small></span>
            <textarea name="notes" rows="3" maxLength="300" value={values.notes} onChange={updateField} aria-invalid={Boolean(errors.notes)} />
            {fieldError('notes')}
          </label>
          <div className="modal-actions field-span">
            <button className="button button-quiet" type="button" onClick={onClose} disabled={saving}>Cancel</button>
            <button className="button button-primary" type="submit" disabled={saving}>{saving ? 'Saving…' : item ? 'Save changes' : 'Add item'}</button>
          </div>
        </form>
      </section>
    </div>
  );
}
