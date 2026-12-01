const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

const productSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // admin who created it
    name: { type: String, required: [true, 'Product name is required'], trim: true },
    image: { type: String, default: '' },
    brand: { type: String, default: '' },
    category: { type: String, required: [true, 'Category is required'], trim: true },
    description: { type: String, default: '' },
    price: { type: Number, required: [true, 'Price is required'], min: 0 },
    countInStock: { type: Number, default: 0, min: 0 },
    reviews: [reviewSchema],
    rating: { type: Number, default: 0 },
    numReviews: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Recompute average rating whenever reviews change via save()
productSchema.methods.recalcRating = function () {
  this.numReviews = this.reviews.length;
  this.rating =
    this.reviews.length === 0
      ? 0
      : this.reviews.reduce((sum, r) => sum + r.rating, 0) / this.reviews.length;
};

module.exports = mongoose.model('Product', productSchema);
