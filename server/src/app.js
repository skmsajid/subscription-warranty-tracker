const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth.routes');
const itemRoutes = require('./routes/item.routes');
const dashboardRoutes = require('./routes/dashboard.routes');
const AppError = require('./utils/AppError');
const errorMiddleware = require('./middleware/error.middleware');

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.status(200).json({ success: true, message: 'API is running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/dashboard', dashboardRoutes);

// MARKER: MOUNT_MORE_ROUTES_ABOVE
app.use((req, res, next) => {
  next(new AppError('Route not found', 404));
});

app.use(errorMiddleware);

module.exports = app;
