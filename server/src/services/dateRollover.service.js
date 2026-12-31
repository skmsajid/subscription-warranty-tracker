const DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000;
const monthsPerCycle = {
  monthly: 1,
  quarterly: 3,
  yearly: 12,
};

const normalizeToUtcMidnight = (dateInput) => {
  let year;
  let month;
  let day;

  if (typeof dateInput === 'string') {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateInput);
    if (!match) {
      throw new RangeError('Date string must use YYYY-MM-DD format');
    }
    year = Number(match[1]);
    month = Number(match[2]) - 1;
    day = Number(match[3]);
  } else if (dateInput instanceof Date && Number.isFinite(dateInput.getTime())) {
    year = dateInput.getUTCFullYear();
    month = dateInput.getUTCMonth();
    day = dateInput.getUTCDate();
  } else {
    throw new RangeError('A valid date string or Date is required');
  }

  const normalizedDate = new Date(Date.UTC(year, month, day));
  if (
    normalizedDate.getUTCFullYear() !== year ||
    normalizedDate.getUTCMonth() !== month ||
    normalizedDate.getUTCDate() !== day
  ) {
    throw new RangeError('Date string must be a valid calendar date');
  }
  return normalizedDate;
};

const addMonthsSafe = (dateInput, monthsToAdd) => {
  if (!Number.isInteger(monthsToAdd)) {
    throw new TypeError('monthsToAdd must be an integer');
  }

  const sourceDate = normalizeToUtcMidnight(dateInput);
  const targetMonthStart = new Date(
    Date.UTC(
      sourceDate.getUTCFullYear(),
      sourceDate.getUTCMonth() + monthsToAdd,
      1
    )
  );
  const lastDayOfTargetMonth = new Date(
    Date.UTC(
      targetMonthStart.getUTCFullYear(),
      targetMonthStart.getUTCMonth() + 1,
      0
    )
  ).getUTCDate();

  targetMonthStart.setUTCDate(
    Math.min(sourceDate.getUTCDate(), lastDayOfTargetMonth)
  );
  return targetMonthStart;
};

const getEffectiveItemState = (item, referenceDate = new Date()) => {
  const todayUtc = normalizeToUtcMidnight(referenceDate);
  let dueUtc = normalizeToUtcMidnight(item.dueDate);

  if (item.status === 'active' && dueUtc < todayUtc) {
    if (item.itemType === 'warranty') {
      return { dueDate: dueUtc, status: 'expired', wasUpdated: true };
    }

    const monthsToAdd = monthsPerCycle[item.billingCycle];
    if (item.itemType === 'subscription' && monthsToAdd) {
      while (dueUtc < todayUtc) {
        dueUtc = addMonthsSafe(dueUtc, monthsToAdd);
      }
      return { dueDate: dueUtc, status: 'active', wasUpdated: true };
    }
  }

  return { dueDate: dueUtc, status: item.status, wasUpdated: false };
};

const syncUserItems = async (
  TrackedItemModel,
  userId,
  referenceDate = new Date()
) => {
  const items = await TrackedItemModel.find({ userId });
  const operations = [];

  for (const item of items) {
    const effectiveState = getEffectiveItemState(item, referenceDate);
    const dueDateChanged =
      item.dueDate.getTime() !== effectiveState.dueDate.getTime();
    const statusChanged = item.status !== effectiveState.status;

    if (dueDateChanged || statusChanged) {
      item.dueDate = effectiveState.dueDate;
      item.status = effectiveState.status;
      operations.push({
        updateOne: {
          filter: { _id: item._id, userId },
          update: {
            $set: {
              dueDate: effectiveState.dueDate,
              status: effectiveState.status,
            },
          },
        },
      });
    }
  }

  if (operations.length > 0) {
    await TrackedItemModel.bulkWrite(operations);
  }

  return items.sort((left, right) => left.dueDate - right.dueDate);
};

module.exports = {
  DAY_IN_MILLISECONDS,
  normalizeToUtcMidnight,
  addMonthsSafe,
  getEffectiveItemState,
  syncUserItems,
};
