import { useCallback, useEffect, useRef, useState } from 'react';
import {
  createItem,
  deleteItem,
  getDashboard,
  getItems,
  updateItem,
} from '../api/api.js';
import CategoryBreakdown from '../components/CategoryBreakdown.jsx';
import ItemCard from '../components/ItemCard.jsx';
import ItemModal from '../components/ItemModal.jsx';
import Navbar from '../components/Navbar.jsx';
import SummaryCards from '../components/SummaryCards.jsx';
import UpcomingAlerts from '../components/UpcomingAlerts.jsx';

const categories = ['Entertainment', 'Fitness', 'Cloud & Software', 'Utilities', 'Electronics', 'Other'];

export default function DashboardPage() {
  const [dashboard, setDashboard] = useState({ summary: {}, alerts: [], categoryBreakdown: [] });
  const [items, setItems] = useState([]);
  const [filters, setFilters] = useState({ search: '', type: '', status: '', category: '' });
  const [loading, setLoading] = useState(true);
  const [modalItem, setModalItem] = useState(undefined);
  const [banner, setBanner] = useState(null);
  const [busyItemId, setBusyItemId] = useState(null);
  const requestId = useRef(0);

  const showBanner = useCallback((type, text) => setBanner({ type, text }), []);

  const refreshAll = useCallback(async (nextFilters = filters) => {
    const currentRequestId = ++requestId.current;
    setLoading(true);
    try {
      const [nextDashboard, nextItems] = await Promise.all([
        getDashboard(),
        getItems(nextFilters),
      ]);
      if (currentRequestId !== requestId.current) return false;
      setDashboard(nextDashboard);
      setItems(nextItems);
      return true;
    } catch (error) {
      if (currentRequestId === requestId.current) {
        showBanner('error', error.message || 'Unable to load your tracker.');
      }
      return false;
    } finally {
      if (currentRequestId === requestId.current) setLoading(false);
    }
  }, [filters, showBanner]);

  useEffect(() => {
    refreshAll(filters);
  }, [filters, refreshAll]);

  useEffect(() => {
    if (!banner) return undefined;
    const timer = window.setTimeout(() => setBanner(null), 4200);
    return () => window.clearTimeout(timer);
  }, [banner]);

  function changeFilter(event) {
    const { name, value } = event.target;
    setFilters((current) => ({ ...current, [name]: value }));
  }

  async function saveItem(payload) {
    const isEditing = Boolean(modalItem);
    if (modalItem) {
      const updates = { ...payload };
      if (modalItem.status === 'expired' && updates.status === 'expired') {
        delete updates.status;
      }
      await updateItem(modalItem._id, updates);
    } else {
      await createItem(payload);
    }
    setModalItem(undefined);
    const refreshed = await refreshAll();
    if (refreshed) showBanner('success', isEditing ? 'Item updated.' : 'Item added.');
  }

  async function removeItem(item) {
    if (!window.confirm(`Delete "${item.name}"? This cannot be undone.`)) return;
    setBusyItemId(item._id);
    setBanner(null);
    try {
      await deleteItem(item._id);
      const refreshed = await refreshAll();
      if (refreshed) showBanner('success', 'Item deleted.');
    } catch (error) {
      showBanner('error', error.message || 'Unable to delete this item.');
    } finally {
      setBusyItemId(null);
    }
  }

  async function changeStatus(item, status) {
    setBusyItemId(item._id);
    setBanner(null);
    try {
      await updateItem(item._id, { status });
      const refreshed = await refreshAll();
      if (refreshed) showBanner('success', `Item ${status === 'active' ? 'reactivated' : status}.`);
    } catch (error) {
      showBanner('error', error.message || 'Unable to update item status.');
    } finally {
      setBusyItemId(null);
    }
  }

  return (
    <>
      <Navbar />
      <main className="page-shell">
        <section className="page-heading">
          <div>
            <p className="eyebrow">YOUR OVERVIEW</p>
            <h1>Subscriptions &amp; warranties</h1>
            <p>Stay ahead of every payment, renewal, and expiry date.</p>
          </div>
        </section>

        {banner && (
          <div className={`inline-banner ${banner.type === 'error' ? 'inline-banner-error' : ''}`} role={banner.type === 'error' ? 'alert' : 'status'}>
            <span>{banner.text}</span>
            <button type="button" aria-label="Dismiss message" onClick={() => setBanner(null)}>×</button>
          </div>
        )}

        <SummaryCards summary={dashboard.summary} />

        <section className="dashboard-grid" aria-label="Renewals and spending">
          <UpcomingAlerts alerts={dashboard.alerts} />
          <CategoryBreakdown categories={dashboard.categoryBreakdown} />
        </section>

        <section className="item-section" aria-labelledby="items-title">
          <div className="item-section-heading">
            <h2 id="items-title">Your items <span className="muted">({items.length})</span></h2>
          </div>
          <div className="filter-bar" aria-label="Filter tracked items">
            <label className="filter-control filter-search">
              <span>Search</span>
              <input name="search" type="search" placeholder="Search name or notes" value={filters.search} onChange={changeFilter} />
            </label>
            <label className="filter-control">
              <span>Type</span>
              <select name="type" value={filters.type} onChange={changeFilter}>
                <option value="">All types</option>
                <option value="subscription">Subscription</option>
                <option value="warranty">Warranty</option>
              </select>
            </label>
            <label className="filter-control">
              <span>Status</span>
              <select name="status" value={filters.status} onChange={changeFilter}>
                <option value="">All statuses</option>
                <option value="active">Active</option>
                <option value="paused">Paused</option>
                <option value="cancelled">Cancelled</option>
                <option value="expired">Expired</option>
              </select>
            </label>
            <label className="filter-control">
              <span>Category</span>
              <select name="category" value={filters.category} onChange={changeFilter}>
                <option value="">All categories</option>
                {categories.map((category) => <option key={category} value={category}>{category}</option>)}
              </select>
            </label>
            <button className="button button-primary filter-add" type="button" onClick={() => setModalItem(null)}>+ Add item</button>
          </div>

          {loading && items.length === 0 ? (
            <div className="empty-state" aria-live="polite"><p>Loading your items…</p></div>
          ) : items.length ? (
            <div className="item-grid">
              {items.map((item) => (
                <ItemCard
                  key={item._id}
                  item={item}
                  busy={busyItemId === item._id}
                  onEdit={setModalItem}
                  onDelete={removeItem}
                  onStatusChange={changeStatus}
                />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <span className="empty-icon" aria-hidden="true">＋</span>
              <p>{filters.search || filters.type || filters.status || filters.category
                ? 'No items match these filters. Try changing your search.'
                : 'No items yet. Add your first subscription or warranty to get started.'}</p>
            </div>
          )}
        </section>
      </main>
      {modalItem !== undefined && (
        <ItemModal item={modalItem} onClose={() => setModalItem(undefined)} onSave={saveItem} />
      )}
    </>
  );
}
