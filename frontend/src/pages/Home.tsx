import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Coffee, Award, Users, ShieldCheck, ArrowRight, Star, Flame, Sparkles, Quote
} from 'lucide-react';
import api from '../services/api';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { addToCart } = useCart();
  const [featured, setFeatured] = useState<any[]>([]);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const res = await api.get('/products?limit=4&sort=rating');
        setFeatured(res.data.products || []);
      } catch (err) {
        console.error('Failed to load featured products', err);
      }
    };
    fetchFeatured();
  }, []);

  const stats = [
    { value: '100+', label: 'Coffee Varieties', icon: Coffee },
    { value: '20K+', label: 'Happy Customers', icon: Users },
    { value: '15+', label: 'Master Baristas', icon: Award },
    { value: '10+', label: 'Years Experience', icon: ShieldCheck }
  ];

  const testimonials = [
    {
      name: 'Sarah Jenkins',
      role: 'Working Professional',
      comment: 'Brew Haven is my absolute go-to every morning. The Caffe Latte is incredibly smooth, and the vibe is perfect for remote work!',
      rating: 5,
      avatar: 'SJ'
    },
    {
      name: 'David Carter',
      role: 'Coffee Connoisseur',
      comment: 'Their cold brew is hands down the best in the city. The 20-hour steep makes it sweet and bold without any trace of bitterness.',
      rating: 5,
      avatar: 'DC'
    },
    {
      name: 'Maria Rodriguez',
      role: 'Student',
      comment: 'I love booking a study table here. The reservations are always seamless, the staff is welcoming, and the pastries are to die for!',
      rating: 4.8,
      avatar: 'MR'
    }
  ];

  return (
    <div className="overflow-hidden">
      {/* 1. Hero Section */}
      <section className="relative min-h-[90vh] bg-cover bg-center flex items-center justify-center py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-coffee-deep/95 via-coffee-deep/90 to-coffee-dark/80 text-white">
        {/* Background Image Overlay */}
        <div 
          className="absolute inset-0 bg-cover bg-center mix-blend-overlay opacity-30 z-0"
          style={{ backgroundImage: `url('https://images.unsplash.com/photo-1498804103079-a6351b050096?auto=format&fit=crop&q=80&w=1200')` }}
        />

        {/* Floating Coffee Beans Simulation */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-10">
          <div className="absolute top-10 left-10 text-4xl animate-float-slow opacity-25">☕</div>
          <div className="absolute bottom-20 left-1/4 text-3xl animate-float-medium opacity-20">🍃</div>
          <div className="absolute top-1/4 right-20 text-5xl animate-float-fast opacity-30">☕</div>
          <div className="absolute bottom-10 right-1/3 text-4xl animate-float-slow opacity-20">🫘</div>
        </div>

        {/* Hero Content */}
        <div className="relative max-w-4xl mx-auto text-center space-y-8 z-20">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center space-x-2 bg-coffee-medium/20 border border-coffee-medium/30 rounded-full px-4 py-1.5 text-coffee-medium text-sm font-semibold"
          >
            <Sparkles className="h-4 w-4" />
            <span>Premium Handcrafted Coffee Experience</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-4xl sm:text-6xl font-heading font-extrabold tracking-tight leading-none"
          >
            Freshly Brewed <br />
            <span className="text-coffee-medium">Happiness</span> Every Day
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="max-w-2xl mx-auto text-base sm:text-xl text-gray-300 font-light"
          >
            Experience handcrafted coffee, freshly roasted single-origin beans, and gourmet pastries prepared daily by our champion baristas.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
          >
            <button
              id="btn-hero-menu"
              onClick={() => navigate('/menu')}
              className="w-full sm:w-auto px-8 py-4 bg-coffee-medium text-coffee-deep font-semibold rounded-full hover:bg-white hover:text-coffee-deep transition-all duration-300 shadow-lg transform hover:-translate-y-1"
            >
              Explore Menu
            </button>
            <button
              id="btn-hero-reserve"
              onClick={() => navigate('/reservations')}
              className="w-full sm:w-auto px-8 py-4 bg-transparent border-2 border-white text-white font-semibold rounded-full hover:bg-white hover:text-coffee-deep transition-all duration-300 transform hover:-translate-y-1"
            >
              Reserve Table
            </button>
          </motion.div>
        </div>
      </section>

      {/* 2. Statistics Section */}
      <section className="bg-white dark:bg-coffee-deep border-b border-coffee-medium/10 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, i) => {
              const Icon = stat.icon;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  className="flex flex-col items-center text-center p-4"
                >
                  <div className="p-3 bg-coffee-light dark:bg-coffee-medium/10 rounded-2xl mb-4">
                    <Icon className="h-6 w-6 text-coffee-dark dark:text-coffee-medium" />
                  </div>
                  <span className="text-3xl sm:text-4xl font-heading font-bold text-coffee-dark dark:text-coffee-medium">{stat.value}</span>
                  <span className="text-xs sm:text-sm text-text-primary/60 dark:text-gray-400 font-medium mt-1">{stat.label}</span>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Featured Products */}
      <section className="py-24 bg-coffee-light/40 dark:bg-coffee-deep/50 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-end justify-between mb-12">
            <div>
              <span className="text-coffee-accent font-semibold tracking-wider uppercase text-xs">Our Favorites</span>
              <h2 className="text-3xl sm:text-4xl font-heading font-bold mt-2">Trending Drinks & Delicacies</h2>
            </div>
            <button
              onClick={() => navigate('/menu')}
              className="inline-flex items-center space-x-2 text-coffee-dark dark:text-coffee-medium hover:text-coffee-accent transition-colors font-bold mt-4 md:mt-0"
            >
              <span>View Full Menu</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {featured.length === 0 ? (
              // Skeleton Loading
              Array(4).fill(0).map((_, i) => (
                <div key={i} className="bg-white dark:bg-coffee-deep rounded-3xl h-96 animate-pulse" />
              ))
            ) : (
              featured.map((product) => (
                <motion.div
                  key={product._id}
                  whileHover={{ y: -8 }}
                  className="bg-white dark:bg-coffee-deep rounded-3xl overflow-hidden shadow-premium hover:shadow-premium-hover border border-coffee-medium/10 transition-all flex flex-col h-full"
                >
                  {/* Image Container */}
                  <div className="relative pt-[75%] overflow-hidden bg-coffee-light/10">
                    <img
                      src={product.images[0] || 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&q=80&w=300'}
                      alt={product.name}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 hover:scale-115"
                    />
                    <button
                      onClick={() => toggleWishlist(product._id)}
                      className="absolute top-4 right-4 p-2 bg-white/80 dark:bg-coffee-deep/80 hover:bg-white dark:hover:bg-coffee-deep rounded-full shadow-md text-red-500 transition-colors"
                    >
                      <Star className={`h-4.5 w-4.5 ${isInWishlist(product._id) ? 'fill-red-500' : ''}`} />
                    </button>
                    {product.calories > 0 && (
                      <span className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-xs text-white text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center space-x-1">
                        <Flame className="h-3 w-3 text-orange-400" />
                        <span>{product.calories} kcal</span>
                      </span>
                    )}
                  </div>

                  {/* Info Content */}
                  <div className="p-6 flex-grow flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] bg-coffee-light dark:bg-coffee-medium/10 text-coffee-dark dark:text-coffee-medium font-bold px-2 py-0.5 rounded uppercase">
                          {product.category?.name || 'Beverage'}
                        </span>
                        <div className="flex items-center text-amber-500 text-sm">
                          <Star className="h-3.5 w-3.5 fill-amber-500 mr-1" />
                          <span className="font-bold">{product.rating}</span>
                        </div>
                      </div>
                      <h3 className="font-heading text-lg font-bold line-clamp-1">{product.name}</h3>
                      <p className="text-xs text-text-primary/60 dark:text-gray-400 line-clamp-2 mt-1.5">{product.description}</p>
                    </div>

                    <div className="flex items-center justify-between mt-6 pt-4 border-t border-coffee-medium/10">
                      <span className="text-lg font-bold text-coffee-dark dark:text-coffee-medium">${product.price.toFixed(2)}</span>
                      <button
                        onClick={() => addToCart(product, 1)}
                        className="px-4 py-2 bg-coffee-dark hover:bg-coffee-accent text-white text-xs font-semibold rounded-full transition-colors"
                      >
                        Add to Cart
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* 4. Seasonal Promotion Banner */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-coffee-dark text-white relative overflow-hidden">
        {/* Decorative curves */}
        <div className="absolute right-0 top-0 translate-x-1/3 -translate-y-1/3 w-96 h-96 bg-coffee-medium/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute left-0 bottom-0 -translate-x-1/3 translate-y-1/3 w-96 h-96 bg-coffee-accent/15 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-12 relative z-10">
          <div className="w-full md:w-1/2 overflow-hidden rounded-3xl shadow-2xl">
            <img
              src="https://images.unsplash.com/photo-1578314675249-a6910f80cc4e?auto=format&fit=crop&q=80&w=800"
              alt="Holiday Mocha Special"
              className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-700"
            />
          </div>
          <div className="w-full md:w-1/2 space-y-6 text-left">
            <span className="inline-block bg-coffee-medium/20 text-coffee-medium border border-coffee-medium/30 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
              Limited Time Special
            </span>
            <h2 className="text-3xl sm:text-5xl font-heading font-extrabold leading-tight">
              Savor the Warmth of Our <span className="text-coffee-medium">Signature Holiday Mocha</span>
            </h2>
            <p className="text-gray-300 text-base leading-relaxed font-light">
              Experience the perfect seasonal blend of single-origin espresso, steamed organic almond milk, rich Swiss dark chocolate, infused with hints of peppermint oil and whipped cinnamon cream.
            </p>
            <div className="flex items-center space-x-6 text-sm text-gray-400">
              <div>
                <span className="block text-2xl font-bold text-coffee-medium">350</span>
                <span>Calories</span>
              </div>
              <div className="border-l border-white/10 h-8" />
              <div>
                <span className="block text-2xl font-bold text-coffee-medium">4 mins</span>
                <span>Prep Time</span>
              </div>
              <div className="border-l border-white/10 h-8" />
              <div>
                <span className="block text-2xl font-bold text-coffee-medium">Organic</span>
                <span>Ingredients</span>
              </div>
            </div>
            <button
              id="btn-promo-order"
              onClick={() => navigate('/menu')}
              className="px-8 py-3.5 bg-coffee-medium text-coffee-deep font-bold rounded-full hover:bg-white hover:text-coffee-deep transition-colors shadow-lg"
            >
              Order Specialty Mocha
            </button>
          </div>
        </div>
      </section>

      {/* 5. About / Banner */}
      <section className="py-24 bg-white dark:bg-coffee-deep px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-6 text-left">
            <span className="text-coffee-accent font-semibold tracking-wider uppercase text-xs">Our Heritage</span>
            <h2 className="text-3xl sm:text-4xl font-heading font-bold">Crafting Premium Coffee Journeys Since 2016</h2>
            <p className="text-sm sm:text-base text-text-primary/70 dark:text-gray-400 leading-relaxed font-light">
              At Brew Haven, our beans are sourced ethically and directly from sustainable farms in Ethiopia, Colombia, and Sumatra. We roast them locally in small micro-batches weekly to lock in pure floral, nutty, and chocolatey aromatic complexity.
            </p>
            <p className="text-sm sm:text-base text-text-primary/70 dark:text-gray-400 leading-relaxed font-light">
              Every barista on our team undergoes over 100 hours of professional espresso extraction, milk frothing, and sensory chemistry training. This ensures every cup is poured with flawless precision.
            </p>
            <div className="flex gap-4 pt-2">
              <button
                onClick={() => navigate('/contact')}
                className="px-6 py-3 bg-coffee-dark hover:bg-coffee-accent text-white font-semibold rounded-full transition-colors"
              >
                Learn More About Us
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <img
              src="https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&q=80&w=400"
              alt="Espresso Bar"
              className="rounded-3xl shadow-lg w-full object-cover h-64 hover:scale-102 transition-transform"
            />
            <img
              src="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&q=80&w=400"
              alt="Pouring Coffee"
              className="rounded-3xl shadow-lg w-full object-cover h-64 mt-8 hover:scale-102 transition-transform"
            />
          </div>
        </div>
      </section>

      {/* 6. Testimonials Reviews Slider */}
      <section className="py-24 bg-coffee-light/30 dark:bg-coffee-deep/40 px-4 sm:px-6 lg:px-8 border-t border-coffee-medium/10">
        <div className="max-w-7xl mx-auto text-center space-y-12">
          <div className="max-w-2xl mx-auto space-y-3">
            <span className="text-coffee-accent font-semibold tracking-wider uppercase text-xs">Customer Love</span>
            <h2 className="text-3xl sm:text-4xl font-heading font-bold">What Our Coffee Club Says</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((test, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.15 }}
                className="bg-white dark:bg-coffee-deep p-8 rounded-3xl shadow-premium border border-coffee-medium/5 flex flex-col justify-between text-left space-y-6"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Quote className="h-8 w-8 text-coffee-medium/20" />
                    <div className="flex items-center text-amber-500">
                      {Array(5).fill(0).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-text-primary/70 dark:text-gray-300 leading-relaxed italic">
                    "{test.comment}"
                  </p>
                </div>

                <div className="flex items-center space-x-3 pt-4 border-t border-coffee-medium/10">
                  <div className="h-10 w-10 bg-coffee-medium/20 text-coffee-dark dark:text-coffee-medium rounded-full flex items-center justify-center font-bold text-sm">
                    {test.avatar}
                  </div>
                  <div>
                    <h4 className="font-bold text-sm">{test.name}</h4>
                    <span className="text-xs text-text-primary/50 dark:text-gray-400">{test.role}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
