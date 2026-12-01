import { Link } from 'react-router-dom';
import Rating from './Rating';
import WishlistButton from './WishlistButton';
import { useCart } from '../context/CartContext';

export default function ProductCard({ product }) {
  const { addItem } = useCart();

  return (
    <div className="card">
      <div className="card-img-wrap">
        <Link to={`/product/${product._id}`}>
          {product.image ? (
            <img className="card-img" src={product.image} alt={product.name} loading="lazy" />
          ) : (
            <div className="card-img card-img-placeholder">ShopSphere</div>
          )}
        </Link>
        <WishlistButton product={product} />
      </div>
      <div className="card-body">
        <span className="card-category">{product.category}</span>
        <Link to={`/product/${product._id}`} className="card-title">
          {product.name}
        </Link>
        <Rating value={product.rating} text={`${product.numReviews} reviews`} />
        <div className="card-footer">
          <span className="price">₹{product.price.toLocaleString('en-IN')}</span>
          <button
            className="btn btn-primary btn-sm"
            disabled={product.countInStock === 0}
            onClick={() => addItem(product, 1)}
          >
            {product.countInStock === 0 ? 'Out of stock' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  );
}
