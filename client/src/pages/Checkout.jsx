import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useCart } from '../context/CartContext';
import { Message } from '../components/Message';

export default function Checkout() {
  const { items, subtotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [address, setAddress] = useState({ address: '', city: '', postalCode: '', country: 'India' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (field) => (e) => setAddress((a) => ({ ...a, [field]: e.target.value }));

  const placeOrder = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const order = await api.post('/orders', {
        orderItems: items.map((i) => ({ product: i.product, qty: i.qty })),
        shippingAddress: address,
        paymentMethod: 'MockPay',
      });
      // Mock payment step
      await api.put(`/orders/${order._id}/pay`, {});
      clearCart();
      navigate('/myorders');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="container narrow">
        <h1>Checkout</h1>
        <Message variant="info">Your cart is empty — add something before checking out.</Message>
      </div>
    );
  }

  return (
    <div className="container narrow">
      <h1>Checkout</h1>
      {error && <Message>{error}</Message>}
      <div className="summary-box">
        {items.map((i) => (
          <p key={i.product}>
            {i.name} × {i.qty} — ₹{(i.price * i.qty).toLocaleString('en-IN')}
          </p>
        ))}
        <p>
          <strong>Subtotal: ₹{subtotal.toLocaleString('en-IN')}</strong> (shipping + 5% tax added by
          the server)
        </p>
      </div>
      <form className="form" onSubmit={placeOrder}>
        <label>
          Street address
          <input required value={address.address} onChange={set('address')} />
        </label>
        <label>
          City
          <input required value={address.city} onChange={set('city')} />
        </label>
        <label>
          Postal code
          <input required value={address.postalCode} onChange={set('postalCode')} />
        </label>
        <label>
          Country
          <input required value={address.country} onChange={set('country')} />
        </label>
        <label>
          Payment method
          <select disabled>
            <option>MockPay (demo payment)</option>
          </select>
        </label>
        <button className="btn btn-primary" type="submit" disabled={busy}>
          {busy ? 'Placing order…' : 'Place Order & Pay'}
        </button>
      </form>
    </div>
  );
}
