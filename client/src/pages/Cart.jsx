import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { Message } from '../components/Message';

export default function Cart() {
  const { items, updateQty, removeItem, subtotal } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="container">
        <h1>Your Cart</h1>
        <Message variant="info">
          Your cart is empty. <Link to="/">Continue shopping</Link>
        </Message>
      </div>
    );
  }

  return (
    <div className="container">
      <h1>Your Cart</h1>
      <div className="cart-layout">
        <div className="cart-items">
          {items.map((item) => (
            <div key={item.product} className="cart-row">
              {item.image && <img src={item.image} alt={item.name} />}
              <Link to={`/product/${item.product}`} className="cart-name">
                {item.name}
              </Link>
              <span>₹{item.price.toLocaleString('en-IN')}</span>
              <select
                value={item.qty}
                onChange={(e) => updateQty(item.product, Number(e.target.value))}
              >
                {[...Array(Math.min(item.countInStock || 10, 10)).keys()].map((i) => (
                  <option key={i + 1} value={i + 1}>
                    {i + 1}
                  </option>
                ))}
              </select>
              <span className="cart-line-total">
                ₹{(item.price * item.qty).toLocaleString('en-IN')}
              </span>
              <button className="btn btn-ghost btn-sm" onClick={() => removeItem(item.product)}>
                Remove
              </button>
            </div>
          ))}
        </div>
        <aside className="summary-box">
          <h3>Order Summary</h3>
          <p>
            Subtotal ({items.reduce((s, i) => s + i.qty, 0)} items):{' '}
            <strong>₹{subtotal.toLocaleString('en-IN')}</strong>
          </p>
          <p className="form-note">Shipping &amp; tax calculated at checkout. Free shipping over ₹500.</p>
          <button
            className="btn btn-primary btn-block"
            onClick={() => navigate(user ? '/checkout' : '/login')}
          >
            {user ? 'Proceed to Checkout' : 'Login to Checkout'}
          </button>
        </aside>
      </div>
    </div>
  );
}
