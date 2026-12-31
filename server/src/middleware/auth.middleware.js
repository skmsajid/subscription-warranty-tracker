const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const authMiddleware = asyncHandler(async (req, res, next) => {
  const authorization = req.headers.authorization;
  const [scheme, token] = authorization ? authorization.split(' ') : [];

  if (scheme !== 'Bearer' || !token || !process.env.JWT_SECRET) {
    throw new AppError('Unauthorized', 401);
  }

  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  if (!decoded.id) {
    throw new AppError('Unauthorized', 401);
  }

  const user = await User.findById(decoded.id);
  if (!user) {
    throw new AppError('Unauthorized', 401);
  }

  req.user = { id: decoded.id };
  next();
});

module.exports = authMiddleware;
