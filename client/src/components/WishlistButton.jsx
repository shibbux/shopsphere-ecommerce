import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';

function HeartIcon({ filled }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill={filled ? '#e11d48' : 'none'}
      stroke={filled ? '#e11d48' : 'currentColor'}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  );
}

// Heart toggle for a product. variant "icon" = round overlay button (cards),
// variant "label" = ghost button with text (product detail page).
export default function WishlistButton({ product, variant = 'icon' }) {
  const { user } = useAuth();
  const { isWished, toggleWish } = useWishlist();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const wished = isWished(product._id);

  const onClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      navigate('/login');
      return;
    }
    setBusy(true);
    try {
      await toggleWish(product);
    } catch {
      /* wishlist errors are non-fatal in the UI */
    } finally {
      setBusy(false);
    }
  };

  if (variant === 'label') {
    return (
      <button
        type="button"
        className={`btn btn-ghost wish-label-btn${wished ? ' active' : ''}`}
        onClick={onClick}
        disabled={busy}
        aria-pressed={wished}
      >
        <HeartIcon filled={wished} />
        {wished ? 'Wishlisted' : 'Add to Wishlist'}
      </button>
    );
  }

  return (
    <button
      type="button"
      className={`wish-btn${wished ? ' active' : ''}`}
      onClick={onClick}
      disabled={busy}
      aria-pressed={wished}
      aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
      title={wished ? 'Remove from wishlist' : 'Add to wishlist'}
    >
      <HeartIcon filled={wished} />
    </button>
  );
}
