import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Star, Heart, Flame, Plus, Minus, Coffee, ArrowLeft, Send, Sparkles, Check
} from 'lucide-react';
import api from '../services/api';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';

export const ProductDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const [product, setProduct] = useState<any>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState('');
  
  // Customization choices
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState('Medium');
  const [selectedSweetener, setSelectedSweetener] = useState('Regular');
  const [selectedMilk, setSelectedMilk] = useState('Whole Milk');
  const [selectedExtra, setSelectedExtra] = useState('None');
  
  // Review form states
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState(false);

  useEffect(() => {
    const fetchProductDetails = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/products/${id}`);
        setProduct(res.data.product);
        setReviews(res.data.reviews || []);
        if (res.data.product.images?.length > 0) {
          setActiveImage(res.data.product.images[0]);
        }
      } catch (err) {
        console.error('Error fetching product details', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProductDetails();
  }, [id]);

  // Handle Review submission
  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setReviewError('You must be logged in to leave a review.');
      return;
    }
    if (!reviewComment.trim()) {
      setReviewError('Review comment is required.');
      return;
    }

    setSubmittingReview(true);
    setReviewError('');
    setReviewSuccess(false);

    try {
      await api.post(`/products/${id}/reviews`, {
        rating: reviewRating,
        comment: reviewComment
      });

      // Reload product details to show new rating & reviews
      const updatedDetails = await api.get(`/products/${id}`);
      setProduct(updatedDetails.data.product);
      setReviews(updatedDetails.data.reviews || []);

      setReviewComment('');
      setReviewSuccess(true);
    } catch (err: any) {
      setReviewError(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  // Compute unit price based on customization adjustments
  const calculateUnitPrice = () => {
    if (!product) return 0;
    let basePrice = product.price;

    // Size adjustments
    const sizeOpt = product.customizationOptions?.sizes?.find((s: any) => s.name === selectedSize);
    if (sizeOpt) basePrice += sizeOpt.priceAdjustment;

    // Sweetener adjustments
    const sweetOpt = product.customizationOptions?.sweeteners?.find((s: any) => s.name === selectedSweetener);
    if (sweetOpt) basePrice += sweetOpt.priceAdjustment;

    // Milk adjustments
    const milkOpt = product.customizationOptions?.milkTypes?.find((m: any) => m.name === selectedMilk);
    if (milkOpt) basePrice += milkOpt.priceAdjustment;

    // Extras adjustments
    const extraOpt = product.customizationOptions?.extras?.find((e: any) => e.name === selectedExtra);
    if (extraOpt) basePrice += extraOpt.priceAdjustment;

    return basePrice;
  };

  const handleAddToCart = async () => {
    if (!product) return;
    await addToCart(
      product,
      quantity,
      selectedSize,
      selectedSweetener,
      selectedMilk,
      selectedExtra
    );
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 flex items-center justify-center">
        <div className="text-center space-y-4">
          <Coffee className="h-12 w-12 text-coffee-dark dark:text-coffee-medium animate-float-slow mx-auto" />
          <p className="font-semibold text-text-primary/60 dark:text-gray-400">Loading beverage details...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold font-heading">Product Not Found</h2>
        <button onClick={() => navigate('/menu')} className="px-6 py-2 bg-coffee-dark text-white rounded-full">
          Back to Menu
        </button>
      </div>
    );
  }

  const unitPrice = calculateUnitPrice();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-left">
      {/* Back navigation link */}
      <button
        onClick={() => navigate('/menu')}
        className="inline-flex items-center space-x-2 text-text-primary/60 hover:text-coffee-dark dark:text-gray-400 dark:hover:text-coffee-medium mb-8 font-semibold transition-colors"
      >
        <ArrowLeft className="h-4.5 w-4.5" />
        <span>Back to Menu</span>
      </button>

      {/* Main product display */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Left Column: Image Showcase */}
        <div className="space-y-4">
          <div className="relative pt-[80%] rounded-3xl overflow-hidden shadow-premium border border-coffee-medium/10 bg-coffee-light/10">
            <img
              src={activeImage || 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&q=80&w=600'}
              alt={product.name}
              className="absolute inset-0 w-full h-full object-cover"
            />
            {product.isVeg ? (
              <span className="absolute top-4 left-4 bg-white/90 dark:bg-coffee-deep/90 px-3 py-1 rounded-full text-xs font-bold shadow-md">🟢 Veg</span>
            ) : (
              <span className="absolute top-4 left-4 bg-white/90 dark:bg-coffee-deep/90 px-3 py-1 rounded-full text-xs font-bold shadow-md">🔴 Non-Veg</span>
            )}
          </div>
          {/* Thumbnails list */}
          {product.images?.length > 1 && (
            <div className="flex gap-4">
              {product.images.map((img: string, i: number) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(img)}
                  className={`h-20 w-20 rounded-2xl overflow-hidden border-2 transition-all ${
                    activeImage === img ? 'border-coffee-dark shadow-md' : 'border-coffee-medium/20 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Customizations & Purchase */}
        <div className="space-y-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs bg-coffee-medium/20 text-coffee-dark dark:text-coffee-medium font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                {product.category?.name || 'Beverage'}
              </span>
              <button
                onClick={() => toggleWishlist(product._id)}
                className="p-2 bg-coffee-light dark:bg-coffee-medium/10 hover:bg-coffee-medium/20 text-red-500 rounded-full transition-colors"
                title="Save to favorites"
              >
                <Heart className={`h-5 w-5 ${isInWishlist(product._id) ? 'fill-red-500' : ''}`} />
              </button>
            </div>
            <h1 className="text-3xl sm:text-4xl font-heading font-extrabold text-coffee-dark dark:text-coffee-medium">{product.name}</h1>
            
            {/* Rating bar */}
            <div className="flex items-center space-x-4 pt-1">
              <div className="flex items-center text-amber-500 font-bold text-sm">
                <Star className="h-4 w-4 fill-amber-500 mr-1" />
                <span>{product.rating}</span>
                <span className="text-text-primary/50 dark:text-gray-400 font-normal ml-1">({reviews.length} reviews)</span>
              </div>
              <div className="border-l border-coffee-medium/20 h-4" />
              {product.calories > 0 && (
                <span className="text-xs text-text-primary/60 dark:text-gray-400 flex items-center space-x-1 font-semibold">
                  <Flame className="h-4 w-4 text-orange-500" />
                  <span>{product.calories} Calories</span>
                </span>
              )}
            </div>
          </div>

          <p className="text-sm sm:text-base text-text-primary/70 dark:text-gray-300 leading-relaxed font-light">
            {product.description}
          </p>

          <hr className="border-coffee-medium/10" />

          {/* Customization Options Panels */}
          <div className="space-y-4">
            {/* Size Selector */}
            {product.customizationOptions?.sizes?.length > 1 && (
              <div className="space-y-2">
                <label className="text-xs font-bold text-coffee-dark dark:text-coffee-medium uppercase tracking-wider">Select Size</label>
                <div className="flex gap-3">
                  {product.customizationOptions.sizes.map((sz: any) => (
                    <button
                      key={sz.name}
                      onClick={() => setSelectedSize(sz.name)}
                      className={`px-5 py-2.5 rounded-full text-xs font-semibold border transition-all ${
                        selectedSize === sz.name
                          ? 'bg-coffee-dark border-coffee-dark text-white shadow-md'
                          : 'bg-white dark:bg-coffee-deep border-coffee-medium/20 text-text-primary/70 dark:text-gray-300 hover:border-coffee-dark'
                      }`}
                    >
                      {sz.name} {sz.priceAdjustment !== 0 && `(${sz.priceAdjustment > 0 ? '+' : ''}$${sz.priceAdjustment.toFixed(2)})`}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Milk Selector (only if category is coffee/tea/warmers) */}
            {product.customizationOptions?.milkTypes?.length > 1 && (
              <div className="space-y-2">
                <label className="text-xs font-bold text-coffee-dark dark:text-coffee-medium uppercase tracking-wider">Milk Customization</label>
                <div className="flex flex-wrap gap-3">
                  {product.customizationOptions.milkTypes.map((mk: any) => (
                    <button
                      key={mk.name}
                      onClick={() => setSelectedMilk(mk.name)}
                      className={`px-5 py-2.5 rounded-full text-xs font-semibold border transition-all ${
                        selectedMilk === mk.name
                          ? 'bg-coffee-dark border-coffee-dark text-white shadow-md'
                          : 'bg-white dark:bg-coffee-deep border-coffee-medium/20 text-text-primary/70 dark:text-gray-300 hover:border-coffee-dark'
                      }`}
                    >
                      {mk.name} {mk.priceAdjustment > 0 && `(+$${mk.priceAdjustment.toFixed(2)})`}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Sweeteners & Extras options (grouped for clean layout) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {product.customizationOptions?.sweeteners?.length > 1 && (
                <div className="space-y-2">
                  <label className="text-xs font-bold text-coffee-dark dark:text-coffee-medium uppercase tracking-wider">Sweetener</label>
                  <select
                    value={selectedSweetener}
                    onChange={(e) => setSelectedSweetener(e.target.value)}
                    className="w-full px-4 py-2 border border-coffee-medium/20 rounded-xl bg-white dark:bg-coffee-deep text-xs font-semibold focus:outline-none focus:border-coffee-dark"
                  >
                    {product.customizationOptions.sweeteners.map((sw: any) => (
                      <option key={sw.name} value={sw.name}>
                        {sw.name} {sw.priceAdjustment > 0 ? `(+$${sw.priceAdjustment.toFixed(2)})` : ''}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {product.customizationOptions?.extras?.length > 1 && (
                <div className="space-y-2">
                  <label className="text-xs font-bold text-coffee-dark dark:text-coffee-medium uppercase tracking-wider">Add-on Extras</label>
                  <select
                    value={selectedExtra}
                    onChange={(e) => setSelectedExtra(e.target.value)}
                    className="w-full px-4 py-2 border border-coffee-medium/20 rounded-xl bg-white dark:bg-coffee-deep text-xs font-semibold focus:outline-none focus:border-coffee-dark"
                  >
                    {product.customizationOptions.extras.map((ex: any) => (
                      <option key={ex.name} value={ex.name}>
                        {ex.name} {ex.priceAdjustment > 0 ? `(+$${ex.priceAdjustment.toFixed(2)})` : ''}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>

          <hr className="border-coffee-medium/10" />

          {/* Pricing Total and Add-to-cart Controls */}
          <div className="flex flex-col sm:flex-row items-center gap-6">
            {/* Quantity Selector */}
            <div className="flex items-center space-x-4 bg-coffee-light dark:bg-coffee-medium/10 border border-coffee-medium/20 rounded-full px-4 py-2">
              <button
                onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                className="p-1 rounded-full text-text-primary/60 hover:text-coffee-dark hover:bg-white dark:hover:bg-coffee-deep transition-all"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="font-bold text-sm w-6 text-center">{quantity}</span>
              <button
                onClick={() => setQuantity((prev) => prev + 1)}
                className="p-1 rounded-full text-text-primary/60 hover:text-coffee-dark hover:bg-white dark:hover:bg-coffee-deep transition-all"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            {/* Total Price and CTA Button */}
            <div className="flex-grow flex items-center justify-between w-full">
              <div className="text-left">
                <span className="text-[10px] text-text-primary/50 dark:text-gray-400 font-bold uppercase block tracking-wider">Total Price</span>
                <span className="text-2xl font-extrabold text-coffee-dark dark:text-coffee-medium">
                  ${(unitPrice * quantity).toFixed(2)}
                </span>
              </div>
              <button
                id="btn-add-to-cart"
                onClick={handleAddToCart}
                className="px-8 py-3.5 bg-coffee-dark hover:bg-coffee-accent text-white font-semibold rounded-full shadow-premium hover:shadow-premium-hover transition-all flex items-center space-x-2"
              >
                <Coffee className="h-4 w-4" />
                <span>Add to Bag</span>
              </button>
            </div>
          </div>

          {/* Details / Nutrients Tabs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-coffee-medium/10">
            {product.ingredients?.length > 0 && (
              <div className="space-y-2 text-left">
                <h4 className="text-xs font-bold text-coffee-dark dark:text-coffee-medium uppercase tracking-wider">Ingredients</h4>
                <ul className="text-xs space-y-1 list-disc pl-4 text-text-primary/70 dark:text-gray-400 leading-relaxed font-light">
                  {product.ingredients.map((ing: string, index: number) => (
                    <li key={index}>{ing}</li>
                  ))}
                </ul>
              </div>
            )}
            
            {product.nutrition && (
              <div className="space-y-2 text-left">
                <h4 className="text-xs font-bold text-coffee-dark dark:text-coffee-medium uppercase tracking-wider">Nutrition Info</h4>
                <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-bold">
                  <div className="p-2 bg-coffee-light dark:bg-coffee-medium/10 rounded-xl">
                    <span className="block text-coffee-dark dark:text-coffee-medium text-sm">{product.nutrition.fat || 0}g</span>
                    <span className="text-[8px] text-text-primary/50 dark:text-gray-400 uppercase">Fat</span>
                  </div>
                  <div className="p-2 bg-coffee-light dark:bg-coffee-medium/10 rounded-xl">
                    <span className="block text-coffee-dark dark:text-coffee-medium text-sm">{product.nutrition.protein || 0}g</span>
                    <span className="text-[8px] text-text-primary/50 dark:text-gray-400 uppercase">Protein</span>
                  </div>
                  <div className="p-2 bg-coffee-light dark:bg-coffee-medium/10 rounded-xl">
                    <span className="block text-coffee-dark dark:text-coffee-medium text-sm">{product.nutrition.carbs || 0}g</span>
                    <span className="text-[8px] text-text-primary/50 dark:text-gray-400 uppercase">Carbs</span>
                  </div>
                </div>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Reviews & Ratings Section */}
      <section className="mt-20 pt-12 border-t border-coffee-medium/10">
        <h3 className="font-heading text-2xl font-extrabold text-coffee-dark dark:text-coffee-medium mb-8">Customer Reviews ({reviews.length})</h3>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Leave a review form */}
          <div className="lg:col-span-1 bg-coffee-light/40 dark:bg-coffee-medium/5 border border-coffee-medium/10 p-6 rounded-3xl h-fit">
            <h4 className="font-heading text-lg font-bold mb-4 flex items-center space-x-2">
              <Sparkles className="h-5 w-5 text-coffee-medium" />
              <span>Leave a Review</span>
            </h4>
            {user ? (
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-text-primary/60 dark:text-gray-400">Rating Stars</label>
                  <div className="flex space-x-1 text-amber-500">
                    {[1, 2, 3, 4, 5].map((stars) => (
                      <button
                        key={stars}
                        type="button"
                        onClick={() => setReviewRating(stars)}
                        className="p-1 hover:scale-115 transition-transform"
                      >
                        <Star className={`h-6 w-6 ${reviewRating >= stars ? 'fill-amber-500' : 'text-gray-300 dark:text-gray-600'}`} />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-text-primary/60 dark:text-gray-400">Your Review</label>
                  <textarea
                    rows={4}
                    placeholder="Tell us what you liked or how we can improve..."
                    required
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    className="w-full px-4 py-2 text-sm border border-coffee-medium/20 rounded-xl dark:bg-coffee-deep focus:outline-none focus:border-coffee-dark focus:ring-1 focus:ring-coffee-dark"
                  />
                </div>

                {reviewError && <p className="text-red-500 text-xs">{reviewError}</p>}
                {reviewSuccess && (
                  <p className="text-green-500 text-xs flex items-center space-x-1">
                    <Check className="h-4 w-4" />
                    <span>Review saved successfully!</span>
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submittingReview}
                  className="w-full py-2.5 bg-coffee-dark hover:bg-coffee-accent text-white font-semibold text-sm rounded-full transition-colors flex items-center justify-center space-x-2 shadow-sm"
                >
                  <Send className="h-4 w-4" />
                  <span>{submittingReview ? 'Submitting...' : 'Submit Review'}</span>
                </button>
              </form>
            ) : (
              <div className="py-6 text-center space-y-4">
                <p className="text-sm text-text-primary/60 dark:text-gray-400">Please login to write reviews.</p>
                <button
                  onClick={() => navigate('/auth')}
                  className="px-6 py-2.5 bg-coffee-dark text-white rounded-full text-xs font-bold hover:bg-coffee-accent transition-colors"
                >
                  Login to Profile
                </button>
              </div>
            )}
          </div>

          {/* Reviews list */}
          <div className="lg:col-span-2 space-y-6">
            {reviews.length === 0 ? (
              <div className="py-12 bg-white dark:bg-coffee-deep rounded-3xl border border-coffee-medium/10 text-center text-sm text-text-primary/50 dark:text-gray-400">
                No reviews yet. Be the first to try this coffee and write a review!
              </div>
            ) : (
              reviews.map((rev) => (
                <div key={rev._id} className="bg-white dark:bg-coffee-deep p-6 rounded-2xl border border-coffee-medium/10 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="h-9 w-9 bg-coffee-medium/20 text-coffee-dark dark:text-coffee-medium font-bold text-sm rounded-full flex items-center justify-center">
                        {rev.user?.name?.charAt(0).toUpperCase() || 'U'}
                      </div>
                      <div>
                        <h5 className="font-bold text-sm">{rev.user?.name || 'Customer'}</h5>
                        <span className="text-[10px] text-text-primary/50 dark:text-gray-400">
                          {new Date(rev.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center text-amber-500 text-xs">
                      {Array(5).fill(0).map((_, i) => (
                        <Star key={i} className={`h-3.5 w-3.5 ${rev.rating >= i + 1 ? 'fill-current' : 'text-gray-300 dark:text-gray-600'}`} />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-text-primary/70 dark:text-gray-300 leading-relaxed pl-12 font-light">
                    {rev.comment}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

    </div>
  );
};
