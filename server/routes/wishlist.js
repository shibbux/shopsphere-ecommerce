const express = require('express');
const Product = require('../models/Product');
const { protect } = require('../middleware/auth');

const router = express.Router();

// All wishlist routes require a logged-in user
router.use(protect);

// GET /api/wishlist — the current user's wishlist (populated products)
router.get('/', async (req, res, next) => {
  try {
    await req.user.populate('wishlist');
    res.json(req.user.wishlist);
  } catch (err) {
    next(err);
  }
});

// POST /api/wishlist/:productId — add a product (idempotent)
router.post('/:productId', async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    const already = req.user.wishlist.some((id) => id.toString() === product._id.toString());
    if (!already) {
      req.user.wishlist.push(product._id);
      await req.user.save();
    }
    await req.user.populate('wishlist');
    res.status(already ? 200 : 201).json(req.user.wishlist);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/wishlist/:productId — remove a product from the wishlist
router.delete('/:productId', async (req, res, next) => {
  try {
    req.user.wishlist = req.user.wishlist.filter(
      (id) => id.toString() !== req.params.productId
    );
    await req.user.save();
    await req.user.populate('wishlist');
    res.json(req.user.wishlist);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
