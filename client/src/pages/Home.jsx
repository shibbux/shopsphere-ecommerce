import { useEffect, useState } from 'react';
import { api } from '../api';
import ProductCard from '../components/ProductCard';
import { Loader, Message } from '../components/Message';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [keyword, setKeyword] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('newest');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/products/categories', { auth: false })
      .then(setCategories)
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit: 8, sort });
    if (keyword) params.set('keyword', keyword);
    if (category) params.set('category', category);
    api
      .get(`/products?${params.toString()}`, { auth: false })
      .then((data) => {
        setProducts(data.products);
        setPages(data.pages);
        setError('');
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [keyword, category, sort, page]);

  const submitSearch = (e) => {
    e.preventDefault();
    setPage(1);
    setKeyword(search.trim());
  };

  return (
    <div className="container">
      <section className="hero">
        <h1>Everything you love, in one sphere.</h1>
        <p>Electronics, fashion, home essentials and books — delivered to your door.</p>
      </section>

      <form className="toolbar" onSubmit={submitSearch}>
        <input
          type="text"
          placeholder="Search products…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="newest">Newest</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="rating">Top Rated</option>
        </select>
        <button className="btn btn-primary" type="submit">
          Search
        </button>
      </form>

      {loading ? (
        <Loader />
      ) : error ? (
        <Message>{error}</Message>
      ) : products.length === 0 ? (
        <Message variant="info">No products match your filters.</Message>
      ) : (
        <>
          <div className="grid">
            {products.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
          {pages > 1 && (
            <div className="pagination">
              <button
                className="btn btn-ghost"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                ← Prev
              </button>
              <span>
                Page {page} of {pages}
              </span>
              <button
                className="btn btn-ghost"
                disabled={page >= pages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
