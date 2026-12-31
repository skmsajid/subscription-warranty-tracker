const { normalizeToUtcMidnight } = require('./dateRollover.service');

const roundCurrency = (value) => Math.round(value * 100) / 100;

const toMonthlyEquivalent = (amount, billingCycle) => {
  if (billingCycle === 'monthly') return amount;
  if (billingCycle === 'quarterly') return amount / 3;
  if (billingCycle === 'yearly') return amount / 12;
  return 0;
};

const toYearlyEquivalent = (amount, billingCycle) => {
  if (billingCycle === 'monthly') return amount * 12;
  if (billingCycle === 'quarterly') return amount * 4;
  if (billingCycle === 'yearly') return amount;
  return 0;
};

const calculateDashboardAnalytics = (items, referenceDate = new Date()) => {
  const todayUtc = normalizeToUtcMidnight(referenceDate);
  const activeSubscriptions = items.filter(
    (item) => item.itemType === 'subscription' && item.status === 'active'
  );
  const cancelledSubscriptions = items.filter(
    (item) => item.itemType === 'subscription' && item.status === 'cancelled'
  );

  const activeMonthlySpend = roundCurrency(
    activeSubscriptions.reduce(
      (total, item) =>
        total + toMonthlyEquivalent(item.amount, item.billingCycle),
      0
    )
  );
  const projectedYearlySpend = roundCurrency(
    activeSubscriptions.reduce(
      (total, item) =>
        total + toYearlyEquivalent(item.amount, item.billingCycle),
      0
    )
  );
  const yearlySavings = roundCurrency(
    cancelledSubscriptions.reduce(
      (total, item) =>
        total + toYearlyEquivalent(item.amount, item.billingCycle),
      0
    )
  );

  const alerts = items
    .filter((item) => item.status === 'active')
    .map((item) => ({
      item,
      daysRemaining: Math.round(
        (normalizeToUtcMidnight(item.dueDate) - todayUtc) / 86400000
      ),
    }))
    .filter(({ daysRemaining }) => daysRemaining >= 0 && daysRemaining <= 30)
    .map(({ item, daysRemaining }) => ({
      id: item._id,
      name: item.name,
      itemType: item.itemType,
      amount: item.amount,
      dueDate: item.dueDate,
      daysRemaining,
      urgency: daysRemaining <= 7 ? 'urgent' : 'upcoming',
    }))
    .sort((left, right) => left.daysRemaining - right.daysRemaining);

  const categoryTotals = new Map();
  for (const item of activeSubscriptions) {
    const monthlySpend = toMonthlyEquivalent(item.amount, item.billingCycle);
    categoryTotals.set(
      item.category,
      (categoryTotals.get(item.category) || 0) + monthlySpend
    );
  }

  const categoryBreakdown = [...categoryTotals.entries()]
    .map(([category, monthlySpend]) => ({
      category,
      monthlySpend: roundCurrency(monthlySpend),
      percentage:
        activeMonthlySpend === 0
          ? 0
          : roundCurrency((monthlySpend / activeMonthlySpend) * 100),
    }))
    .sort((left, right) => right.monthlySpend - left.monthlySpend);

  return {
    summary: {
      activeMonthlySpend,
      projectedYearlySpend,
      yearlySavings,
      expiringSoonCount: alerts.filter(
        (alert) => alert.daysRemaining <= 30
      ).length,
      totalItems: items.length,
      activeCount: items.filter((item) => item.status === 'active').length,
    },
    alerts,
    categoryBreakdown,
  };
};

module.exports = {
  roundCurrency,
  toMonthlyEquivalent,
  toYearlyEquivalent,
  calculateDashboardAnalytics,
};
