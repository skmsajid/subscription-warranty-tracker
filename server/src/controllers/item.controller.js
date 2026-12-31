const TrackedItem = require('../models/TrackedItem');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const {
  normalizeToUtcMidnight,
  syncUserItems,
} = require('../services/dateRollover.service');

const listItems = asyncHandler(async (req, res) => {
  const items = await syncUserItems(TrackedItem, req.user.id);
  const { search, type, status, category } = req.query;
  const searchText =
    typeof search === 'string' ? search.trim().toLocaleLowerCase() : '';

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      !searchText ||
      item.name.toLocaleLowerCase().includes(searchText) ||
      (item.notes || '').toLocaleLowerCase().includes(searchText);
    return (
      matchesSearch &&
      (!type || item.itemType === type) &&
      (!status || item.status === status) &&
      (!category || item.category === category)
    );
  });

  res.status(200).json({ success: true, data: { items: filteredItems } });
});

const createItem = asyncHandler(async (req, res) => {
  const {
    name,
    itemType,
    category,
    amount,
    billingCycle,
    dueDate,
    status,
    notes,
  } = req.body;
  const item = await TrackedItem.create({
    name,
    itemType,
    category,
    amount,
    billingCycle,
    dueDate: normalizeToUtcMidnight(dueDate),
    status,
    notes,
    userId: req.user.id,
  });

  res.status(201).json({ success: true, data: { item } });
});

const updateItem = asyncHandler(async (req, res) => {
  const item = await TrackedItem.findOne({
    _id: req.params.id,
    userId: req.user.id,
  });

  if (!item) {
    throw new AppError('Item not found', 404);
  }

  const updates = {};
  for (const field of [
    'name',
    'itemType',
    'category',
    'amount',
    'billingCycle',
    'dueDate',
    'status',
    'notes',
  ]) {
    if (Object.prototype.hasOwnProperty.call(req.body, field)) {
      updates[field] = req.body[field];
    }
  }
  const finalItemType = updates.itemType || item.itemType;
  const finalBillingCycle = updates.billingCycle || item.billingCycle;

  if (
    (finalItemType === 'warranty' && finalBillingCycle !== 'one_time') ||
    (finalItemType === 'subscription' && finalBillingCycle === 'one_time')
  ) {
    throw new AppError('Item type and billing cycle are incompatible', 400, [
      {
        field: 'billingCycle',
        message:
          finalItemType === 'warranty'
            ? 'Warranty items must use the one_time billing cycle'
            : 'Subscription items cannot use the one_time billing cycle',
      },
    ]);
  }

  if (Object.prototype.hasOwnProperty.call(updates, 'dueDate')) {
    updates.dueDate = normalizeToUtcMidnight(updates.dueDate);
  }

  Object.assign(item, updates);
  await item.save();

  res.status(200).json({ success: true, data: { item } });
});

const deleteItem = asyncHandler(async (req, res) => {
  const item = await TrackedItem.findOneAndDelete({
    _id: req.params.id,
    userId: req.user.id,
  });

  if (!item) {
    throw new AppError('Item not found', 404);
  }

  res.status(200).json({ success: true, message: 'Item deleted' });
});

module.exports = { listItems, createItem, updateItem, deleteItem };
