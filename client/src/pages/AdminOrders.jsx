import { useEffect, useState } from 'react';
import { api } from '../api';
import { Loader, Message } from '../components/Message';

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    api
      .get('/orders')
      .then(setOrders)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const changeStatus = async (id, status) => {
    try {
      await api.put(`/orders/${id}/status`, { status });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <div className="container"><Loader /></div>;

  return (
    <div className="container">
      <h1>Admin — Orders</h1>
      {error && <Message>{error}</Message>}
      {!error && orders.length === 0 && <Message variant="info">No orders yet.</Message>}
      <table className="table">
        <thead>
          <tr>
            <th>Order</th>
            <th>Customer</th>
            <th>Date</th>
            <th>Items</th>
            <th>Total</th>
            <th>Paid</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o._id}>
              <td>#{o._id.slice(-8)}</td>
              <td>
                {o.user?.name}
                <br />
                <small>{o.user?.email}</small>
              </td>
              <td>{new Date(o.createdAt).toLocaleDateString('en-IN')}</td>
              <td>{o.orderItems.reduce((s, i) => s + i.qty, 0)}</td>
              <td>₹{o.totalPrice.toLocaleString('en-IN')}</td>
              <td>{o.isPaid ? 'Yes' : 'No'}</td>
              <td>
                <select value={o.status} onChange={(e) => changeStatus(o._id, e.target.value)}>
                  <option>Processing</option>
                  <option>Shipped</option>
                  <option>Delivered</option>
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
