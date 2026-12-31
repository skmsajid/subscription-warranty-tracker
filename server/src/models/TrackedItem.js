const mongoose = require('mongoose');

const trackedItemSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    itemType: {
      type: String,
      enum: ['subscription', 'warranty'],
      required: true,
    },
    category: {
      type: String,
      enum: [
        'Entertainment',
        'Fitness',
        'Cloud & Software',
        'Utilities',
        'Electronics',
        'Other',
      ],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    billingCycle: {
      type: String,
      enum: ['monthly', 'quarterly', 'yearly', 'one_time'],
      required: true,
    },
    dueDate: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ['active', 'paused', 'cancelled', 'expired'],
      default: 'active',
    },
    notes: {
      type: String,
      default: '',
      trim: true,
      maxlength: 300,
    },
  },
  { timestamps: true }
);

trackedItemSchema.index({ userId: 1, dueDate: 1 });

module.exports = mongoose.model('TrackedItem', trackedItemSchema);
