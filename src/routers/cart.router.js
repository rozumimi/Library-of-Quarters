const express = require('express');
const controller = require('../models/cart.model');
const { authenticateToken } = require('../middleware/jwtMiddleware');
const router = express.Router();

// Add item to cart
router.post('/', authenticateToken, async (req, res, next) => {
  const { categoryId, itemId } = req.body;
  try {
    const result = await controller.createCartItem(req.user.id, categoryId, itemId);
    if (result.status === 'FULL') return res.status(409).json({ error: 'Event is full' });
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});

// Update cart item
router.put('/:cartItemId', authenticateToken, async (req, res, next) => {
  const { cartItemId } = req.params;
  const { notes } = req.body;

  try {
    const updated = await controller.updateCartItem(cartItemId, req.user.id, notes);
    res.status(200).json({ success: true, updated });
  } catch (err) {
    next(err);
  }
});

// Delete cart item
router.delete('/:cartItemId', authenticateToken, async (req, res, next) => {
  const { cartItemId } = req.params;
  try {
    await controller.deleteCartItem(req.user.id, cartItemId);
    res.status(200).json({ success: true });
  } catch (err) {
    next(err);
  }
});

// Get cart items (optionally by category)
router.get('/:categoryId?', authenticateToken, async (req, res, next) => {
  const categoryId = parseInt(req.params.categoryId) || 0;
  try {
    const items = await controller.getCartItems(req.user.id, categoryId);
    res.status(200).json(items);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
