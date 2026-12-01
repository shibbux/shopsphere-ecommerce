import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import Rating from '../components/Rating';
import WishlistButton from '../components/WishlistButton';
import { Loader, Message } from '../components/Message';

export default function ProductDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { addItem } = useCart();
  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewMsg, setReviewMsg] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    api
      .get(`/products/${id}`, { auth: false })
      .then(setProduct)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, [id]);

  const submitReview = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/products/${id}/reviews`, { rating: Number(rating), comment });
      setComment('');
      setReviewMsg('Thanks! Your review was added.');
      load();
    } catch (err) {
      setReviewMsg(err.message);
    }
  };

  if (loading) return <div className="container"><Loader /></div>;
  if (error) return <div className="container"><Message>{error}</Message></div>;
  if (!product) return null;

  return (
    <div className="container">
      <Link to="/" className="back-link">← Back to shop</Link>
      <div className="detail">
        {product.image ? (
          <img className="detail-img" src={product.image} alt={product.name} />
        ) : (
          <div className="detail-img card-img-placeholder">ShopSphere</div>
        )}
        <div className="detail-info">
          <span className="card-category">{product.category} · {product.brand}</span>
          <h1>{product.name}</h1>
          <Rating value={product.rating} text={`${product.numReviews} reviews`} />
          <p className="detail-price">₹{product.price.toLocaleString('en-IN')}</p>
          <p>{product.description}</p>
          <p className={product.countInStock > 0 ? 'in-stock' : 'out-stock'}>
            {product.countInStock > 0 ? `In stock (${product.countInStock})` : 'Out of stock'}
          </p>
          {product.countInStock > 0 && (
            <div className="detail-actions">
              <select value={qty} onChange={(e) => setQty(Number(e.target.value))}>
                {[...Array(Math.min(product.countInStock, 10)).keys()].map((i) => (
                  <option key={i + 1} value={i + 1}>
                    {i + 1}
                  </option>
                ))}
              </select>
              <button className="btn btn-primary" onClick={() => addItem(product, qty)}>
                Add to Cart
              </button>
              <WishlistButton product={product} variant="label" />
            </div>
          )}
          {product.countInStock === 0 && (
            <div className="detail-actions">
              <WishlistButton product={product} variant="label" />
            </div>
          )}
        </div>
      </div>

      <section className="reviews">
        <h2>Reviews</h2>
        {product.reviews.length === 0 && <p>No reviews yet. Be the first to review this product.</p>}
        {product.reviews.map((r) => (
          <div key={r._id} className="review">
            <strong>{r.name}</strong>
            <Rating value={r.rating} />
            <p>{r.comment}</p>
            <small>{new Date(r.createdAt).toLocaleDateString('en-IN')}</small>
          </div>
        ))}

        <h3>Write a review</h3>
        {user ? (
          <form className="review-form" onSubmit={submitReview}>
            <select value={rating} onChange={(e) => setRating(e.target.value)}>
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} — {['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'][n]}
                </option>
              ))}
            </select>
            <textarea
              required
              rows="3"
              placeholder="Share your experience with this product…"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
            <button className="btn btn-primary" type="submit">
              Submit Review
            </button>
            {reviewMsg && <p className="form-note">{reviewMsg}</p>}
          </form>
        ) : (
          <p>
            Please <Link to="/login">sign in</Link> to write a review.
          </p>
        )}
      </section>
    </div>
  );
}
