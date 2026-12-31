const express = require('express');
const authMiddleware = require('../middleware/auth.middleware');
const {
  validateCreateItem,
  validateObjectId,
  validateUpdateItem,
} = require('../middleware/validate.middleware');
const {
  listItems,
  createItem,
  updateItem,
  deleteItem,
} = require('../controllers/item.controller');

const router = express.Router();

router.use(authMiddleware);
router.get('/', listItems);
router.post('/', validateCreateItem, createItem);
router.patch('/:id', validateObjectId, validateUpdateItem, updateItem);
router.delete('/:id', validateObjectId, deleteItem);

module.exports = router;
