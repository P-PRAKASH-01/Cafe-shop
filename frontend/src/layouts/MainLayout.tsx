import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';
import { useWishlist } from '../context/WishlistContext';
import { 
  ShoppingBag, Heart, Sun, Moon, User as UserIcon, Menu as MenuIcon, X, 
  Trash2, Plus, Minus, Coffee, LogOut, LayoutDashboard, Compass, Mail, Phone, Clock
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

export const MainLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const { items, totals, updateQuantity, removeFromCart, coupon, applyCouponCode, removeCoupon, couponError } = useCart();
  const { theme, toggleTheme } = useTheme();
  const { products: wishlistItems } = useWishlist();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [emailSub, setEmailSub] = useState('');
  const [subbed, setSubbed] = useState(false);

  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const handleCouponApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (couponCode.trim()) {
      applyCouponCode(couponCode.trim());
    }
  };

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'Menu', path: '/menu' },
    { label: 'Reservations', path: '/reservations' },
    { label: 'Blog', path: '/blog' },
    { label: 'Contact', path: '/contact' }
  ];

  return (
    <div className="min-h-screen flex flex-col transition-colors duration-300 dark:bg-coffee-deep dark:text-gray-100">
      {/* Navbar */}
      <header className="sticky top-0 z-40 glass-effect border-b border-coffee-medium/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-2 text-coffee-dark dark:text-coffee-medium">
              <Coffee className="h-8 w-8 animate-float-slow" />
              <span className="font-heading text-2xl font-bold tracking-wider">Brew Haven</span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex space-x-8">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.path;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`font-medium transition-colors relative py-2 ${
                      isActive 
                        ? 'text-coffee-dark dark:text-coffee-medium' 
                        : 'text-text-primary/70 hover:text-coffee-dark dark:text-gray-300 dark:hover:text-coffee-medium'
                    }`}
                  >
                    {link.label}
                    {isActive && (
                      <motion.div 
                        layoutId="activeNav" 
                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-coffee-dark dark:bg-coffee-medium" 
                      />
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Actions */}
            <div className="flex items-center space-x-4">
              {/* Theme Toggle */}
              <button 
                id="btn-theme-toggle"
                onClick={toggleTheme} 
                className="p-2 rounded-full hover:bg-coffee-medium/10 text-coffee-dark dark:text-coffee-medium transition-colors"
                title="Toggle Theme"
              >
                {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </button>

              {/* Wishlist */}
              <button 
                id="btn-wishlist"
                onClick={() => navigate('/profile?tab=wishlist')}
                className="p-2 rounded-full hover:bg-coffee-medium/10 text-coffee-dark dark:text-coffee-medium transition-colors relative"
                title="Wishlist"
              >
                <Heart className="h-5 w-5" />
                {wishlistItems.length > 0 && (
                  <span className="absolute top-0 right-0 h-4 w-4 bg-coffee-accent text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
                    {wishlistItems.length}
                  </span>
                )}
              </button>

              {/* Cart Toggle */}
              <button 
                id="btn-cart"
                onClick={() => setCartDrawerOpen(true)}
                className="p-2 rounded-full hover:bg-coffee-medium/10 text-coffee-dark dark:text-coffee-medium transition-colors relative"
                title="Shopping Cart"
              >
                <ShoppingBag className="h-5 w-5" />
                {cartCount > 0 && (
                  <span className="absolute top-0 right-0 h-4 w-4 bg-coffee-dark dark:bg-coffee-accent text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </button>

              {/* Profile / Dropdown */}
              <div className="relative">
                {user ? (
                  <div>
                    <button
                      id="btn-user-menu"
                      onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                      className="flex items-center space-x-1 p-1 rounded-full border border-coffee-medium/20 hover:border-coffee-dark transition-colors"
                    >
                      <div className="h-8 w-8 rounded-full bg-coffee-dark dark:bg-coffee-medium text-white flex items-center justify-center font-bold text-sm">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                    </button>

                    <AnimatePresence>
                      {userDropdownOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 10 }}
                          className="absolute right-0 mt-2 w-52 rounded-2xl bg-white dark:bg-coffee-deep shadow-premium border border-coffee-medium/10 py-2 z-50 text-text-primary dark:text-gray-100"
                        >
                          <div className="px-4 py-2 border-b border-coffee-medium/10">
                            <p className="font-semibold text-sm truncate">{user.name}</p>
                            <p className="text-xs text-text-primary/60 dark:text-gray-400 truncate">{user.email}</p>
                          </div>
                          
                          {user.role === 'admin' && (
                            <Link
                              to="/admin"
                              onClick={() => setUserDropdownOpen(false)}
                              className="flex items-center px-4 py-2 text-sm hover:bg-coffee-light dark:hover:bg-coffee-medium/10 text-coffee-dark dark:text-coffee-medium font-semibold"
                            >
                              <LayoutDashboard className="h-4 w-4 mr-2" />
                              Admin Dashboard
                            </Link>
                          )}

                          <Link
                            to="/profile"
                            onClick={() => setUserDropdownOpen(false)}
                            className="flex items-center px-4 py-2 text-sm hover:bg-coffee-light dark:hover:bg-coffee-medium/10"
                          >
                            <UserIcon className="h-4 w-4 mr-2" />
                            My Profile
                          </Link>

                          <Link
                            to="/profile?tab=orders"
                            onClick={() => setUserDropdownOpen(false)}
                            className="flex items-center px-4 py-2 text-sm hover:bg-coffee-light dark:hover:bg-coffee-medium/10"
                          >
                            <Compass className="h-4 w-4 mr-2" />
                            Track Orders
                          </Link>

                          <button
                            id="btn-logout"
                            onClick={() => {
                              setUserDropdownOpen(false);
                              logout();
                              navigate('/');
                            }}
                            className="flex items-center w-full text-left px-4 py-2 text-sm hover:bg-red-50 dark:hover:bg-red-950/20 text-red-600 border-t border-coffee-medium/10 mt-1"
                          >
                            <LogOut className="h-4 w-4 mr-2" />
                            Logout
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ) : (
                  <Link
                    to="/auth"
                    className="hidden sm:inline-flex items-center justify-center px-5 py-2 border border-transparent rounded-full shadow-sm text-sm font-medium text-white bg-coffee-dark hover:bg-coffee-accent transition-colors"
                  >
                    Login
                  </Link>
                )}
              </div>

              {/* Mobile Menu Toggle */}
              <button
                id="btn-mobile-menu"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 rounded-full hover:bg-coffee-medium/10 text-coffee-dark dark:text-coffee-medium"
              >
                {mobileMenuOpen ? <X className="h-6 w-6" /> : <MenuIcon className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.nav
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden border-t border-coffee-medium/10 bg-coffee-light/95 dark:bg-coffee-deep/95 backdrop-blur-lg px-4 pt-2 pb-6 space-y-2"
            >
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2.5 rounded-xl font-medium text-text-primary hover:bg-coffee-medium/20 dark:text-gray-200"
                >
                  {link.label}
                </Link>
              ))}
              {!user && (
                <Link
                  to="/auth"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-center w-full px-4 py-3 border border-transparent rounded-xl text-sm font-medium text-white bg-coffee-dark hover:bg-coffee-accent transition-colors"
                >
                  Login / Register
                </Link>
              )}
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      {/* Main Content */}
      <main className="flex-grow">
        {children}
      </main>

      {/* Sliding Cart Drawer */}
      <AnimatePresence>
        {cartDrawerOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setCartDrawerOpen(false)}
              className="fixed inset-0 bg-black z-50 cursor-pointer"
            />
            {/* Drawer */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.3 }}
              className="fixed right-0 top-0 bottom-0 w-full sm:w-96 bg-white dark:bg-coffee-deep shadow-2xl z-50 flex flex-col text-text-primary dark:text-gray-100"
            >
              {/* Header */}
              <div className="p-6 border-b border-coffee-medium/10 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <ShoppingBag className="h-6 w-6 text-coffee-dark dark:text-coffee-medium" />
                  <span className="font-heading text-xl font-bold">Shopping Bag</span>
                  <span className="text-sm text-text-primary/60 dark:text-gray-400">({cartCount})</span>
                </div>
                <button
                  id="btn-close-cart"
                  onClick={() => setCartDrawerOpen(false)}
                  className="p-2 rounded-full hover:bg-coffee-medium/10 text-text-primary/60 hover:text-text-primary"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Items List */}
              <div className="flex-grow overflow-y-auto p-6 space-y-4">
                {items.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                    <Coffee className="h-16 w-16 text-coffee-medium/50 animate-float-slow" />
                    <p className="font-heading text-lg font-semibold text-text-primary/60 dark:text-gray-400">Your bag is empty</p>
                    <button
                      id="btn-cart-shop"
                      onClick={() => {
                        setCartDrawerOpen(false);
                        navigate('/menu');
                      }}
                      className="px-6 py-2 bg-coffee-dark text-white rounded-full hover:bg-coffee-accent transition-colors"
                    >
                      Shop Coffee
                    </button>
                  </div>
                ) : (
                  items.map((item) => {
                    // Compute price adjustments
                    let itemPrice = item.product.price;
                    if (item.size === 'Small') itemPrice -= 0.5;
                    if (item.size === 'Large') itemPrice += 0.75;
                    if (item.milkType === 'Oat Milk' || item.milkType === 'Almond Milk') itemPrice += 0.5;
                    if (item.extra === 'Extra Shot Espresso') itemPrice += 0.8;

                    return (
                      <motion.div
                        key={item._id}
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="flex items-center space-x-4 p-3 bg-coffee-light/50 dark:bg-coffee-medium/5 rounded-2xl border border-coffee-medium/10"
                      >
                        <img
                          src={item.product.images[0] || 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&q=80&w=300'}
                          alt={item.product.name}
                          className="h-16 w-16 rounded-xl object-cover"
                        />
                        <div className="flex-grow min-w-0">
                          <h4 className="font-bold text-sm truncate">{item.product.name}</h4>
                          <p className="text-xs text-text-primary/50 dark:text-gray-400 truncate">
                            {item.size} • {item.milkType} • {item.sweetener}
                          </p>
                          <div className="flex items-center justify-between mt-2">
                            <span className="font-bold text-sm text-coffee-dark dark:text-coffee-medium">
                              ${(itemPrice * item.quantity).toFixed(2)}
                            </span>
                            <div className="flex items-center space-x-2 bg-white dark:bg-coffee-deep rounded-full border border-coffee-medium/20 px-2 py-0.5">
                              <button
                                onClick={() => updateQuantity(item._id!, item.quantity - 1)}
                                className="p-1 text-text-primary/60 hover:text-coffee-dark"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="text-xs font-semibold px-1">{item.quantity}</span>
                              <button
                                onClick={() => updateQuantity(item._id!, item.quantity + 1)}
                                className="p-1 text-text-primary/60 hover:text-coffee-dark"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => removeFromCart(item._id!)}
                          className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-full"
                          title="Delete Item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </motion.div>
                    );
                  })
                )}
              </div>

              {/* Checkout Foot */}
              {items.length > 0 && (
                <div className="p-6 border-t border-coffee-medium/10 bg-coffee-light/20 dark:bg-coffee-medium/5 space-y-4">
                  {/* Coupon Form */}
                  <form onSubmit={handleCouponApply} className="flex space-x-2">
                    <input
                      type="text"
                      placeholder={coupon ? `Coupon: ${coupon.code}` : "Coupon Code (e.g. HAVEN10)"}
                      disabled={!!coupon}
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      className="flex-grow px-4 py-2 text-sm border border-coffee-medium/20 rounded-full dark:bg-coffee-deep focus:outline-none focus:border-coffee-dark focus:ring-1 focus:ring-coffee-dark"
                    />
                    {coupon ? (
                      <button
                        type="button"
                        onClick={removeCoupon}
                        className="px-4 py-2 bg-red-500 text-white rounded-full text-xs font-semibold hover:bg-red-600 transition-colors"
                      >
                        Remove
                      </button>
                    ) : (
                      <button
                        type="submit"
                        className="px-5 py-2 bg-coffee-dark text-white rounded-full text-xs font-semibold hover:bg-coffee-accent transition-colors"
                      >
                        Apply
                      </button>
                    )}
                  </form>
                  {couponError && <p className="text-red-500 text-xs px-2">{couponError}</p>}
                  {coupon && <p className="text-green-500 text-xs px-2">Coupon Applied successfully!</p>}

                  {/* Summary */}
                  <div className="space-y-1.5 text-sm">
                    <div className="flex justify-between">
                      <span className="text-text-primary/60 dark:text-gray-400">Subtotal</span>
                      <span className="font-semibold">${totals.subtotal.toFixed(2)}</span>
                    </div>
                    {totals.discount > 0 && (
                      <div className="flex justify-between text-green-600">
                        <span>Discount</span>
                        <span>-${totals.discount.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-text-primary/60 dark:text-gray-400">Tax (8%)</span>
                      <span className="font-semibold">${totals.tax.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-text-primary/60 dark:text-gray-400">Delivery Fee</span>
                      <span className="font-semibold">
                        {totals.deliveryFee === 0 ? 'Free' : `$${totals.deliveryFee.toFixed(2)}`}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-coffee-medium/10 pt-2 text-base font-bold">
                      <span>Total</span>
                      <span className="text-coffee-dark dark:text-coffee-medium">${totals.total.toFixed(2)}</span>
                    </div>
                  </div>

                  <button
                    id="btn-checkout"
                    onClick={() => {
                      setCartDrawerOpen(false);
                      navigate('/checkout');
                    }}
                    className="w-full py-3 bg-coffee-dark text-white text-center rounded-full font-semibold hover:bg-coffee-accent transition-colors shadow-premium flex items-center justify-center space-x-2"
                  >
                    <span>Proceed to Checkout</span>
                  </button>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="bg-coffee-deep text-gray-300 border-t border-coffee-medium/10 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
            {/* Logo/Description */}
            <div className="space-y-4">
              <Link to="/" className="flex items-center space-x-2 text-white">
                <Coffee className="h-7 w-7 text-coffee-medium" />
                <span className="font-heading text-2xl font-bold tracking-wider">Brew Haven</span>
              </Link>
              <p className="text-sm text-gray-400 leading-relaxed">
                Freshly brewed happiness every single day. Crafted passionately using locally roasted beans, organic ingredients, and modern precision.
              </p>
              <div className="flex items-center space-x-4 pt-2">
                <a href="#" className="p-2 rounded-full bg-white/5 hover:bg-coffee-medium/20 text-gray-400 hover:text-white transition-colors">
                  <Mail className="h-4 w-4" />
                </a>
                <a href="#" className="p-2 rounded-full bg-white/5 hover:bg-coffee-medium/20 text-gray-400 hover:text-white transition-colors">
                  <Phone className="h-4 w-4" />
                </a>
                <a href="#" className="p-2 rounded-full bg-white/5 hover:bg-coffee-medium/20 text-gray-400 hover:text-white transition-colors">
                  <Clock className="h-4 w-4" />
                </a>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="font-heading text-lg font-semibold text-white mb-4">Quick Links</h3>
              <ul className="space-y-2.5 text-sm">
                <li><Link to="/menu" className="hover:text-coffee-medium transition-colors">Coffee Menu</Link></li>
                <li><Link to="/reservations" className="hover:text-coffee-medium transition-colors">Table Booking</Link></li>
                <li><Link to="/blog" className="hover:text-coffee-medium transition-colors">Latest News & Recipes</Link></li>
                <li><Link to="/contact" className="hover:text-coffee-medium transition-colors">Our Location</Link></li>
              </ul>
            </div>

            {/* Store Info */}
            <div className="space-y-3">
              <h3 className="font-heading text-lg font-semibold text-white mb-4">Opening Hours</h3>
              <div className="text-sm space-y-1.5 text-gray-400">
                <p className="flex justify-between"><span>Mon - Fri:</span> <span className="text-white">07:00 AM - 10:00 PM</span></p>
                <p className="flex justify-between"><span>Saturday:</span> <span className="text-white">08:00 AM - 11:00 PM</span></p>
                <p className="flex justify-between"><span>Sunday:</span> <span className="text-white">08:00 AM - 09:00 PM</span></p>
              </div>
            </div>

            {/* Newsletter */}
            <div>
              <h3 className="font-heading text-lg font-semibold text-white mb-4">Join Our Club</h3>
              <p className="text-sm text-gray-400 mb-4">Subscribe to receive recipe tips, brewing tutorials, and 10% off your next checkout.</p>
              {subbed ? (
                <p className="text-green-400 text-sm font-semibold">Thank you for joining our coffee community! Check your email.</p>
              ) : (
                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (emailSub.trim()) setSubbed(true);
                  }}
                  className="flex"
                >
                  <input
                    type="email"
                    placeholder="Enter email address"
                    required
                    value={emailSub}
                    onChange={(e) => setEmailSub(e.target.value)}
                    className="flex-grow px-4 py-2.5 rounded-l-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-coffee-medium focus:ring-1 focus:ring-coffee-medium"
                  />
                  <button
                    type="submit"
                    className="px-4 bg-coffee-dark text-white rounded-r-xl font-medium hover:bg-coffee-accent transition-colors"
                  >
                    Join
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Subfoot */}
          <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between text-xs text-gray-500 space-y-4 md:space-y-0">
            <p>&copy; {new Date().getFullYear()} Brew Haven Cafe. All rights reserved.</p>
            <div className="flex space-x-6">
              <a href="#" className="hover:text-coffee-medium transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-coffee-medium transition-colors">Terms of Service</a>
              <a href="#" className="hover:text-coffee-medium transition-colors">Sitemap</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
