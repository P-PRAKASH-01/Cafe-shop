import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend 
} from 'recharts';
import { 
  LayoutDashboard, ShoppingCart, Coffee, Users, Calendar, Plus, Edit2, Trash2, Check, X, RefreshCw, DollarSign, Tag 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const Admin: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  // Enforce Admin access
  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/');
    }
  }, [user, navigate]);

  const [activeTab, setActiveTab] = useState<'overview' | 'orders' | 'products' | 'reservations' | 'coupons'>('overview');
  
  // Data states
  const [analytics, setAnalytics] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [reservations, setReservations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Form Editor States (Product CRUD)
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [prodName, setProdName] = useState('');
  const [prodPrice, setProdPrice] = useState(0);
  const [prodDesc, setProdDesc] = useState('');
  const [prodCat, setProdCat] = useState('');
  const [prodImage, setProdImage] = useState('');
  const [prodVeg, setProdVeg] = useState(true);

  // Coupon Generator States
  const [couponCode, setCouponCode] = useState('');
  const [couponVal, setCouponVal] = useState(10);
  const [couponType, setCouponType] = useState<'percentage' | 'fixed'>('percentage');
  const [couponMin, setCouponMin] = useState(15);
  const [couponExpiry, setCouponExpiry] = useState('');
  const [couponSuccess, setCouponSuccess] = useState(false);

  // Fetch all admin data
  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [analRes, ordRes, prodRes, catRes, resRes] = await Promise.all([
        api.get('/admin/analytics'),
        api.get('/admin/orders'),
        api.get('/products?limit=100'),
        api.get('/categories'),
        api.get('/admin/reservations')
      ]);

      setAnalytics(analRes.data);
      setOrders(ordRes.data || []);
      setProducts(prodRes.data.products || []);
      setCategories(catRes.data || []);
      setReservations(resRes.data || []);
    } catch (err) {
      console.error('Failed to load admin dashboard data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.role === 'admin') {
      fetchAdminData();
    }
  }, [user]);

  // Order Status update
  const handleUpdateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      await api.put(`/admin/orders/${orderId}/status`, { status: newStatus });
      fetchAdminData();
    } catch (err) {
      console.error(err);
    }
  };

  // Reservation Status update
  const handleUpdateReservationStatus = async (resId: string, newStatus: string) => {
    try {
      await api.put(`/admin/reservations/${resId}/status`, { status: newStatus });
      fetchAdminData();
    } catch (err) {
      console.error(err);
    }
  };

  // Product CRUD Operations
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodName || !prodPrice || !prodCat) return;

    const prodPayload = {
      name: prodName,
      price: Number(prodPrice),
      description: prodDesc,
      category: prodCat,
      images: [prodImage || 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&q=80&w=300'],
      isVeg: prodVeg,
      availability: true,
      customizationOptions: {
        sizes: [
          { name: 'Small', priceAdjustment: -0.5 },
          { name: 'Medium', priceAdjustment: 0 },
          { name: 'Large', priceAdjustment: 0.75 }
        ],
        sweeteners: [
          { name: 'None', priceAdjustment: 0 },
          { name: 'Regular', priceAdjustment: 0 },
          { name: 'Extra', priceAdjustment: 0 }
        ],
        milkTypes: [
          { name: 'Whole Milk', priceAdjustment: 0 },
          { name: 'Oat Milk', priceAdjustment: 0.5 },
          { name: 'Almond Milk', priceAdjustment: 0.5 }
        ],
        extras: [
          { name: 'None', priceAdjustment: 0 },
          { name: 'Extra Shot Espresso', priceAdjustment: 0.8 }
        ]
      }
    };

    try {
      if (editingProductId) {
        await api.put(`/products/${editingProductId}`, prodPayload);
      } else {
        await api.post('/products', prodPayload);
      }
      setShowProductModal(false);
      fetchAdminData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await api.delete(`/products/${id}`);
        fetchAdminData();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleOpenProductModal = (product?: any) => {
    if (product) {
      setEditingProductId(product._id);
      setProdName(product.name);
      setProdPrice(product.price);
      setProdDesc(product.description);
      setProdCat(product.category?._id || product.category || '');
      setProdImage(product.images?.[0] || '');
      setProdVeg(product.isVeg);
    } else {
      setEditingProductId(null);
      setProdName('');
      setProdPrice(3.5);
      setProdDesc('');
      setProdCat(categories[0]?._id || '');
      setProdImage('');
      setProdVeg(true);
    }
    setShowProductModal(true);
  };

  // Coupon Generation actions
  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponSuccess(false);
    if (!couponCode || !couponExpiry) return;

    try {
      await api.post('/coupons', {
        code: couponCode,
        discountType: couponType,
        discountValue: Number(couponVal),
        minOrderValue: Number(couponMin),
        expiryDate: couponExpiry
      });
      setCouponSuccess(true);
      setCouponCode('');
      setCouponExpiry('');
      setCouponVal(10);
    } catch (err) {
      console.error(err);
    }
  };

  const COLORS = ['#6F4E37', '#C4A484', '#D2691E', '#2E2A27', '#E29578', '#8D99AE'];

  if (loading) {
    return (
      <div className="py-20 text-center text-sm font-semibold">
        <RefreshCw className="h-8 w-8 text-coffee-dark animate-spin mx-auto mb-2" />
        <span>Loading Admin Panel...</span>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-left">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-coffee-medium/10 pb-6 mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-heading font-extrabold text-coffee-dark dark:text-coffee-medium">Brew Haven Workspace</h1>
          <p className="text-xs text-text-primary/60 dark:text-gray-400">Admin Control and Store Analytics Panel</p>
        </div>
        <button
          onClick={fetchAdminData}
          className="flex items-center space-x-1.5 px-4 py-2 border border-coffee-medium/20 rounded-xl text-xs font-semibold hover:bg-coffee-light/50 transition-colors"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* Main Grid: Left Tabs / Right Contents */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        
        {/* Left Side Tab Navigation */}
        <div className="lg:col-span-1 space-y-2">
          {[
            { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
            { id: 'orders', label: 'Manage Orders', icon: ShoppingCart },
            { id: 'products', label: 'Coffee Menu CRUD', icon: Coffee },
            { id: 'reservations', label: 'Table Bookings', icon: Calendar },
            { id: 'coupons', label: 'Create Coupons', icon: Tag }
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`w-full text-left flex items-center space-x-3 px-4 py-3 rounded-xl text-xs font-bold transition-colors ${
                  activeTab === tab.id
                    ? 'bg-coffee-dark text-white shadow'
                    : 'hover:bg-coffee-medium/10 text-text-primary/80 dark:text-gray-300'
                }`}
              >
                <Icon className="h-4.5 w-4.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Right Side Content Panel */}
        <div className="lg:col-span-4 space-y-6">
          <AnimatePresence mode="wait">
            
            {/* 1. Overview Analytics */}
            {activeTab === 'overview' && analytics && (
              <motion.div
                key="overview"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-8"
              >
                {/* Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { label: 'Total Revenue', value: `$${analytics.summary?.totalRevenue?.toFixed(2)}`, icon: DollarSign },
                    { label: 'Total Orders', value: analytics.summary?.totalOrders, icon: ShoppingCart },
                    { label: 'Table Bookings', value: analytics.summary?.totalReservations, icon: Calendar },
                    { label: 'Active Customers', value: analytics.summary?.totalCustomers, icon: Users }
                  ].map((card, i) => {
                    const Icon = card.icon;
                    return (
                      <div key={i} className="bg-white dark:bg-coffee-deep p-5 rounded-2xl border border-coffee-medium/10 shadow-sm flex items-center space-x-4">
                        <div className="p-3 bg-coffee-light dark:bg-coffee-medium/10 text-coffee-dark rounded-xl">
                          <Icon className="h-5 w-5" />
                        </div>
                        <div>
                          <span className="text-[10px] text-text-primary/50 dark:text-gray-400 block font-semibold uppercase">{card.label}</span>
                          <span className="text-lg font-extrabold text-coffee-dark dark:text-coffee-medium">{card.value}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Charts Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Revenue Bar Chart */}
                  <div className="md:col-span-2 bg-white dark:bg-coffee-deep p-6 rounded-3xl border border-coffee-medium/10 shadow-sm space-y-4">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-text-primary/60 dark:text-gray-400">Monthly Revenue Split</h3>
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={analytics.monthlyRevenue || []}>
                          <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                          <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                          <Tooltip cursor={{ fill: 'rgba(111, 78, 55, 0.05)' }} />
                          <Bar dataKey="revenue" fill="#6F4E37" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Category Pie Chart */}
                  <div className="md:col-span-1 bg-white dark:bg-coffee-deep p-6 rounded-3xl border border-coffee-medium/10 shadow-sm space-y-4">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-text-primary/60 dark:text-gray-400">Category Share</h3>
                    <div className="h-64 flex justify-center items-center">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={analytics.categoryStats || []}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={3}
                            dataKey="value"
                          >
                            {analytics.categoryStats?.map((_: any, index: number) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                          <Legend verticalAlign="bottom" height={36} iconType="circle" />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* 2. Manage Orders */}
            {activeTab === 'orders' && (
              <motion.div
                key="orders"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="bg-white dark:bg-coffee-deep p-6 rounded-3xl border border-coffee-medium/10 shadow-sm space-y-4 overflow-x-auto"
              >
                <h3 className="text-base font-bold uppercase tracking-wider border-b border-coffee-medium/10 pb-3">Active Customer Orders</h3>

                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-coffee-medium/20 text-text-primary/50 dark:text-gray-400">
                      <th className="py-3 px-2 font-bold">ORDER ID</th>
                      <th className="py-3 px-2 font-bold">CUSTOMER</th>
                      <th className="py-3 px-2 font-bold">BILLING TOTAL</th>
                      <th className="py-3 px-2 font-bold">PAY MODE</th>
                      <th className="py-3 px-2 font-bold">TIMELINE STATUS</th>
                      <th className="py-3 px-2 font-bold text-center">ACTION</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map(order => (
                      <tr key={order._id} className="border-b border-coffee-medium/10 hover:bg-coffee-light/20">
                        <td className="py-4 px-2 font-mono font-semibold truncate max-w-[120px]">{order._id}</td>
                        <td className="py-4 px-2">
                          <span className="font-semibold block">{order.user?.name || 'Guest'}</span>
                          <span className="text-[10px] text-text-primary/50">{order.user?.email || ''}</span>
                        </td>
                        <td className="py-4 px-2 font-bold text-coffee-dark dark:text-coffee-medium">${order.total.toFixed(2)}</td>
                        <td className="py-4 px-2 font-bold uppercase">{order.paymentMethod}</td>
                        <td className="py-4 px-2">
                          <span className="bg-coffee-dark text-white text-[9px] font-bold px-2 py-0.5 rounded-full uppercase">
                            {order.status}
                          </span>
                        </td>
                        <td className="py-4 px-2 text-center">
                          <select
                            value={order.status}
                            onChange={(e) => handleUpdateOrderStatus(order._id, e.target.value)}
                            className="px-2 py-1 bg-white border border-coffee-medium/20 rounded font-semibold focus:outline-none"
                          >
                            <option value="placed">Placed</option>
                            <option value="preparing">Preparing</option>
                            <option value="brewing">Brewing</option>
                            <option value="out-for-delivery">Out for Delivery</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </motion.div>
            )}

            {/* 3. Products CRUD Manager */}
            {activeTab === 'products' && (
              <motion.div
                key="products"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="bg-white dark:bg-coffee-deep p-6 rounded-3xl border border-coffee-medium/10 shadow-sm space-y-4"
              >
                <div className="flex justify-between items-center border-b border-coffee-medium/10 pb-3">
                  <h3 className="text-base font-bold uppercase tracking-wider">Store Menu Items</h3>
                  <button
                    onClick={() => handleOpenProductModal()}
                    className="px-4 py-2 bg-coffee-dark hover:bg-coffee-accent text-white font-bold rounded-xl text-xs flex items-center space-x-1"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add New Beverage/Snack</span>
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-coffee-medium/20 text-text-primary/50">
                        <th className="py-3 px-2 font-bold">NAME</th>
                        <th className="py-3 px-2 font-bold">CATEGORY</th>
                        <th className="py-3 px-2 font-bold">BASE PRICE</th>
                        <th className="py-3 px-2 font-bold">DIET</th>
                        <th className="py-3 px-2 font-bold text-center">ACTIONS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map(prod => (
                        <tr key={prod._id} className="border-b border-coffee-medium/10 hover:bg-coffee-light/20">
                          <td className="py-3 px-2 font-semibold flex items-center space-x-3">
                            <img src={prod.images?.[0]} alt="" className="h-10 w-10 object-cover rounded-lg" />
                            <span>{prod.name}</span>
                          </td>
                          <td className="py-3 px-2 font-bold uppercase">{prod.category?.name || 'Beverage'}</td>
                          <td className="py-3 px-2 font-bold text-coffee-dark">${prod.price.toFixed(2)}</td>
                          <td className="py-3 px-2 font-semibold">{prod.isVeg ? '🟢 Veg' : '🔴 Non-Veg'}</td>
                          <td className="py-3 px-2 text-center space-x-2">
                            <button
                              onClick={() => handleOpenProductModal(prod)}
                              className="p-1 text-coffee-dark hover:bg-coffee-medium/15 rounded"
                              title="Edit item"
                            >
                              <Edit2 className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(prod._id)}
                              className="p-1 text-red-500 hover:bg-red-50 rounded"
                              title="Delete item"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

            {/* 4. Manage Table Bookings */}
            {activeTab === 'reservations' && (
              <motion.div
                key="reservations"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="bg-white dark:bg-coffee-deep p-6 rounded-3xl border border-coffee-medium/10 shadow-sm space-y-4 overflow-x-auto"
              >
                <h3 className="text-base font-bold uppercase tracking-wider border-b border-coffee-medium/10 pb-3">Active Reservations</h3>

                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-coffee-medium/20 text-text-primary/50">
                      <th className="py-3 px-2 font-bold">CLIENT NAME</th>
                      <th className="py-3 px-2 font-bold">CONTACT PHONE</th>
                      <th className="py-3 px-2 font-bold">DATE / TIME</th>
                      <th className="py-3 px-2 font-bold">GUESTS</th>
                      <th className="py-3 px-2 font-bold">ASSIGNED TABLE</th>
                      <th className="py-3 px-2 font-bold">STATUS</th>
                      <th className="py-3 px-2 font-bold text-center">ACTION</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reservations.map(res => (
                      <tr key={res._id} className="border-b border-coffee-medium/10 hover:bg-coffee-light/20">
                        <td className="py-4 px-2 font-semibold">
                          <span>{res.name}</span>
                          <span className="text-[10px] text-text-primary/50 block font-normal">{res.email}</span>
                        </td>
                        <td className="py-4 px-2 font-semibold">{res.phone}</td>
                        <td className="py-4 px-2 font-bold">
                          <span>{new Date(res.date).toLocaleDateString()}</span>
                          <span className="text-[10px] text-text-primary/50 block font-normal">{res.time}</span>
                        </td>
                        <td className="py-4 px-2 font-semibold">{res.guests} Guests</td>
                        <td className="py-4 px-2 font-mono font-bold text-coffee-dark">Table #{res.tableNumber || '-'}</td>
                        <td className="py-4 px-2 font-bold uppercase">
                          <span className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded-full ${
                            res.status === 'confirmed' ? 'bg-green-500 text-white' : res.status === 'cancelled' ? 'bg-red-500 text-white' : 'bg-yellow-500 text-white'
                          }`}>
                            {res.status}
                          </span>
                        </td>
                        <td className="py-4 px-2 text-center space-x-2">
                          {res.status === 'pending' && (
                            <>
                              <button
                                onClick={() => handleUpdateReservationStatus(res._id, 'confirmed')}
                                className="p-1 bg-green-500 text-white rounded hover:bg-green-600"
                                title="Confirm booking"
                              >
                                <Check className="h-3.5 w-3.5" />
                              </button>
                              <button
                                onClick={() => handleUpdateReservationStatus(res._id, 'cancelled')}
                                className="p-1 bg-red-500 text-white rounded hover:bg-red-600"
                                title="Cancel booking"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </motion.div>
            )}

            {/* 5. Create Coupons */}
            {activeTab === 'coupons' && (
              <motion.div
                key="coupons"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="bg-white dark:bg-coffee-deep p-6 rounded-3xl border border-coffee-medium/10 shadow-sm space-y-6"
              >
                <h3 className="text-base font-bold uppercase tracking-wider border-b border-coffee-medium/10 pb-3">Generate Discount Promo Coupons</h3>

                <form onSubmit={handleCreateCoupon} className="space-y-4 max-w-md">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-text-primary/65">Coupon Code</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. SUMMER50"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      className="w-full px-4 py-2 text-sm border border-coffee-medium/20 rounded-xl dark:bg-coffee-deep focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-text-primary/65">Discount Type</label>
                      <select
                        value={couponType}
                        onChange={(e) => setCouponType(e.target.value as any)}
                        className="w-full px-4 py-2 text-sm border border-coffee-medium/20 rounded-xl dark:bg-coffee-deep focus:outline-none"
                      >
                        <option value="percentage">Percentage (%)</option>
                        <option value="fixed">Fixed Cash Amount ($)</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-text-primary/65">Value</label>
                      <input
                        type="number"
                        required
                        min="1"
                        value={couponVal}
                        onChange={(e) => setCouponVal(Number(e.target.value))}
                        className="w-full px-4 py-2 text-sm border border-coffee-medium/20 rounded-xl dark:bg-coffee-deep focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-text-primary/65">Min Order Value ($)</label>
                      <input
                        type="number"
                        min="0"
                        value={couponMin}
                        onChange={(e) => setCouponMin(Number(e.target.value))}
                        className="w-full px-4 py-2 text-sm border border-coffee-medium/20 rounded-xl dark:bg-coffee-deep focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-text-primary/65">Expiry Date</label>
                      <input
                        type="date"
                        required
                        value={couponExpiry}
                        min={new Date().toISOString().split('T')[0]}
                        onChange={(e) => setCouponExpiry(e.target.value)}
                        className="w-full px-4 py-2 text-sm border border-coffee-medium/20 rounded-xl dark:bg-coffee-deep focus:outline-none"
                      />
                    </div>
                  </div>

                  {couponSuccess && (
                    <p className="text-green-500 text-xs flex items-center space-x-1">
                      <Check className="h-4 w-4" />
                      <span>Coupon generated and activated!</span>
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full py-3 bg-coffee-dark hover:bg-coffee-accent text-white font-bold rounded-xl text-xs transition-colors shadow"
                  >
                    Generate & Publish
                  </button>
                </form>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

      </div>

      {/* Product CRUD Add/Edit Modal Popup */}
      <AnimatePresence>
        {showProductModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowProductModal(false)}
              className="fixed inset-0 bg-black z-50 cursor-pointer"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed inset-0 flex items-center justify-center z-50 p-4 pointer-events-none"
            >
              <div className="bg-white dark:bg-coffee-deep p-6 rounded-3xl max-w-md w-full shadow-2xl border border-coffee-medium/10 pointer-events-auto space-y-4 max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between border-b border-coffee-medium/10 pb-3">
                  <h4 className="font-heading text-lg font-bold">
                    {editingProductId ? 'Edit Menu Product' : 'Add Menu Product'}
                  </h4>
                  <button onClick={() => setShowProductModal(false)} className="p-1 rounded-full hover:bg-coffee-light">
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <form onSubmit={handleSaveProduct} className="space-y-4 text-left">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-text-primary/60">Product Name</label>
                    <input
                      type="text"
                      required
                      value={prodName}
                      onChange={(e) => setProdName(e.target.value)}
                      placeholder="e.g. Cinnamon Cold Foam Cold Brew"
                      className="w-full px-4 py-2 border border-coffee-medium/20 rounded-xl dark:bg-coffee-deep text-xs focus:outline-none focus:border-coffee-dark"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-text-primary/60">Price ($)</label>
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={prodPrice}
                        onChange={(e) => setProdPrice(Number(e.target.value))}
                        className="w-full px-3 py-2 border border-coffee-medium/20 rounded-xl dark:bg-coffee-deep text-xs focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-text-primary/60">Category</label>
                      <select
                        value={prodCat}
                        onChange={(e) => setProdCat(e.target.value)}
                        className="w-full px-3 py-2 border border-coffee-medium/20 rounded-xl dark:bg-coffee-deep text-xs focus:outline-none"
                      >
                        {categories.map(c => (
                          <option key={c._id} value={c._id}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-text-primary/60">Image URL</label>
                    <input
                      type="text"
                      value={prodImage}
                      onChange={(e) => setProdImage(e.target.value)}
                      placeholder="https://..."
                      className="w-full px-4 py-2 border border-coffee-medium/20 rounded-xl dark:bg-coffee-deep text-xs focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-text-primary/60">Description</label>
                    <textarea
                      rows={3}
                      value={prodDesc}
                      onChange={(e) => setProdDesc(e.target.value)}
                      placeholder="Write tasting notes..."
                      className="w-full px-4 py-2 border border-coffee-medium/20 rounded-xl dark:bg-coffee-deep text-xs focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="isVegCheckbox"
                      checked={prodVeg}
                      onChange={(e) => setProdVeg(e.target.checked)}
                      className="accent-coffee-dark"
                    />
                    <label htmlFor="isVegCheckbox" className="text-xs font-semibold text-text-primary/60">Vegetarian 🟢</label>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-coffee-dark hover:bg-coffee-accent text-white font-bold rounded-full text-xs shadow"
                  >
                    {editingProductId ? 'Update Product' : 'Create Product'}
                  </button>
                </form>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

    </div>
  );
};
