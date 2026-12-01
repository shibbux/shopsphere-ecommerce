import { useEffect, useState } from 'react';
import { api } from '../api';
import { Loader, Message } from '../components/Message';

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/orders/myorders')
      .then(setOrders)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="container"><Loader /></div>;

  return (
    <div className="container">
      <h1>My Orders</h1>
      {error && <Message>{error}</Message>}
      {!error && orders.length === 0 && (
        <Message variant="info">You have not placed any orders yet.</Message>
      )}
      {orders.map((order) => (
        <div key={order._id} className="order-card">
          <div className="order-head">
            <span>
              <strong>Order</strong> #{order._id.slice(-8)}
            </span>
            <span>{new Date(order.createdAt).toLocaleDateString('en-IN')}</span>
            <span className={`status status-${order.status.toLowerCase()}`}>{order.status}</span>
            <span>{order.isPaid ? 'Paid' : 'Not paid'}</span>
            <strong>₹{order.totalPrice.toLocaleString('en-IN')}</strong>
          </div>
          <ul className="order-items">
            {order.orderItems.map((i) => (
              <li key={i.product}>
                {i.name} × {i.qty} — ₹{(i.price * i.qty).toLocaleString('en-IN')}
              </li>
            ))}
          </ul>
          <p className="form-note">
            Ship to: {order.shippingAddress.address}, {order.shippingAddress.city},{' '}
            {order.shippingAddress.postalCode}, {order.shippingAddress.country}
          </p>
        </div>
      ))}
    </div>
  );
}
