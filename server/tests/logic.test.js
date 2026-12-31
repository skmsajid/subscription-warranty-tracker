const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const {
  normalizeToUtcMidnight,
  addMonthsSafe,
  getEffectiveItemState,
} = require('../src/services/dateRollover.service');
const {
  calculateDashboardAnalytics,
} = require('../src/services/analytics.service');

describe('date rollover service', () => {
  it('rolls a monthly subscription forward by one month', () => {
    const result = getEffectiveItemState(
      {
        itemType: 'subscription',
        status: 'active',
        billingCycle: 'monthly',
        dueDate: '2026-03-10',
      },
      '2026-03-11'
    );

    assert.equal(result.dueDate.toISOString(), '2026-04-10T00:00:00.000Z');
    assert.equal(result.status, 'active');
    assert.equal(result.wasUpdated, true);
  });

  it('clamps month-end dates to the target month', () => {
    assert.equal(
      addMonthsSafe('2026-01-31', 1).toISOString(),
      '2026-02-28T00:00:00.000Z'
    );
  });

  it('clamps month-end dates correctly in leap years', () => {
    assert.equal(
      addMonthsSafe('2028-01-31', 1).toISOString(),
      '2028-02-29T00:00:00.000Z'
    );
  });

  it('catches a monthly subscription up by multiple months', () => {
    const result = getEffectiveItemState(
      {
        itemType: 'subscription',
        status: 'active',
        billingCycle: 'monthly',
        dueDate: '2026-01-10',
      },
      '2026-04-10'
    );

    assert.equal(result.dueDate.toISOString(), '2026-04-10T00:00:00.000Z');
    assert.equal(result.wasUpdated, true);
  });

  it('expires an active warranty whose date has passed', () => {
    const result = getEffectiveItemState(
      {
        itemType: 'warranty',
        status: 'active',
        dueDate: '2026-03-10',
      },
      '2026-03-11'
    );

    assert.equal(result.dueDate.toISOString(), '2026-03-10T00:00:00.000Z');
    assert.equal(result.status, 'expired');
    assert.equal(result.wasUpdated, true);
  });

  it('normalizes Date instances in UTC rather than local time', () => {
    const date = new Date('2026-03-10T23:30:00.000Z');
    assert.equal(
      normalizeToUtcMidnight(date).toISOString(),
      '2026-03-10T00:00:00.000Z'
    );
  });
});

describe('dashboard analytics service', () => {
  it('calculates spend, savings, alerts, and safe category percentages', () => {
    const today = '2026-03-10';
    const items = [
      {
        _id: 'monthly',
        name: 'Monthly plan',
        itemType: 'subscription',
        category: 'Entertainment',
        amount: 120,
        billingCycle: 'monthly',
        status: 'active',
        dueDate: '2026-03-15',
      },
      {
        _id: 'quarterly',
        name: 'Quarterly plan',
        itemType: 'subscription',
        category: 'Fitness',
        amount: 300,
        billingCycle: 'quarterly',
        status: 'active',
        dueDate: '2026-03-25',
      },
      {
        _id: 'warranty',
        name: 'Warranty',
        itemType: 'warranty',
        category: 'Electronics',
        amount: 55000,
        billingCycle: 'one_time',
        status: 'active',
        dueDate: '2026-03-17',
      },
      {
        _id: 'paused',
        name: 'Paused plan',
        itemType: 'subscription',
        category: 'Utilities',
        amount: 90,
        billingCycle: 'monthly',
        status: 'paused',
        dueDate: '2026-03-20',
      },
      {
        _id: 'cancelled',
        name: 'Cancelled plan',
        itemType: 'subscription',
        category: 'Entertainment',
        amount: 240,
        billingCycle: 'yearly',
        status: 'cancelled',
        dueDate: '2026-03-30',
      },
    ];

    const analytics = calculateDashboardAnalytics(items, today);

    assert.deepEqual(analytics.summary, {
      activeMonthlySpend: 220,
      projectedYearlySpend: 2640,
      yearlySavings: 240,
      expiringSoonCount: 3,
      totalItems: 5,
      activeCount: 3,
    });
    assert.deepEqual(
      analytics.alerts.map(({ name, daysRemaining, urgency }) => ({
        name,
        daysRemaining,
        urgency,
      })),
      [
        { name: 'Monthly plan', daysRemaining: 5, urgency: 'urgent' },
        { name: 'Warranty', daysRemaining: 7, urgency: 'urgent' },
        { name: 'Quarterly plan', daysRemaining: 15, urgency: 'upcoming' },
      ]
    );
    assert.deepEqual(analytics.categoryBreakdown, [
      { category: 'Entertainment', monthlySpend: 120, percentage: 54.55 },
      { category: 'Fitness', monthlySpend: 100, percentage: 45.45 },
    ]);
  });

  it('avoids NaN percentages when active subscriptions have zero spend', () => {
    const analytics = calculateDashboardAnalytics(
      [
        {
          _id: 'free',
          name: 'Free plan',
          itemType: 'subscription',
          category: 'Entertainment',
          amount: 0,
          billingCycle: 'monthly',
          status: 'active',
          dueDate: '2026-03-20',
        },
      ],
      '2026-03-10'
    );

    assert.deepEqual(analytics.categoryBreakdown, [
      { category: 'Entertainment', monthlySpend: 0, percentage: 0 },
    ]);
  });
});
