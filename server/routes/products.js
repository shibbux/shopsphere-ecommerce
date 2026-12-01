const express = require('express');
const Product = require('../models/Product');
const { protect, admin } = require('../middleware/auth');

const router = express.Router();

// GET /api/products?keyword=&category=&sort=price-asc|price-desc|rating|newest&page=&limit=
// Public. Supports search, category filter, sorting and pagination.
router.get('/', async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 8));

    const filter = {};
    if (req.query.keyword) {
      // Escape the keyword so it is matched literally. Passing raw user input
      // into $regex made searches like "phone (" or "[" throw a MongoDB
      // "Regular expression is invalid" error and surface as a 500.
      const keyword = String(req.query.keyword).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.name = { $regex: keyword, $options: 'i' };
    }
    if (req.query.category) {
      filter.category = req.query.category;
    }

    const sortMap = {
      'price-asc': { price: 1 },
      'price-desc': { price: -1 },
      rating: { rating: -1 },
      newest: { createdAt: -1 },
    };
    const sort = sortMap[req.query.sort] || { createdAt: -1 };

    const total = await Product.countDocuments(filter);
    const products = await Product.find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit);

    res.json({ products, page, pages: Math.ceil(total / limit), total });
  } catch (err) {
    next(err);
  }
});

// GET /api/products/categories — distinct category list (declared before /:id)
router.get('/categories', async (req, res, next) => {
  try {
    const categories = await Product.distinct('category');
    res.json(categories);
  } catch (err) {
    next(err);
  }
});

// GET /api/products/:id — public
router.get('/:id', async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    next(err);
  }
});

// POST /api/products — admin
router.post('/', protect, admin, async (req, res, next) => {
  try {
    const { name, price, image, brand, category, description, countInStock } = req.body;
    if (!name || price === undefined || !category) {
      return res.status(400).json({ message: 'Name, price and category are required' });
    }
    const product = await Product.create({
      user: req.user._id,
      name,
      price,
      image: image || '',
      brand: brand || '',
      category,
      description: description || '',
      countInStock: countInStock || 0,
    });
    res.status(201).json(product);
  } catch (err) {
    next(err);
  }
});

// PUT /api/products/:id — admin
router.put('/:id', protect, admin, async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    const fields = ['name', 'price', 'image', 'brand', 'category', 'description', 'countInStock'];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) product[f] = req.body[f];
    });
    const updated = await product.save();
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/products/:id — admin
router.delete('/:id', protect, admin, async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    await product.deleteOne();
    res.json({ message: 'Product removed' });
  } catch (err) {
    next(err);
  }
});

// POST /api/products/:id/reviews — logged-in users, one review per user
router.post('/:id/reviews', protect, async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    if (!rating || !comment) {
      return res.status(400).json({ message: 'Rating and comment are required' });
    }
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    const alreadyReviewed = product.reviews.some(
      (r) => r.user.toString() === req.user._id.toString()
    );
    if (alreadyReviewed) {
      return res.status(400).json({ message: 'You have already reviewed this product' });
    }

    product.reviews.push({
      user: req.user._id,
      name: req.user.name,
      rating: Number(rating),
      comment,
    });
    product.recalcRating();
    await product.save();
    res.status(201).json({ message: 'Review added', rating: product.rating, numReviews: product.numReviews });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
