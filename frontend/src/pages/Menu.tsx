import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, SlidersHorizontal, Grid, List, Mic, Star, Heart, Flame, RefreshCw, ChevronLeft, ChevronRight, MicOff
} from 'lucide-react';
import api from '../services/api';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

export const Menu: React.FC = () => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  // Search & Filter state
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [vegFilter, setVegFilter] = useState<'all' | 'veg' | 'nonveg'>('all');
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(20);
  const [sortBy, setSortBy] = useState('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  
  // Voice Search states
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);

  // Pagination state
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);

  // Check speech recognition support
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      setSpeechSupported(true);
    }
  }, []);

  // Fetch Categories
  useEffect(() => {
    const fetchCats = async () => {
      try {
        const res = await api.get('/categories');
        setCategories(res.data || []);
      } catch (err) {
        console.error('Error fetching categories', err);
      }
    };
    fetchCats();
  }, []);

  // Fetch Products based on search, filter, and page
  const fetchProducts = async () => {
    setLoading(true);
    try {
      let query = `/products?page=${page}&limit=8`;
      if (search) query += `&search=${encodeURIComponent(search)}`;
      if (selectedCategory) query += `&category=${selectedCategory}`;
      if (vegFilter === 'veg') query += `&veg=true`;
      if (vegFilter === 'nonveg') query += `&veg=false`;
      if (minPrice > 0) query += `&minPrice=${minPrice}`;
      if (maxPrice < 20) query += `&maxPrice=${maxPrice}`;
      if (sortBy) query += `&sort=${sortBy}`;

      const res = await api.get(query);
      setProducts(res.data.products || []);
      setTotalPages(res.data.totalPages || 1);
      setTotalProducts(res.data.totalProducts || 0);
    } catch (err) {
      console.error('Error loading products', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [page, selectedCategory, vegFilter, sortBy, minPrice, maxPrice]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchProducts();
  };

  const handleResetFilters = () => {
    setSearch('');
    setSelectedCategory('');
    setVegFilter('all');
    setMinPrice(0);
    setMaxPrice(20);
    setSortBy('newest');
    setPage(1);
  };

  // Voice recognition search implementation
  const handleVoiceSearch = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error', event.error);
      setIsListening(false);
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setSearch(transcript);
      setPage(1);
      // Execute query directly
      setLoading(true);
      api.get(`/products?page=1&limit=8&search=${encodeURIComponent(transcript)}`)
        .then((res) => {
          setProducts(res.data.products || []);
          setTotalPages(res.data.totalPages || 1);
          setTotalProducts(res.data.totalProducts || 0);
        })
        .catch(err => console.error(err))
        .finally(() => setLoading(false));
    };

    recognition.start();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-10 space-y-3">
        <span className="text-coffee-accent font-semibold uppercase tracking-wider text-xs">Fresh & Handcrafted</span>
        <h1 className="text-4xl font-heading font-extrabold text-coffee-dark dark:text-coffee-medium">Brew Haven Menu</h1>
        <p className="text-sm text-text-primary/60 dark:text-gray-400 font-light">
          Browse through our curated collection of artisanal coffee blends, teas, organic snacks, sourdough sandwiches, pizzas, and pastries.
        </p>
      </div>

      {/* Grid structure */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Sidebar Filters */}
        <div className="lg:col-span-1 space-y-6 lg:border-r lg:border-coffee-medium/10 lg:pr-6 text-left">
          <div className="flex items-center justify-between pb-4 border-b border-coffee-medium/10">
            <h2 className="font-heading text-lg font-bold flex items-center space-x-2">
              <SlidersHorizontal className="h-5 w-5 text-coffee-dark dark:text-coffee-medium" />
              <span>Filters</span>
            </h2>
            <button
              onClick={handleResetFilters}
              className="text-xs text-text-primary/60 hover:text-coffee-dark dark:text-gray-400 dark:hover:text-coffee-medium flex items-center space-x-1"
            >
              <RefreshCw className="h-3 w-3" />
              <span>Reset</span>
            </button>
          </div>

          {/* Search bar */}
          <form onSubmit={handleSearchSubmit} className="relative">
            <input
              type="text"
              placeholder="Search coffee or treats..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-12 py-2.5 rounded-full border border-coffee-medium/20 bg-white dark:bg-coffee-deep text-sm focus:outline-none focus:border-coffee-dark focus:ring-1 focus:ring-coffee-dark"
            />
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-text-primary/40 dark:text-gray-400" />
            
            {speechSupported && (
              <button
                type="button"
                onClick={handleVoiceSearch}
                className={`absolute right-3 top-2.5 p-1 rounded-full ${
                  isListening 
                    ? 'bg-red-500 text-white animate-pulse' 
                    : 'text-text-primary/50 hover:bg-coffee-medium/10 dark:text-gray-400'
                }`}
                title="Voice Search"
              >
                {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </button>
            )}
          </form>

          {/* Category List */}
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-coffee-dark dark:text-coffee-medium uppercase tracking-wider">Categories</h3>
            <div className="space-y-1">
              <button
                onClick={() => { setSelectedCategory(''); setPage(1); }}
                className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-colors ${
                  selectedCategory === '' 
                    ? 'bg-coffee-dark text-white font-semibold' 
                    : 'hover:bg-coffee-medium/10 text-text-primary/80 dark:text-gray-300'
                }`}
              >
                All Products
              </button>
              {categories.map((cat) => (
                <button
                  key={cat._id}
                  onClick={() => { setSelectedCategory(cat._id); setPage(1); }}
                  className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-colors ${
                    selectedCategory === cat._id 
                      ? 'bg-coffee-dark text-white font-semibold' 
                      : 'hover:bg-coffee-medium/10 text-text-primary/80 dark:text-gray-300'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Veg / Non-Veg Toggle capsules */}
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-coffee-dark dark:text-coffee-medium uppercase tracking-wider">Dietary</h3>
            <div className="flex gap-2">
              {(['all', 'veg', 'nonveg'] as const).map((type) => (
                <button
                  key={type}
                  onClick={() => { setVegFilter(type); setPage(1); }}
                  className={`flex-grow py-1.5 px-3 rounded-full text-xs font-semibold border transition-all text-center uppercase tracking-wider ${
                    vegFilter === type
                      ? 'bg-coffee-dark text-white border-coffee-dark'
                      : 'bg-white dark:bg-coffee-deep border-coffee-medium/20 text-text-primary/70 dark:text-gray-300 hover:border-coffee-dark'
                  }`}
                >
                  {type === 'all' ? 'All' : type === 'veg' ? 'Veg 🟢' : 'Non-Veg 🔴'}
                </button>
              ))}
            </div>
          </div>

          {/* Price Range Slider */}
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-coffee-dark dark:text-coffee-medium uppercase tracking-wider">Price Range</h3>
            <div className="space-y-2">
              <input
                type="range"
                min="0"
                max="20"
                step="0.5"
                value={maxPrice}
                onChange={(e) => { setMaxPrice(Number(e.target.value)); setPage(1); }}
                className="w-full accent-coffee-dark"
              />
              <div className="flex justify-between text-xs font-semibold text-text-primary/60 dark:text-gray-400">
                <span>$0.00</span>
                <span>Max: ${maxPrice.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Products Display Area */}
        <div className="lg:col-span-3 space-y-6">
          {/* Top Panel controls */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-4 border-b border-coffee-medium/10">
            <p className="text-sm text-text-primary/60 dark:text-gray-400 font-medium">
              Showing <span className="font-bold text-text-primary dark:text-white">{totalProducts}</span> delicious options
            </p>
            <div className="flex items-center space-x-4">
              {/* Sort selector */}
              <select
                value={sortBy}
                onChange={(e) => { setSortBy(e.target.value); setPage(1); }}
                className="px-4 py-2 border border-coffee-medium/20 rounded-xl bg-white dark:bg-coffee-deep text-sm text-text-primary/80 dark:text-gray-300 focus:outline-none focus:border-coffee-dark"
              >
                <option value="newest">Sort by: Newest</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Popularity (Rating)</option>
              </select>

              {/* View Layout Switcher */}
              <div className="flex bg-coffee-light dark:bg-coffee-medium/5 border border-coffee-medium/20 rounded-xl p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-1.5 rounded-lg transition-colors ${
                    viewMode === 'grid' 
                      ? 'bg-coffee-dark text-white' 
                      : 'text-text-primary/60 hover:text-coffee-dark dark:text-gray-400'
                  }`}
                  title="Grid View"
                >
                  <Grid className="h-4.5 w-4.5" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-1.5 rounded-lg transition-colors ${
                    viewMode === 'list' 
                      ? 'bg-coffee-dark text-white' 
                      : 'text-text-primary/60 hover:text-coffee-dark dark:text-gray-400'
                  }`}
                  title="List View"
                >
                  <List className="h-4.5 w-4.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Catalog items */}
          {loading ? (
            // Spinner or Grid Skeleton Loaders
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {Array(6).fill(0).map((_, i) => (
                <div key={i} className="bg-white dark:bg-coffee-deep rounded-3xl h-96 animate-pulse" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="py-20 text-center space-y-4">
              <Star className="h-16 w-16 mx-auto text-coffee-medium/40 animate-float-slow" />
              <h3 className="font-heading text-xl font-bold">No coffee matching that criteria</h3>
              <p className="text-sm text-text-primary/60 dark:text-gray-400 max-w-md mx-auto">
                We couldn't find any products matching your search filters. Try adjusting your settings or reset filters.
              </p>
            </div>
          ) : viewMode === 'grid' ? (
            /* Grid View */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 text-left">
              <AnimatePresence>
                {products.map((product) => (
                  <motion.div
                    key={product._id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    whileHover={{ y: -8 }}
                    onClick={() => navigate(`/product/${product._id}`)}
                    className="bg-white dark:bg-coffee-deep rounded-3xl overflow-hidden shadow-premium hover:shadow-premium-hover border border-coffee-medium/10 transition-all flex flex-col h-full cursor-pointer relative"
                  >
                    <div className="relative pt-[70%] bg-coffee-light/15 overflow-hidden">
                      <img
                        src={product.images[0] || 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&q=80&w=300'}
                        alt={product.name}
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 hover:scale-115"
                      />
                      <button
                        onClick={(e) => {
                          e.stopPropagation(); // prevent card click navigation
                          toggleWishlist(product._id);
                        }}
                        className="absolute top-4 right-4 p-2 bg-white/80 dark:bg-coffee-deep/80 hover:bg-white rounded-full shadow-md text-red-500 transition-colors"
                      >
                        <Heart className={`h-4.5 w-4.5 ${isInWishlist(product._id) ? 'fill-red-500' : ''}`} />
                      </button>
                      
                      {/* Dietary dot indicator */}
                      <span className="absolute top-4 left-4 bg-white/80 dark:bg-coffee-deep/80 backdrop-blur-xs px-2.5 py-0.5 rounded-full text-[10px] font-bold shadow-md">
                        {product.isVeg ? '🟢 Veg' : '🔴 Non-Veg'}
                      </span>

                      {product.calories > 0 && (
                        <span className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center space-x-1">
                          <Flame className="h-3 w-3 text-orange-400" />
                          <span>{product.calories} kcal</span>
                        </span>
                      )}
                    </div>

                    <div className="p-5 flex-grow flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[9px] bg-coffee-light dark:bg-coffee-medium/10 text-coffee-dark dark:text-coffee-medium font-bold px-2 py-0.5 rounded uppercase">
                            {product.category?.name || 'Beverage'}
                          </span>
                          <div className="flex items-center text-amber-500 text-xs font-bold">
                            <Star className="h-3.5 w-3.5 fill-amber-500 mr-1" />
                            <span>{product.rating}</span>
                          </div>
                        </div>
                        <h3 className="font-heading text-base font-bold line-clamp-1">{product.name}</h3>
                        <p className="text-xs text-text-primary/60 dark:text-gray-400 line-clamp-2 mt-1">{product.description}</p>
                      </div>

                      <div className="flex items-center justify-between mt-5 pt-3 border-t border-coffee-medium/10">
                        <span className="text-base font-bold text-coffee-dark dark:text-coffee-medium">${product.price.toFixed(2)}</span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation(); // prevent navigation
                            addToCart(product, 1);
                          }}
                          className="px-3.5 py-1.5 bg-coffee-dark hover:bg-coffee-accent text-white text-xs font-semibold rounded-full transition-colors"
                        >
                          Add to Cart
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          ) : (
            /* List View */
            <div className="space-y-4 text-left">
              <AnimatePresence>
                {products.map((product) => (
                  <motion.div
                    key={product._id}
                    layout
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    onClick={() => navigate(`/product/${product._id}`)}
                    className="bg-white dark:bg-coffee-deep rounded-2xl overflow-hidden shadow-premium hover:shadow-premium-hover border border-coffee-medium/10 p-4 flex gap-6 cursor-pointer"
                  >
                    <div className="relative w-32 h-32 flex-shrink-0 bg-coffee-light/15 rounded-xl overflow-hidden">
                      <img
                        src={product.images[0] || 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&q=80&w=300'}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-2 left-2 bg-white/80 dark:bg-coffee-deep/80 text-[8px] font-bold px-1.5 py-0.5 rounded shadow">
                        {product.isVeg ? '🟢 Veg' : '🔴 Non-Veg'}
                      </span>
                    </div>

                    <div className="flex-grow flex flex-col justify-between min-w-0">
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[9px] bg-coffee-light dark:bg-coffee-medium/10 text-coffee-dark dark:text-coffee-medium font-bold px-2 py-0.5 rounded uppercase">
                            {product.category?.name || 'Beverage'}
                          </span>
                          <div className="flex items-center text-amber-500 text-xs font-bold">
                            <Star className="h-3.5 w-3.5 fill-amber-500 mr-1" />
                            <span>{product.rating}</span>
                          </div>
                        </div>
                        <h3 className="font-heading text-lg font-bold">{product.name}</h3>
                        <p className="text-xs text-text-primary/60 dark:text-gray-400 line-clamp-2 mt-1">{product.description}</p>
                      </div>

                      <div className="flex items-center justify-between mt-4">
                        <div className="flex items-center space-x-4">
                          <span className="text-lg font-bold text-coffee-dark dark:text-coffee-medium">${product.price.toFixed(2)}</span>
                          {product.calories > 0 && (
                            <span className="text-xs text-text-primary/50 dark:text-gray-400 flex items-center space-x-1">
                              <Flame className="h-3.5 w-3.5 text-orange-400" />
                              <span>{product.calories} kcal</span>
                            </span>
                          )}
                        </div>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleWishlist(product._id);
                            }}
                            className="p-2 bg-coffee-light dark:bg-coffee-medium/10 rounded-full hover:bg-coffee-medium/20 text-red-500 transition-colors"
                          >
                            <Heart className={`h-4 w-4 ${isInWishlist(product._id) ? 'fill-red-500' : ''}`} />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              addToCart(product, 1);
                            }}
                            className="px-4 py-2 bg-coffee-dark hover:bg-coffee-accent text-white text-xs font-semibold rounded-full transition-colors"
                          >
                            Add to Cart
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center space-x-4 pt-8">
              <button
                disabled={page === 1}
                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                className="p-2 border border-coffee-medium/20 rounded-full hover:bg-coffee-medium/10 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <span className="text-sm font-semibold">
                Page {page} of {totalPages}
              </span>
              <button
                disabled={page === totalPages}
                onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                className="p-2 border border-coffee-medium/20 rounded-full hover:bg-coffee-medium/10 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
