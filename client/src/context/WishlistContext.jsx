import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../api';
import { useAuth } from './AuthContext';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const [items, setItems] = useState([]);

  // Load the wishlist whenever the logged-in user changes
  useEffect(() => {
    if (!user) {
      setItems([]);
      return;
    }
    api
      .get('/wishlist')
      .then(setItems)
      .catch(() => setItems([]));
  }, [user]);

  const isWished = useCallback(
    (productId) => items.some((p) => p._id === productId),
    [items]
  );

  // Toggle a product in/out of the wishlist; returns the new wished state
  const toggleWish = useCallback(
    async (product) => {
      const wished = isWished(product._id);
      const updated = wished
        ? await api.del(`/wishlist/${product._id}`)
        : await api.post(`/wishlist/${product._id}`);
      setItems(updated);
      return !wished;
    },
    [isWished]
  );

  return (
    <WishlistContext.Provider value={{ items, count: items.length, isWished, toggleWish }}>
      {children}
    </WishlistContext.Provider>
  );
}

export const useWishlist = () => useContext(WishlistContext);
