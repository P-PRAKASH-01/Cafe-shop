import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import api from '../services/api';
import { 
  Compass, MapPin, Heart, Award, Settings, LogOut, ChevronRight, Truck, Check, X, Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const Profile: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, logout, updateProfile } = useAuth();
  const { products: wishlistItems, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();

  // Redirect to Auth if not logged in
  useEffect(() => {
    if (!user) {
      navigate('/auth');
    }
  }, [user, navigate]);

  // Tab State
  const activeTab = searchParams.get('tab') || 'orders';

  // Profile data state
  const [orders, setOrders] = useState<any[]>([]);
  const [addresses, setAddresses] = useState<any[]>(user?.addresses || []);
  const [loadingOrders, setLoadingOrders] = useState(true);

  // Address Editor states
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zip, setZip] = useState('');
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);

  const [activeTrackingOrder, setActiveTrackingOrder] = useState<any | null>(null);

  // Profile Settings form states
  const [settingsName, setSettingsName] = useState(user?.name || '');
  const [settingsPhone, setSettingsPhone] = useState(user?.phone || '');
  const [settingsSuccess, setSettingsSuccess] = useState(false);

  // Fetch orders
  useEffect(() => {
    const fetchOrders = async () => {
      if (!user) return;
      setLoadingOrders(true);
      try {
        const res = await api.get('/orders');
        setOrders(res.data || []);
      } catch (err) {
        console.error('Failed to load orders', err);
      } finally {
        setLoadingOrders(false);
      }
    };
    fetchOrders();
  }, [user]);

  // Fetch tracking order detail if active tracking is set
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (activeTrackingOrder) {
      const pollTracking = async () => {
        try {
          const res = await api.get(`/orders/${activeTrackingOrder._id}`);
          setActiveTrackingOrder(res.data);
        } catch (err) {
          console.error(err);
        }
      };
      // Poll every 10 seconds to show dynamic status movements
      interval = setInterval(pollTracking, 10000);
    }
    return () => clearInterval(interval);
  }, [activeTrackingOrder]);

  const handleSetTab = (tab: string) => {
    setSearchParams({ tab });
  };

  // Saved Address Book actions
  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!street || !city || !state || !zip) return;

    let updatedAddresses = [...(user?.addresses || [])];

    if (editingAddressId) {
      // Edit mode
      updatedAddresses = updatedAddresses.map(addr => 
        addr._id === editingAddressId ? { ...addr, street, city, state, zip } : addr
      );
    } else {
      // Add new
      updatedAddresses.push({
        street,
        city,
        state,
        zip,
        isDefault: updatedAddresses.length === 0
      });
    }

    try {
      await updateProfile(user!.name, user!.phone, updatedAddresses);
      setAddresses(updatedAddresses);
      handleCloseAddressModal();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteAddress = async (id: string) => {
    const updated = (user?.addresses || []).filter(a => a._id !== id);
    try {
      await updateProfile(user!.name, user!.phone, updated);
      setAddresses(updated);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSetDefaultAddress = async (id: string) => {
    const updated = (user?.addresses || []).map(a => ({
      ...a,
      isDefault: a._id === id
    }));
    try {
      await updateProfile(user!.name, user!.phone, updated);
      setAddresses(updated);
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenAddressModal = (address?: any) => {
    if (address) {
      setEditingAddressId(address._id);
      setStreet(address.street);
      setCity(address.city);
      setState(address.state);
      setZip(address.zip);
    } else {
      setEditingAddressId(null);
      setStreet('');
      setCity('');
      setState('');
      setZip('');
    }
    setShowAddressModal(true);
  };

  const handleCloseAddressModal = () => {
    setShowAddressModal(false);
  };

  // Profile update settings
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsSuccess(false);
    try {
      await updateProfile(settingsName, settingsPhone, user?.addresses || []);
      setSettingsSuccess(true);
    } catch (err) {
      console.error(err);
    }
  };

  // Timeline Order tracking helper
  const timelineSteps = [
    { label: 'Placed', status: 'placed', desc: 'Order received and logged.' },
    { label: 'Preparing', status: 'preparing', desc: 'Baristas assembling ingredients.' },
    { label: 'Brewing', status: 'brewing', desc: 'Espresso shot extracted, foaming milk.' },
    { label: 'Out for Delivery', status: 'out-for-delivery', desc: 'Handed off to our courier.' },
    { label: 'Delivered', status: 'delivered', desc: 'Order arrived at your doorstep!' }
  ];

  const getTimelineIndex = (status: string) => {
    return timelineSteps.findIndex(step => step.status === status);
  };

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-left">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left Side: Profile overview & Menu tabs */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white dark:bg-coffee-deep p-6 rounded-3xl border border-coffee-medium/10 shadow-premium text-center space-y-4">
            <div className="h-20 w-20 bg-coffee-dark dark:bg-coffee-medium text-white rounded-full flex items-center justify-center text-3xl font-bold mx-auto shadow-md">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="font-heading text-lg font-bold">{user.name}</h2>
              <span className="text-xs text-text-primary/60 dark:text-gray-400">{user.email}</span>
            </div>
            
            {/* Reward Points */}
            <div className="p-3.5 bg-coffee-light/60 dark:bg-coffee-medium/5 border border-coffee-medium/20 rounded-2xl flex items-center justify-between">
              <div className="flex items-center space-x-2 text-coffee-dark dark:text-coffee-medium">
                <Award className="h-5 w-5" />
                <span className="text-xs font-semibold uppercase">Rewards</span>
              </div>
              <span className="text-lg font-extrabold text-coffee-dark dark:text-coffee-medium">{user.rewardPoints} Pts</span>
            </div>
          </div>

          {/* Navigation links */}
          <div className="bg-white dark:bg-coffee-deep p-3 rounded-2xl border border-coffee-medium/10 shadow-premium flex flex-col space-y-1">
            {[
              { id: 'orders', label: 'My Orders', icon: Compass },
              { id: 'addresses', label: 'Saved Addresses', icon: MapPin },
              { id: 'wishlist', label: 'Wishlist', icon: Heart },
              { id: 'rewards', label: 'Rewards & Referrals', icon: Award },
              { id: 'settings', label: 'Account Settings', icon: Settings }
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => handleSetTab(tab.id)}
                  className={`w-full text-left flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                    activeTab === tab.id
                      ? 'bg-coffee-dark text-white'
                      : 'hover:bg-coffee-medium/10 text-text-primary/80 dark:text-gray-300'
                  }`}
                >
                  <span className="flex items-center space-x-3">
                    <Icon className="h-4.5 w-4.5" />
                    <span>{tab.label}</span>
                  </span>
                  <ChevronRight className="h-4 w-4 opacity-50" />
                </button>
              );
            })}

            <button
              onClick={() => { logout(); navigate('/'); }}
              className="w-full text-left flex items-center space-y-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 border-t border-coffee-medium/10 mt-2"
            >
              <LogOut className="h-4.5 w-4.5 mr-3" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Right Side: Tab Contents */}
        <div className="lg:col-span-3">
          <AnimatePresence mode="wait">
            {activeTab === 'orders' && (
              <motion.div
                key="orders"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="bg-white dark:bg-coffee-deep p-6 sm:p-8 rounded-3xl border border-coffee-medium/10 shadow-premium space-y-6"
              >
                <h3 className="font-heading text-xl font-bold flex items-center space-x-2 border-b border-coffee-medium/10 pb-4">
                  <Compass className="h-5 w-5 text-coffee-dark dark:text-coffee-medium" />
                  <span>My Orders</span>
                </h3>

                {loadingOrders ? (
                  <div className="py-12 text-center text-sm text-text-primary/50">Loading orders...</div>
                ) : orders.length === 0 ? (
                  <div className="py-16 text-center space-y-4 text-text-primary/60 dark:text-gray-400">
                    <Clock className="h-12 w-12 mx-auto text-coffee-medium/40 animate-float-slow" />
                    <p className="font-heading text-lg font-semibold">No order history found</p>
                    <button onClick={() => navigate('/menu')} className="px-6 py-2 bg-coffee-dark text-white rounded-full text-xs font-semibold">
                      Explore Coffee Menu
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map((order) => (
                      <div
                        key={order._id}
                        className="p-5 bg-coffee-light/40 dark:bg-coffee-medium/5 border border-coffee-medium/10 rounded-2xl space-y-3"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-coffee-medium/10 pb-3">
                          <div>
                            <span className="text-[10px] text-text-primary/50 dark:text-gray-400 block font-semibold">DATE PLACED</span>
                            <span className="text-xs font-bold">{new Date(order.createdAt).toLocaleDateString()}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-text-primary/50 dark:text-gray-400 block font-semibold">ORDER ID</span>
                            <span className="text-xs font-mono font-semibold">{order._id}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-text-primary/50 dark:text-gray-400 block font-semibold">STATUS</span>
                            <span className="inline-block bg-coffee-dark text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase">
                              {order.status}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] text-text-primary/50 dark:text-gray-400 block font-semibold">TOTAL PAID</span>
                            <span className="text-sm font-bold text-coffee-dark dark:text-coffee-medium">${order.total.toFixed(2)}</span>
                          </div>
                        </div>

                        {/* Items list preview */}
                        <div className="space-y-2">
                          {order.items.map((item: any, i: number) => (
                            <div key={i} className="flex justify-between text-xs font-semibold">
                              <span className="text-text-primary/75 dark:text-gray-300">
                                {item.product?.name || 'Artisanal Beverage'} x{item.quantity} ({item.size})
                              </span>
                              <span>${(item.price * item.quantity).toFixed(2)}</span>
                            </div>
                          ))}
                        </div>

                        <div className="flex justify-end pt-3">
                          <button
                            onClick={() => setActiveTrackingOrder(order)}
                            className="px-5 py-2 bg-coffee-dark hover:bg-coffee-accent text-white text-xs font-bold rounded-full transition-colors flex items-center space-x-1.5"
                          >
                            <Truck className="h-4 w-4" />
                            <span>Track & Details</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'addresses' && (
              <motion.div
                key="addresses"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="bg-white dark:bg-coffee-deep p-6 sm:p-8 rounded-3xl border border-coffee-medium/10 shadow-premium space-y-6"
              >
                <div className="flex items-center justify-between border-b border-coffee-medium/10 pb-4">
                  <h3 className="font-heading text-xl font-bold flex items-center space-x-2">
                    <MapPin className="h-5 w-5 text-coffee-dark dark:text-coffee-medium" />
                    <span>Saved Addresses</span>
                  </h3>
                  <button
                    onClick={() => handleOpenAddressModal()}
                    className="px-4 py-2 bg-coffee-dark text-white rounded-full text-xs font-semibold hover:bg-coffee-accent"
                  >
                    Add Address
                  </button>
                </div>

                {addresses.length === 0 ? (
                  <div className="py-12 text-center text-sm text-text-primary/50 dark:text-gray-400">
                    No addresses saved yet. Save addresses here for faster checkout.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {addresses.map((addr) => (
                      <div
                        key={addr._id}
                        className={`p-5 rounded-2xl border transition-all ${
                          addr.isDefault
                            ? 'border-coffee-dark bg-coffee-light/20 dark:bg-coffee-medium/5'
                            : 'border-coffee-medium/20 hover:border-coffee-dark'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <p className="text-sm font-semibold leading-relaxed">
                            {addr.street} <br />
                            {addr.city}, {addr.state} - {addr.zip}
                          </p>
                          {addr.isDefault && (
                            <span className="bg-coffee-dark text-white text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center space-x-1">
                              <Check className="h-3 w-3" />
                              <span>Default</span>
                            </span>
                          )}
                        </div>

                        <div className="flex justify-between items-center mt-6 pt-3 border-t border-coffee-medium/10 text-xs">
                          {!addr.isDefault ? (
                            <button
                              onClick={() => handleSetDefaultAddress(addr._id!)}
                              className="text-coffee-dark font-semibold hover:underline"
                            >
                              Set Default
                            </button>
                          ) : (
                            <span className="text-text-primary/40">Primary</span>
                          )}

                          <div className="flex space-x-3">
                            <button
                              onClick={() => handleOpenAddressModal(addr)}
                              className="text-text-primary/65 hover:underline"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteAddress(addr._id!)}
                              className="text-red-500 hover:underline"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'wishlist' && (
              <motion.div
                key="wishlist"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="bg-white dark:bg-coffee-deep p-6 sm:p-8 rounded-3xl border border-coffee-medium/10 shadow-premium space-y-6"
              >
                <h3 className="font-heading text-xl font-bold flex items-center space-x-2 border-b border-coffee-medium/10 pb-4">
                  <Heart className="h-5 w-5 text-coffee-dark dark:text-coffee-medium" />
                  <span>My Wishlist ({wishlistItems.length})</span>
                </h3>

                {wishlistItems.length === 0 ? (
                  <div className="py-16 text-center space-y-4 text-text-primary/50 dark:text-gray-400">
                    <Heart className="h-12 w-12 mx-auto text-coffee-medium/40 animate-float-slow" />
                    <p className="font-heading text-lg font-semibold">Your wishlist is empty</p>
                    <button onClick={() => navigate('/menu')} className="px-6 py-2 bg-coffee-dark text-white rounded-full text-xs font-semibold">
                      Shop Favorites
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {wishlistItems.map((prod) => (
                      <div
                        key={prod._id}
                        className="p-4 bg-coffee-light/30 dark:bg-coffee-medium/5 border border-coffee-medium/10 rounded-2xl flex items-center justify-between"
                      >
                        <div className="flex items-center space-x-3">
                          <img
                            src={prod.images?.[0] || 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&q=80&w=200'}
                            alt={prod.name}
                            className="h-16 w-16 rounded-xl object-cover"
                          />
                          <div>
                            <h4 className="font-bold text-sm line-clamp-1">{prod.name}</h4>
                            <span className="text-xs font-bold text-coffee-dark dark:text-coffee-medium">${prod.price?.toFixed(2)}</span>
                          </div>
                        </div>

                        <div className="flex flex-col gap-2">
                          <button
                            onClick={() => toggleWishlist(prod._id)}
                            className="text-xs text-red-500 hover:underline text-right"
                          >
                            Remove
                          </button>
                          <button
                            onClick={() => addToCart(prod, 1)}
                            className="px-3 py-1 bg-coffee-dark text-white rounded-full text-[10px] font-bold"
                          >
                            Add to Bag
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'rewards' && (
              <motion.div
                key="rewards"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="bg-white dark:bg-coffee-deep p-6 sm:p-8 rounded-3xl border border-coffee-medium/10 shadow-premium space-y-6"
              >
                <h3 className="font-heading text-xl font-bold flex items-center space-x-2 border-b border-coffee-medium/10 pb-4">
                  <Award className="h-5 w-5 text-coffee-dark dark:text-coffee-medium" />
                  <span>Rewards & Referrals</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {/* Rewards detail card */}
                  <div className="p-6 bg-gradient-to-br from-coffee-dark to-coffee-deep text-white rounded-3xl space-y-4">
                    <Award className="h-10 w-10 text-coffee-medium animate-float-slow" />
                    <div>
                      <span className="text-xs text-gray-400 block font-semibold uppercase tracking-wider">YOUR BALANCE</span>
                      <span className="text-3xl font-extrabold">{user.rewardPoints} Points</span>
                    </div>
                    <p className="text-xs text-gray-300 leading-relaxed font-light">
                      Earn 1 point for every $1 spent. Collect 100 points to redeem a free size upgrade, or 300 points for a free organic espresso drink of choice!
                    </p>
                  </div>

                  {/* Referral link card */}
                  <div className="p-6 bg-coffee-light/50 dark:bg-coffee-medium/5 border border-coffee-medium/10 rounded-3xl space-y-4 text-left">
                    <Compass className="h-10 w-10 text-coffee-medium" />
                    <div>
                      <span className="text-xs text-text-primary/50 dark:text-gray-400 block font-semibold uppercase tracking-wider">REFER A COFFEE LOVER</span>
                      <p className="text-xs text-text-primary/70 dark:text-gray-400 leading-relaxed mt-1">
                        Share your custom referral code. You will receive <b>50 Points</b> and your friend gets <b>20 Points</b> on signing up!
                      </p>
                    </div>
                    <div className="bg-white dark:bg-coffee-deep px-4 py-2.5 rounded-xl border border-coffee-medium/20 text-center font-mono font-bold tracking-widest text-coffee-dark dark:text-coffee-medium">
                      {user.referralCode}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'settings' && (
              <motion.div
                key="settings"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="bg-white dark:bg-coffee-deep p-6 sm:p-8 rounded-3xl border border-coffee-medium/10 shadow-premium space-y-6"
              >
                <h3 className="font-heading text-xl font-bold flex items-center space-x-2 border-b border-coffee-medium/10 pb-4">
                  <Settings className="h-5 w-5 text-coffee-dark dark:text-coffee-medium" />
                  <span>Profile Information</span>
                </h3>

                <form onSubmit={handleSaveSettings} className="space-y-4 max-w-md">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-text-primary/60 dark:text-gray-400">Full Name</label>
                    <input
                      type="text"
                      required
                      value={settingsName}
                      onChange={(e) => setSettingsName(e.target.value)}
                      className="w-full px-4 py-2 text-sm border border-coffee-medium/20 rounded-xl dark:bg-coffee-deep focus:outline-none focus:border-coffee-dark"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-text-primary/60 dark:text-gray-400">Phone Number</label>
                    <input
                      type="tel"
                      required
                      value={settingsPhone}
                      onChange={(e) => setSettingsPhone(e.target.value)}
                      className="w-full px-4 py-2 text-sm border border-coffee-medium/20 rounded-xl dark:bg-coffee-deep focus:outline-none focus:border-coffee-dark"
                    />
                  </div>

                  {settingsSuccess && (
                    <p className="text-green-500 text-xs flex items-center space-x-1">
                      <Check className="h-4 w-4" />
                      <span>Changes saved successfully!</span>
                    </p>
                  )}

                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-coffee-dark hover:bg-coffee-accent text-white text-xs font-bold rounded-full transition-colors shadow-sm"
                  >
                    Save Changes
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>

      {/* Address Editor Modal Popup */}
      <AnimatePresence>
        {showAddressModal && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={handleCloseAddressModal}
              className="fixed inset-0 bg-black z-50 cursor-pointer"
            />
            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed inset-0 flex items-center justify-center z-50 p-4 pointer-events-none"
            >
              <div className="bg-white dark:bg-coffee-deep p-6 rounded-3xl max-w-md w-full shadow-2xl border border-coffee-medium/10 pointer-events-auto space-y-4">
                <div className="flex items-center justify-between border-b border-coffee-medium/10 pb-3">
                  <h4 className="font-heading text-lg font-bold">
                    {editingAddressId ? 'Edit Address' : 'Add New Address'}
                  </h4>
                  <button onClick={handleCloseAddressModal} className="p-1 rounded-full hover:bg-coffee-light">
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <form onSubmit={handleSaveAddress} className="space-y-4 text-left">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-text-primary/60">Street</label>
                    <input
                      type="text"
                      required
                      value={street}
                      onChange={(e) => setStreet(e.target.value)}
                      placeholder="e.g. 123 Espresso Road"
                      className="w-full px-4 py-2 border border-coffee-medium/20 rounded-xl dark:bg-coffee-deep text-xs focus:outline-none focus:border-coffee-dark"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-text-primary/60">City</label>
                      <input
                        type="text"
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Seattle"
                        className="w-full px-3 py-2 border border-coffee-medium/20 rounded-xl dark:bg-coffee-deep text-xs focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-text-primary/60">State</label>
                      <input
                        type="text"
                        required
                        value={state}
                        onChange={(e) => setState(e.target.value)}
                        placeholder="WA"
                        className="w-full px-3 py-2 border border-coffee-medium/20 rounded-xl dark:bg-coffee-deep text-xs focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-text-primary/60">ZIP</label>
                      <input
                        type="text"
                        required
                        value={zip}
                        onChange={(e) => setZip(e.target.value)}
                        placeholder="98101"
                        className="w-full px-3 py-2 border border-coffee-medium/20 rounded-xl dark:bg-coffee-deep text-xs focus:outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-coffee-dark hover:bg-coffee-accent text-white font-bold rounded-full text-xs shadow"
                  >
                    Save Address
                  </button>
                </form>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Order Tracker Modal Popup */}
      <AnimatePresence>
        {activeTrackingOrder && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveTrackingOrder(null)}
              className="fixed inset-0 bg-black z-50 cursor-pointer"
            />
            {/* Drawer */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed inset-0 flex items-center justify-center z-50 p-4 pointer-events-none"
            >
              <div className="bg-white dark:bg-coffee-deep p-6 sm:p-8 rounded-3xl max-w-lg w-full shadow-2xl border border-coffee-medium/10 pointer-events-auto space-y-6 max-h-[85vh] overflow-y-auto">
                <div className="flex items-center justify-between border-b border-coffee-medium/10 pb-4">
                  <div>
                    <h4 className="font-heading text-lg font-bold">Track Order Status</h4>
                    <span className="text-[10px] font-mono font-semibold text-text-primary/50">ID: {activeTrackingOrder._id}</span>
                  </div>
                  <button onClick={() => setActiveTrackingOrder(null)} className="p-1.5 rounded-full hover:bg-coffee-light">
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* Timeline Animation */}
                <div className="space-y-6 relative text-left pl-6 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-gray-200 dark:before:bg-gray-700">
                  {timelineSteps.map((step, idx) => {
                    const currentIdx = getTimelineIndex(activeTrackingOrder.status);
                    const isCompleted = idx <= currentIdx;
                    const isCurrent = idx === currentIdx;

                    return (
                      <div key={idx} className="relative flex space-x-4">
                        {/* Bullet point indicator */}
                        <div className={`absolute -left-[21px] h-[16px] w-[16px] rounded-full border-2 transition-all flex items-center justify-center ${
                          isCompleted
                            ? 'bg-coffee-dark border-coffee-dark text-white'
                            : 'bg-white dark:bg-coffee-deep border-gray-300'
                        }`}>
                          {isCompleted && <Check className="h-2 w-2" />}
                        </div>

                        <div>
                          <h5 className={`text-sm font-bold ${
                            isCurrent 
                              ? 'text-coffee-dark dark:text-coffee-medium' 
                              : isCompleted 
                                ? 'text-text-primary' 
                                : 'text-text-primary/40 dark:text-gray-500'
                          }`}>
                            {step.label}
                            {isCurrent && <span className="ml-2 bg-coffee-medium/10 text-coffee-dark dark:text-coffee-medium text-[8px] font-bold px-2 py-0.5 rounded uppercase animate-pulse">Live</span>}
                          </h5>
                          <p className="text-xs text-text-primary/60 dark:text-gray-400 font-light mt-0.5">{step.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Order Summary details */}
                <div className="bg-coffee-light/50 dark:bg-coffee-medium/5 p-4 rounded-2xl border border-coffee-medium/10 text-xs text-left space-y-2">
                  <span className="font-bold block text-text-primary/50">DELIVERY TO:</span>
                  <p className="font-semibold text-text-primary/85 dark:text-gray-300">
                    {activeTrackingOrder.deliveryAddress.street}, {activeTrackingOrder.deliveryAddress.city}, {activeTrackingOrder.deliveryAddress.state} - {activeTrackingOrder.deliveryAddress.zip}
                  </p>
                  <hr className="border-coffee-medium/10 my-2" />
                  <div className="flex justify-between font-bold">
                    <span>Payment Mode: {activeTrackingOrder.paymentMethod.toUpperCase()}</span>
                    <span>Paid: {activeTrackingOrder.paymentStatus.toUpperCase()}</span>
                  </div>
                  <div className="flex justify-between font-bold text-sm text-coffee-dark dark:text-coffee-medium pt-1">
                    <span>Total Bill</span>
                    <span>${activeTrackingOrder.total.toFixed(2)}</span>
                  </div>
                </div>

                <div className="text-center">
                  <span className="text-[10px] text-text-primary/50 dark:text-gray-400 font-semibold block">Automatic Polling Active. Timeline updates as order shifts stages.</span>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

    </div>
  );
};
