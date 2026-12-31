const TrackedItem = require('../models/TrackedItem');
const asyncHandler = require('../utils/asyncHandler');
const { syncUserItems } = require('../services/dateRollover.service');
const {
  calculateDashboardAnalytics,
} = require('../services/analytics.service');

const getDashboard = asyncHandler(async (req, res) => {
  const items = await syncUserItems(TrackedItem, req.user.id);
  const analytics = calculateDashboardAnalytics(items);

  res.status(200).json({ success: true, data: analytics });
});

module.exports = { getDashboard };
