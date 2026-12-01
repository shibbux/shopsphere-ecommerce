import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

export default function Header() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const { count: wishCount } = useWishlist();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="header">
      <div className="container header-inner">
        <Link to="/" className="logo">
          Shop<span>Sphere</span>
        </Link>
        <nav className="nav">
          <NavLink to="/">Shop</NavLink>
          <NavLink to="/cart">
            Cart{count > 0 && <span className="badge">{count}</span>}
          </NavLink>
          {user ? (
            <>
              <NavLink to="/wishlist">
                Wishlist{wishCount > 0 && <span className="badge">{wishCount}</span>}
              </NavLink>
              <NavLink to="/myorders">My Orders</NavLink>
              {user.isAdmin && <NavLink to="/admin/products">Admin Products</NavLink>}
              {user.isAdmin && <NavLink to="/admin/orders">Admin Orders</NavLink>}
              <span className="nav-user">Hi, {user.name.split(' ')[0]}</span>
              <button className="btn btn-ghost" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login">Login</NavLink>
              <NavLink to="/register">Register</NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
