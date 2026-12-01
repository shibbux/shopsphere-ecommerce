const express = require('express');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { protect, admin } = require('../middleware/auth');

const router = express.Router();

// POST /api/orders — create an order from cart items (prices verified server-side)
router.post('/', protect, async (req, res, next) => {
  try {
    const { orderItems, shippingAddress, paymentMethod } = req.body || {};
    // Must be a real array: a plain object used to crash the for..of below
    // with "orderItems is not iterable" and surface as a 500.
    if (!Array.isArray(orderItems) || orderItems.length === 0) {
      return res.status(400).json({ message: 'No order items' });
    }
    if (!shippingAddress || !shippingAddress.address || !shippingAddress.city) {
      return res.status(400).json({ message: 'Shipping address is required' });
    }

    const items = [];
    for (const item of orderItems) {
      if (!item || typeof item !== 'object' || !item.product) {
        return res.status(400).json({ message: 'Each order item must include a product id' });
      }
      const product = await Product.findById(item.product);
      if (!product) return res.status(404).json({ message: `Product not found: ${item.product}` });
      const qty = Math.max(1, parseInt(item.qty, 10) || 1);
      if (product.countInStock < qty) {
        return res.status(400).json({ message: `Not enough stock for ${product.name}` });
      }
      items.push({
        product: product._id,
        name: product.name,
        qty,
        price: product.price,
        image: product.image,
      });
    }

    const itemsPrice = items.reduce((sum, i) => sum + i.price * i.qty, 0);
    const shippingPrice = itemsPrice > 500 ? 0 : 40;
    const taxPrice = Math.round(itemsPrice * 0.05 * 100) / 100;
    const totalPrice = Math.round((itemsPrice + shippingPrice + taxPrice) * 100) / 100;

    const order = await Order.create({
      user: req.user._id,
      orderItems: items,
      shippingAddress,
      paymentMethod: paymentMethod || 'MockPay',
      itemsPrice,
      shippingPrice,
      taxPrice,
      totalPrice,
    });

    // Decrement stock
    for (const item of items) {
      await Product.findByIdAndUpdate(item.product, { $inc: { countInStock: -item.qty } });
    }

    res.status(201).json(order);
  } catch (err) {
    next(err);
  }
});

// GET /api/orders/myorders — current user's orders
router.get('/myorders', protect, async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    next(err);
  }
});

// GET /api/orders — admin: all orders
router.get('/', protect, admin, async (req, res, next) => {
  try {
    const orders = await Order.find({})
      .populate('user', 'name email')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    next(err);
  }
});

// GET /api/orders/:id — owner or admin
router.get('/:id', protect, async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email');
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.user._id.toString() !== req.user._id.toString() && !req.user.isAdmin) {
      return res.status(403).json({ message: 'Not authorized to view this order' });
    }
    res.json(order);
  } catch (err) {
    next(err);
  }
});

// PUT /api/orders/:id/pay — mock payment
router.put('/:id/pay', protect, async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.user.toString() !== req.user._id.toString() && !req.user.isAdmin) {
      return res.status(403).json({ message: 'Not authorized to pay for this order' });
    }
    order.isPaid = true;
    order.paidAt = Date.now();
    const updated = await order.save();
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

// PUT /api/orders/:id/status — admin: Processing | Shipped | Delivered
router.put('/:id/status', protect, admin, async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['Processing', 'Shipped', 'Delivered'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    order.status = status;
    if (status === 'Delivered') {
      order.isDelivered = true;
      order.deliveredAt = Date.now();
    }
    const updated = await order.save();
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
