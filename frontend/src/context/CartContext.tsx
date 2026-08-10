import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

export interface CartItem {
  _id?: string;
  product: {
    _id: string;
    name: string;
    price: number;
    images: string[];
    description: string;
  };
  quantity: number;
  size: string;
  sweetener: string;
  milkType: string;
  extra: string;
}

interface Coupon {
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
}

interface CartContextType {
  items: CartItem[];
  coupon: Coupon | null;
  couponError: string | null;
  loading: boolean;
  addToCart: (product: any, quantity: number, size?: string, sweetener?: string, milkType?: string, extra?: string) => Promise<void>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeFromCart: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  applyCouponCode: (code: string) => Promise<void>;
  removeCoupon: () => void;
  totals: {
    subtotal: number;
    discount: number;
    tax: number;
    deliveryFee: number;
    total: number;
  };
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Sync cart from DB on login, or load from localStorage for guests
  useEffect(() => {
    const loadCart = async () => {
      setLoading(true);
      if (user) {
        try {
          const res = await api.get('/cart');
          setItems(res.data.items || []);
        } catch (error) {
          console.error('Error loading server cart', error);
        }
      } else {
        const local = localStorage.getItem('brew_haven_cart');
        if (local) {
          try {
            setItems(JSON.parse(local));
          } catch (e) {
            setItems([]);
          }
        } else {
          setItems([]);
        }
      }
      setLoading(false);
    };

    loadCart();
  }, [user]);

  // Sync guest cart to localStorage
  useEffect(() => {
    if (!user) {
      localStorage.setItem('brew_haven_cart', JSON.stringify(items));
    }
  }, [items, user]);

  const addToCart = async (
    product: any,
    quantity: number,
    size: string = 'Medium',
    sweetener: string = 'Regular',
    milkType: string = 'Whole Milk',
    extra: string = 'None'
  ) => {
    if (user) {
      try {
        const res = await api.post('/cart', {
          product: product._id,
          quantity,
          size,
          sweetener,
          milkType,
          extra
        });
        setItems(res.data.items || []);
      } catch (err) {
        console.error('Error adding to server cart', err);
      }
    } else {
      // Local cart addition
      setItems((prev) => {
        const index = prev.findIndex((item) => 
          item.product._id === product._id &&
          item.size === size &&
          item.sweetener === sweetener &&
          item.milkType === milkType &&
          item.extra === extra
        );

        if (index > -1) {
          const updated = [...prev];
          updated[index].quantity += quantity;
          return updated;
        } else {
          return [...prev, {
            _id: `guest_${Math.random().toString(36).substring(2, 9)}`,
            product: {
              _id: product._id,
              name: product.name,
              price: product.price,
              images: product.images,
              description: product.description
            },
            quantity,
            size,
            sweetener,
            milkType,
            extra
          }];
        }
      });
    }
  };

  const updateQuantity = async (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      await removeFromCart(itemId);
      return;
    }

    if (user) {
      try {
        // Find the item details to make api post updates
        const item = items.find(i => i._id === itemId);
        if (item) {
          // Calculate delta
          const delta = quantity - item.quantity;
          const res = await api.post('/cart', {
            product: item.product._id,
            quantity: delta,
            size: item.size,
            sweetener: item.sweetener,
            milkType: item.milkType,
            extra: item.extra
          });
          setItems(res.data.items || []);
        }
      } catch (err) {
        console.error('Error updating cart quantity', err);
      }
    } else {
      setItems((prev) => 
        prev.map((item) => (item._id === itemId ? { ...item, quantity } : item))
      );
    }
  };

  const removeFromCart = async (itemId: string) => {
    if (user) {
      try {
        const res = await api.delete(`/cart/${itemId}`);
        setItems(res.data.items || []);
      } catch (err) {
        console.error('Error deleting cart item', err);
      }
    } else {
      setItems((prev) => prev.filter((item) => item._id !== itemId));
    }
  };

  const clearCart = async () => {
    if (user) {
      try {
        await api.delete('/cart');
        setItems([]);
      } catch (err) {
        console.error('Error clearing cart', err);
      }
    } else {
      setItems([]);
    }
    setCoupon(null);
  };

  const applyCouponCode = async (code: string) => {
    setCouponError(null);
    try {
      const res = await api.post('/coupons/validate', {
        code,
        subtotal: totals.subtotal
      });
      if (res.data.valid) {
        setCoupon({
          code: res.data.code,
          discountType: res.data.discountType,
          discountValue: res.data.discountValue
        });
      }
    } catch (error: any) {
      setCouponError(error.response?.data?.message || 'Invalid coupon code');
      setCoupon(null);
    }
  };

  const removeCoupon = () => {
    setCoupon(null);
    setCouponError(null);
  };

  // Compute pricing totals dynamically
  const totals = useMemo(() => {
    const subtotal = items.reduce((sum, item) => {
      // Calculate unit price based on customization adjustments if present
      // For this sample, we keep simple base price. You can customize further if desired.
      let itemPrice = item.product.price;
      if (item.size === 'Small') itemPrice -= 0.5;
      if (item.size === 'Large') itemPrice += 0.75;
      if (item.milkType === 'Oat Milk' || item.milkType === 'Almond Milk') itemPrice += 0.5;
      if (item.extra === 'Extra Shot Espresso') itemPrice += 0.8;
      
      return sum + itemPrice * item.quantity;
    }, 0);

    let discount = 0;
    if (coupon) {
      if (coupon.discountType === 'percentage') {
        discount = subtotal * (coupon.discountValue / 100);
      } else {
        discount = coupon.discountValue;
      }
    }

    const tax = subtotal * 0.08; // 8% sales tax
    const deliveryFee = subtotal > 30 || subtotal === 0 ? 0 : 3.99;
    const total = Math.max(0, subtotal + tax + deliveryFee - discount);

    return {
      subtotal: parseFloat(subtotal.toFixed(2)),
      discount: parseFloat(discount.toFixed(2)),
      tax: parseFloat(tax.toFixed(2)),
      deliveryFee: parseFloat(deliveryFee.toFixed(2)),
      total: parseFloat(total.toFixed(2)),
    };
  }, [items, coupon]);

  return (
    <CartContext.Provider value={{
      items,
      coupon,
      couponError,
      loading,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      applyCouponCode,
      removeCoupon,
      totals
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
};
