const express = require('express');
const authMiddleware = require('../middleware/auth.middleware');
const {
  validateRegister,
  validateLogin,
} = require('../middleware/validate.middleware');
const {
  register,
  login,
  getMe,
} = require('../controllers/auth.controller');

const router = express.Router();

router.post('/register', validateRegister, register);
router.post('/login', validateLogin, login);
router.get('/me', authMiddleware, getMe);

module.exports = router;
