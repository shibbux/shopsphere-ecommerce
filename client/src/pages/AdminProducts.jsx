import { useEffect, useState } from 'react';
import { api } from '../api';
import { Loader, Message } from '../components/Message';

const emptyForm = { name: '', price: '', category: '', brand: '', image: '', description: '', countInStock: '' };

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = () => {
    api
      .get('/products?limit=50', { auth: false })
      .then((data) => setProducts(data.products))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      price: Number(form.price),
      countInStock: Number(form.countInStock) || 0,
    };
    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
        setNotice('Product updated.');
      } else {
        await api.post('/products', payload);
        setNotice('Product created.');
      }
      setForm(emptyForm);
      setEditingId(null);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const startEdit = (p) => {
    setEditingId(p._id);
    setForm({
      name: p.name,
      price: p.price,
      category: p.category,
      brand: p.brand || '',
      image: p.image || '',
      description: p.description || '',
      countInStock: p.countInStock,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await api.del(`/products/${id}`);
      setNotice('Product deleted.');
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <div className="container"><Loader /></div>;

  return (
    <div className="container">
      <h1>Admin — Products</h1>
      {error && <Message>{error}</Message>}
      {notice && <Message variant="success">{notice}</Message>}

      <form className="form admin-form" onSubmit={submit}>
        <h3>{editingId ? 'Edit product' : 'Add a product'}</h3>
        <div className="form-grid">
          <label>Name<input required value={form.name} onChange={set('name')} /></label>
          <label>Price (₹)<input required type="number" min="0" value={form.price} onChange={set('price')} /></label>
          <label>Category<input required value={form.category} onChange={set('category')} /></label>
          <label>Brand<input value={form.brand} onChange={set('brand')} /></label>
          <label>Stock<input type="number" min="0" value={form.countInStock} onChange={set('countInStock')} /></label>
          <label>Image URL<input value={form.image} onChange={set('image')} /></label>
        </div>
        <label>
          Description
          <textarea rows="3" value={form.description} onChange={set('description')} />
        </label>
        <div className="row-gap">
          <button className="btn btn-primary" type="submit">
            {editingId ? 'Save Changes' : 'Create Product'}
          </button>
          {editingId && (
            <button
              className="btn btn-ghost"
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(emptyForm);
              }}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <table className="table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Category</th>
            <th>Price</th>
            <th>Stock</th>
            <th>Rating</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p._id}>
              <td>{p.name}</td>
              <td>{p.category}</td>
              <td>₹{p.price.toLocaleString('en-IN')}</td>
              <td>{p.countInStock}</td>
              <td>{p.rating.toFixed(1)} ({p.numReviews})</td>
              <td className="row-gap">
                <button className="btn btn-ghost btn-sm" onClick={() => startEdit(p)}>Edit</button>
                <button className="btn btn-danger btn-sm" onClick={() => remove(p._id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
