import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

interface WishlistContextType {
  products: any[];
  loading: boolean;
  toggleWishlist: (productId: string) => Promise<void>;
  isInWishlist: (productId: string) => boolean;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export const WishlistProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch wishlist
  useEffect(() => {
    const loadWishlist = async () => {
      setLoading(true);
      if (user) {
        try {
          const res = await api.get('/wishlist');
          setProducts(res.data.products || []);
        } catch (error) {
          console.error('Error loading server wishlist', error);
        }
      } else {
        const local = localStorage.getItem('brew_haven_wishlist');
        if (local) {
          try {
            setProducts(JSON.parse(local));
          } catch (e) {
            setProducts([]);
          }
        } else {
          setProducts([]);
        }
      }
      setLoading(false);
    };

    loadWishlist();
  }, [user]);

  // Sync guest wishlist to local storage
  useEffect(() => {
    if (!user) {
      localStorage.setItem('brew_haven_wishlist', JSON.stringify(products));
    }
  }, [products, user]);

  const toggleWishlist = async (productId: string) => {
    if (user) {
      try {
        const res = await api.post('/wishlist/toggle', { productId });
        setProducts(res.data.products || []);
      } catch (error) {
        console.error('Error toggling server wishlist', error);
      }
    } else {
      // Guest toggling (we need full product details in wishlist for UI, but toggle request only gives ID.
      // To keep it simple, we can filter/toggle. If it's a guest, they can bookmark items by storing ID.
      // We will map IDs for guest wishlist.
      setProducts((prev) => {
        const exists = prev.some((p) => (p._id || p) === productId);
        if (exists) {
          return prev.filter((p) => (p._id || p) !== productId);
        } else {
          // just push a mock object containing _id
          return [...prev, { _id: productId }];
        }
      });
    }
  };

  const isInWishlist = (productId: string) => {
    return products.some((p) => (p._id || p) === productId);
  };

  return (
    <WishlistContext.Provider value={{ products, loading, toggleWishlist, isInWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) throw new Error('useWishlist must be used within WishlistProvider');
  return context;
};
