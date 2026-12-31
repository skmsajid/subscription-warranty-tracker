require('dotenv').config();

const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const TrackedItem = require('./models/TrackedItem');
const { normalizeToUtcMidnight } = require('./services/dateRollover.service');

const demoItems = [
  {
    name: 'Netflix',
    itemType: 'subscription',
    category: 'Entertainment',
    amount: 499,
    billingCycle: 'monthly',
    status: 'active',
    daysFromToday: 4,
  },
  {
    name: 'Amazon Prime',
    itemType: 'subscription',
    category: 'Entertainment',
    amount: 1499,
    billingCycle: 'yearly',
    status: 'cancelled',
    daysFromToday: 20,
  },
  {
    name: 'Cult Fitness Gym',
    itemType: 'subscription',
    category: 'Fitness',
    amount: 3000,
    billingCycle: 'quarterly',
    status: 'active',
    daysFromToday: 18,
  },
  {
    name: 'Google One 200GB',
    itemType: 'subscription',
    category: 'Cloud & Software',
    amount: 210,
    billingCycle: 'monthly',
    status: 'active',
    daysFromToday: -10,
  },
  {
    name: 'HP Laptop 1-Year Warranty',
    itemType: 'warranty',
    category: 'Electronics',
    amount: 55000,
    billingCycle: 'one_time',
    status: 'active',
    daysFromToday: 6,
  },
  {
    name: 'Wi-Fi Broadband Backup',
    itemType: 'subscription',
    category: 'Utilities',
    amount: 799,
    billingCycle: 'monthly',
    status: 'paused',
    daysFromToday: 25,
  },
];

const runSeed = async () => {
  try {
    await connectDB();

    const email = 'demo@tracker.app';
    const demoUser = await User.findOneAndUpdate(
      { email },
      {
        $set: {
          name: 'Demo User',
          passwordHash: await bcrypt.hash('Demo@1234', 10),
        },
        $setOnInsert: { email },
      },
      { new: true, upsert: true, runValidators: true }
    );

    await TrackedItem.deleteMany({ userId: demoUser._id });

    const todayUtc = normalizeToUtcMidnight(new Date());
    const itemsToInsert = demoItems.map(
      ({ daysFromToday, ...item }) => {
        const dueDate = new Date(todayUtc);
        dueDate.setUTCDate(dueDate.getUTCDate() + daysFromToday);
        return {
          ...item,
          userId: demoUser._id,
          dueDate: normalizeToUtcMidnight(dueDate),
        };
      }
    );

    await TrackedItem.insertMany(itemsToInsert);
    console.log('Demo data seeded successfully.');
    console.log('Demo login: demo@tracker.app / Demo@1234');
  } finally {
    await mongoose.connection.close();
  }
};

runSeed().catch((error) => {
  console.error('Demo seed failed:', error.message);
  process.exitCode = 1;
});
