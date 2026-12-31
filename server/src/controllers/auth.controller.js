const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const createToken = (userId) =>
  jwt.sign({ id: userId.toString() }, process.env.JWT_SECRET, { expiresIn: '7d' });

const userResponse = (user) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
});

const register = asyncHandler(async (req, res) => {
  const email = req.body.email.trim().toLowerCase();
  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new AppError('Email is already registered', 409, [
      { field: 'email', message: 'Email is already registered' },
    ]);
  }

  const passwordHash = await bcrypt.hash(req.body.password, 10);
  const user = await User.create({
    name: req.body.name.trim(),
    email,
    passwordHash,
  });

  res.status(201).json({
    success: true,
    data: {
      token: createToken(user._id),
      user: userResponse(user),
    },
  });
});

const login = asyncHandler(async (req, res) => {
  const email = req.body.email.trim().toLowerCase();
  const user = await User.findOne({ email }).select('+passwordHash');

  if (!user || !(await bcrypt.compare(req.body.password, user.passwordHash))) {
    throw new AppError('Invalid email or password', 401);
  }

  res.status(200).json({
    success: true,
    data: {
      token: createToken(user._id),
      user: userResponse(user),
    },
  });
});

const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) {
    throw new AppError('Unauthorized', 401);
  }

  res.status(200).json({
    success: true,
    data: { user: userResponse(user) },
  });
});

module.exports = { register, login, getMe };
