const mongoose = require('mongoose');
const AppError = require('../utils/AppError');

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const itemTypes = ['subscription', 'warranty'];
const categories = [
  'Entertainment',
  'Fitness',
  'Cloud & Software',
  'Utilities',
  'Electronics',
  'Other',
];
const billingCycles = ['monthly', 'quarterly', 'yearly', 'one_time'];
const itemStatuses = ['active', 'paused', 'cancelled'];

const isObject = (value) => value !== null && typeof value === 'object';

const validate = (checks) => (req, res, next) => {
  const errors = checks(req);
  if (errors.length > 0) {
    return next(new AppError('Validation failed', 400, errors));
  }
  return next();
};

const validateRegister = validate((req) => {
  const errors = [];
  const body = isObject(req.body) ? req.body : {};
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';

  if (name.length < 2 || name.length > 60) {
    errors.push({ field: 'name', message: 'Name must be between 2 and 60 characters' });
  }
  if (!emailPattern.test(email)) {
    errors.push({ field: 'email', message: 'A valid email is required' });
  }
  if (typeof body.password !== 'string' || body.password.length < 6) {
    errors.push({ field: 'password', message: 'Password must be at least 6 characters' });
  }
  return errors;
});

const validateLogin = validate((req) => {
  const errors = [];
  const body = isObject(req.body) ? req.body : {};
  const email = typeof body.email === 'string' ? body.email.trim() : '';

  if (!emailPattern.test(email)) {
    errors.push({ field: 'email', message: 'A valid email is required' });
  }
  if (typeof body.password !== 'string' || body.password.length === 0) {
    errors.push({ field: 'password', message: 'Password is required' });
  }
  return errors;
});

const validateObjectId = validate((req) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return [{ field: 'id', message: 'A valid object ID is required' }];
  }
  return [];
});

const validateCreateItem = validate((req) => {
  const errors = [];
  const body = isObject(req.body) ? req.body : {};
  const name = typeof body.name === 'string' ? body.name.trim() : '';

  if (name.length < 2 || name.length > 80) {
    errors.push({ field: 'name', message: 'Name must be between 2 and 80 characters' });
  }
  if (!itemTypes.includes(body.itemType)) {
    errors.push({ field: 'itemType', message: 'Item type is invalid' });
  }
  if (!categories.includes(body.category)) {
    errors.push({ field: 'category', message: 'Category is invalid' });
  }
  if (typeof body.amount !== 'number' || !Number.isFinite(body.amount) || body.amount < 0) {
    errors.push({ field: 'amount', message: 'Amount must be a finite number greater than or equal to 0' });
  }
  if (!billingCycles.includes(body.billingCycle)) {
    errors.push({ field: 'billingCycle', message: 'Billing cycle is invalid' });
  }
  if (
    typeof body.dueDate !== 'string' ||
    body.dueDate.trim() === '' ||
    Number.isNaN(Date.parse(body.dueDate))
  ) {
    errors.push({ field: 'dueDate', message: 'A valid date string is required' });
  }
  if (body.notes !== undefined && (typeof body.notes !== 'string' || body.notes.length > 300)) {
    errors.push({ field: 'notes', message: 'Notes must be a string of at most 300 characters' });
  }
  if (body.status !== undefined && !itemStatuses.includes(body.status)) {
    errors.push({ field: 'status', message: 'Status is invalid' });
  }
  if (body.itemType === 'warranty' && body.billingCycle !== 'one_time') {
    errors.push({ field: 'billingCycle', message: 'Warranty items must use the one_time billing cycle' });
  }
  if (body.itemType === 'subscription' && body.billingCycle === 'one_time') {
    errors.push({ field: 'billingCycle', message: 'Subscription items cannot use the one_time billing cycle' });
  }
  return errors;
});

const validateUpdateItem = validate((req) => {
  const errors = [];
  const body = isObject(req.body) ? req.body : {};
  const has = (field) => Object.prototype.hasOwnProperty.call(body, field);

  if (has('name')) {
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    if (name.length < 2 || name.length > 80) {
      errors.push({ field: 'name', message: 'Name must be between 2 and 80 characters' });
    }
  }
  if (has('itemType') && !itemTypes.includes(body.itemType)) {
    errors.push({ field: 'itemType', message: 'Item type is invalid' });
  }
  if (has('category') && !categories.includes(body.category)) {
    errors.push({ field: 'category', message: 'Category is invalid' });
  }
  if (
    has('amount') &&
    (typeof body.amount !== 'number' || !Number.isFinite(body.amount) || body.amount < 0)
  ) {
    errors.push({ field: 'amount', message: 'Amount must be a finite number greater than or equal to 0' });
  }
  if (has('billingCycle') && !billingCycles.includes(body.billingCycle)) {
    errors.push({ field: 'billingCycle', message: 'Billing cycle is invalid' });
  }
  if (
    has('dueDate') &&
    (typeof body.dueDate !== 'string' ||
      body.dueDate.trim() === '' ||
      Number.isNaN(Date.parse(body.dueDate)))
  ) {
    errors.push({ field: 'dueDate', message: 'A valid date string is required' });
  }
  if (has('notes') && (typeof body.notes !== 'string' || body.notes.length > 300)) {
    errors.push({ field: 'notes', message: 'Notes must be a string of at most 300 characters' });
  }
  if (has('status') && !itemStatuses.includes(body.status)) {
    errors.push({ field: 'status', message: 'Status is invalid' });
  }
  if (
    has('itemType') &&
    has('billingCycle') &&
    ((body.itemType === 'warranty' && body.billingCycle !== 'one_time') ||
      (body.itemType === 'subscription' && body.billingCycle === 'one_time'))
  ) {
    errors.push({ field: 'billingCycle', message: 'Item type and billing cycle are incompatible' });
  }
  return errors;
});

module.exports = {
  validateRegister,
  validateLogin,
  validateObjectId,
  validateCreateItem,
  validateUpdateItem,
};
