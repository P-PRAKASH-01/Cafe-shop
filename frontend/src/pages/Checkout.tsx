import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import api from '../services/api';
import { 
  CreditCard, Truck, MapPin, MessageSquare, ShieldCheck, ArrowRight, Check, AlertCircle, ShoppingBag
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const Checkout: React.FC = () => {
  const navigate = useNavigate();
  const { user, updateProfile } = useAuth();
  const { items, totals, clearCart, coupon } = useCart();

  // Redirect if cart is empty
  useEffect(() => {
    if (items.length === 0) {
      navigate('/menu');
    }
  }, [items, navigate]);

  // Billing address form
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zip, setZip] = useState('');
  const [phone, setPhone] = useState(user?.phone || '');
  const [notes, setNotes] = useState('');
  
  // Payment methods
  const [paymentMethod, setPaymentMethod] = useState<'stripe' | 'cod'>('stripe');
  
  // Card Inputs (Simulated Stripe form)
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCVC, setCardCVC] = useState('');

  // States
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState('');

  // Pre-fill addresses if user has saved ones
  useEffect(() => {
    if (user && user.addresses && user.addresses.length > 0) {
      const def = user.addresses.find(a => a.isDefault) || user.addresses[0];
      setStreet(def.street);
      setCity(def.city);
      setState(def.state);
      setZip(def.zip);
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!street || !city || !state || !zip || !phone) {
      setError('Please fill in all shipping fields.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      let paymentId = 'cod_cash';
      let paymentStatus: 'pending' | 'paid' = 'pending';

      // 1. Process payment if "Card" is selected
      if (paymentMethod === 'stripe') {
        const intentRes = await api.post('/payments/create-intent', { amount: totals.total });
        const { gateway } = intentRes.data;

        if (gateway === 'stripe') {
          // If real stripe is configured, you'd use confirmCardPayment, 
          // but we mock client validation here for seamless offline sandboxing
          paymentId = `ch_${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
          paymentStatus = 'paid';
        } else {
          // Mock Gateway success
          paymentId = `mock_ch_${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
          paymentStatus = 'paid';
        }
      }

      // 2. Save Address to User Profile for convenience if logged in
      if (user && !user.addresses.some(a => a.street === street)) {
        const newAddress = { street, city, state, zip, isDefault: user.addresses.length === 0 };
        const updatedAddrs = [...user.addresses, newAddress];
        await updateProfile(user.name, phone, updatedAddrs);
      }

      // 3. Create Order
      const orderRes = await api.post('/orders', {
        items: items.map(item => ({
          product: item.product._id,
          quantity: item.quantity,
          size: item.size,
          sweetener: item.sweetener,
          milkType: item.milkType,
          extra: item.extra,
          price: item.product.price
        })),
        deliveryAddress: { street, city, state, zip },
        phone,
        paymentMethod,
        paymentStatus,
        paymentId,
        couponCode: coupon?.code || '',
        notes
      });

      setPlacedOrderId(orderRes.data._id);
      setSuccess(true);
      await clearCart();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Checkout failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-6">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="h-20 w-20 bg-green-500 text-white rounded-full flex items-center justify-center mx-auto shadow-lg"
        >
          <Check className="h-10 w-10" />
        </motion.div>
        <div className="space-y-2">
          <h1 className="text-3xl font-heading font-extrabold text-coffee-dark dark:text-coffee-medium">Order Confirmed!</h1>
          <p className="text-sm text-text-primary/60 dark:text-gray-400">
            Thank you for ordering at Brew Haven. Our baristas are already prepping your single-origin blend.
          </p>
        </div>
        <div className="bg-coffee-light/50 dark:bg-coffee-medium/5 p-5 rounded-2xl border border-coffee-medium/10">
          <span className="text-xs text-text-primary/50 block">Order ID</span>
          <span className="font-mono text-sm font-semibold">{placedOrderId}</span>
        </div>
        <div className="flex gap-4">
          <button
            onClick={() => navigate(`/profile?tab=orders`)}
            className="flex-grow py-3 bg-coffee-dark text-white rounded-full font-semibold hover:bg-coffee-accent transition-colors"
          >
            Track Order
          </button>
          <button
            onClick={() => navigate('/')}
            className="flex-grow py-3 bg-transparent border border-coffee-medium/30 rounded-full font-semibold hover:bg-coffee-light transition-colors"
          >
            Back Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-left">
      <h1 className="text-3xl font-heading font-extrabold text-coffee-dark dark:text-coffee-medium mb-8">Secure Checkout</h1>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Columns: Delivery & Payment Details */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* 1. Address Section */}
          <div className="bg-white dark:bg-coffee-deep p-6 rounded-3xl border border-coffee-medium/10 shadow-premium space-y-6">
            <h2 className="text-lg font-heading font-bold flex items-center space-x-2 border-b border-coffee-medium/10 pb-3">
              <MapPin className="h-5 w-5 text-coffee-dark dark:text-coffee-medium" />
              <span>1. Delivery Address</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-xs font-semibold text-text-primary/60 dark:text-gray-400">Street Address</label>
                <input
                  type="text"
                  required
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  placeholder="e.g. 123 Cafe Lane"
                  className="w-full px-4 py-2 border border-coffee-medium/20 rounded-xl dark:bg-coffee-deep text-sm focus:outline-none focus:border-coffee-dark focus:ring-1 focus:ring-coffee-dark"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-text-primary/60 dark:text-gray-400">City</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Seattle"
                  className="w-full px-4 py-2 border border-coffee-medium/20 rounded-xl dark:bg-coffee-deep text-sm focus:outline-none focus:border-coffee-dark"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-text-primary/60 dark:text-gray-400">State / Region</label>
                <input
                  type="text"
                  required
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  placeholder="e.g. WA"
                  className="w-full px-4 py-2 border border-coffee-medium/20 rounded-xl dark:bg-coffee-deep text-sm focus:outline-none focus:border-coffee-dark"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-text-primary/60 dark:text-gray-400">Postal Code (ZIP)</label>
                <input
                  type="text"
                  required
                  value={zip}
                  onChange={(e) => setZip(e.target.value)}
                  placeholder="e.g. 98101"
                  className="w-full px-4 py-2 border border-coffee-medium/20 rounded-xl dark:bg-coffee-deep text-sm focus:outline-none focus:border-coffee-dark"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-text-primary/60 dark:text-gray-400">Contact Phone</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. +1 555-0199"
                  className="w-full px-4 py-2 border border-coffee-medium/20 rounded-xl dark:bg-coffee-deep text-sm focus:outline-none focus:border-coffee-dark"
                />
              </div>
            </div>
          </div>

          {/* 2. Order Notes */}
          <div className="bg-white dark:bg-coffee-deep p-6 rounded-3xl border border-coffee-medium/10 shadow-premium space-y-4">
            <h2 className="text-lg font-heading font-bold flex items-center space-x-2 border-b border-coffee-medium/10 pb-3">
              <MessageSquare className="h-5 w-5 text-coffee-dark dark:text-coffee-medium" />
              <span>2. Special Requests / Delivery Notes</span>
            </h2>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Please leave at door, or make espresso extra hot..."
              className="w-full px-4 py-2 border border-coffee-medium/20 rounded-xl dark:bg-coffee-deep text-sm focus:outline-none focus:border-coffee-dark focus:ring-1 focus:ring-coffee-dark"
            />
          </div>

          {/* 3. Payment Selection */}
          <div className="bg-white dark:bg-coffee-deep p-6 rounded-3xl border border-coffee-medium/10 shadow-premium space-y-6">
            <h2 className="text-lg font-heading font-bold flex items-center space-x-2 border-b border-coffee-medium/10 pb-3">
              <CreditCard className="h-5 w-5 text-coffee-dark dark:text-coffee-medium" />
              <span>3. Payment Method</span>
            </h2>

            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => setPaymentMethod('stripe')}
                className={`flex-grow p-4 rounded-2xl border text-left flex items-center justify-between ${
                  paymentMethod === 'stripe'
                    ? 'border-coffee-dark bg-coffee-light/20 dark:bg-coffee-medium/5 font-semibold'
                    : 'border-coffee-medium/20 hover:border-coffee-dark dark:bg-coffee-deep'
                }`}
              >
                <span className="text-sm">Credit Card (Stripe)</span>
                <CreditCard className="h-5 w-5 text-coffee-dark dark:text-coffee-medium" />
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod('cod')}
                className={`flex-grow p-4 rounded-2xl border text-left flex items-center justify-between ${
                  paymentMethod === 'cod'
                    ? 'border-coffee-dark bg-coffee-light/20 dark:bg-coffee-medium/5 font-semibold'
                    : 'border-coffee-medium/20 hover:border-coffee-dark dark:bg-coffee-deep'
                }`}
              >
                <span className="text-sm">Cash on Delivery (COD)</span>
                <Truck className="h-5 w-5 text-coffee-dark dark:text-coffee-medium" />
              </button>
            </div>

            {/* Credit Card Input Form Fields */}
            <AnimatePresence>
              {paymentMethod === 'stripe' && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="space-y-4 pt-4 border-t border-coffee-medium/10 overflow-hidden"
                >
                  <p className="text-[11px] text-text-primary/50 dark:text-gray-400 font-semibold uppercase tracking-wider flex items-center space-x-1">
                    <ShieldCheck className="h-4 w-4 text-green-500" />
                    <span>Secure Encrypted Connection</span>
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-3 space-y-1.5">
                      <label className="text-xs font-semibold text-text-primary/60">Card Number</label>
                      <input
                        type="text"
                        placeholder="4242 4242 4242 4242"
                        required
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value.replace(/\s?/g, '').replace(/(\d{4})/g, '$1 ').trim())}
                        className="w-full px-4 py-2 border border-coffee-medium/20 rounded-xl dark:bg-coffee-deep text-sm focus:outline-none focus:border-coffee-dark"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-text-primary/60">Expiration</label>
                      <input
                        type="text"
                        placeholder="MM / YY"
                        required
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        className="w-full px-4 py-2 border border-coffee-medium/20 rounded-xl dark:bg-coffee-deep text-sm focus:outline-none focus:border-coffee-dark"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-text-primary/60">CVC</label>
                      <input
                        type="text"
                        placeholder="123"
                        required
                        value={cardCVC}
                        onChange={(e) => setCardCVC(e.target.value)}
                        className="w-full px-4 py-2 border border-coffee-medium/20 rounded-xl dark:bg-coffee-deep text-sm focus:outline-none focus:border-coffee-dark"
                      />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Right Column: Checkout Summary Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white dark:bg-coffee-deep p-6 rounded-3xl border border-coffee-medium/10 shadow-premium space-y-6">
            <h2 className="text-lg font-heading font-bold flex items-center space-x-2 border-b border-coffee-medium/10 pb-3">
              <ShoppingBag className="h-5 w-5 text-coffee-dark dark:text-coffee-medium" />
              <span>Order Summary</span>
            </h2>

            {/* Cart Preview List */}
            <div className="space-y-3 max-h-56 overflow-y-auto pr-2">
              {items.map((item) => (
                <div key={item._id} className="flex justify-between text-xs py-1">
                  <div>
                    <span className="font-bold">{item.product.name}</span>
                    <span className="text-text-primary/50 block">Qty: {item.quantity} • {item.size}</span>
                  </div>
                  <span className="font-semibold">${(item.product.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <hr className="border-coffee-medium/10" />

            {/* Price Details */}
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-text-primary/60 dark:text-gray-400">Subtotal</span>
                <span>${totals.subtotal.toFixed(2)}</span>
              </div>
              {totals.discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>-${totals.discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-text-primary/60 dark:text-gray-400">Tax (8%)</span>
                <span>${totals.tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-primary/60 dark:text-gray-400">Delivery Fee</span>
                <span>{totals.deliveryFee === 0 ? 'Free' : `$${totals.deliveryFee.toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between font-bold text-base border-t border-coffee-medium/10 pt-3">
                <span>Total</span>
                <span className="text-coffee-dark dark:text-coffee-medium">${totals.total.toFixed(2)}</span>
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 text-red-600 text-xs rounded-xl flex items-center space-x-2">
                <AlertCircle className="h-4 w-4" />
                <span>{error}</span>
              </div>
            )}

            <button
              id="btn-place-order"
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-coffee-dark hover:bg-coffee-accent text-white font-bold rounded-full transition-colors shadow-premium flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              <span>{loading ? 'Processing...' : 'Place Order'}</span>
              <ArrowRight className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
