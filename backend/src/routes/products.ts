import { Router, Response } from 'express';
import { Product } from '../models/Product';
import { Review } from '../models/Review';
import { authenticate, requireAdmin, AuthRequest } from '../middleware/auth';

const router = Router();

// Get all products (with search, filter, sorting, pagination)
router.get('/', async (req, res) => {
  try {
    const { search, category, veg, availability, minPrice, maxPrice, sort, page = 1, limit = 12 } = req.query;

    const query: any = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    if (category) {
      query.category = category;
    }

    if (veg !== undefined) {
      query.isVeg = veg === 'true';
    }

    if (availability !== undefined) {
      query.availability = availability === 'true';
    }

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    let sortOption: any = {};
    if (sort === 'price_asc') {
      sortOption.price = 1;
    } else if (sort === 'price_desc') {
      sortOption.price = -1;
    } else if (sort === 'rating') {
      sortOption.rating = -1;
    } else {
      sortOption.createdAt = -1; // default new items first
    }

    const skipIndex = (Number(page) - 1) * Number(limit);
    const products = await Product.find(query)
      .populate('category')
      .sort(sortOption)
      .limit(Number(limit))
      .skip(skipIndex);

    const total = await Product.countDocuments(query);

    return res.json({
      products,
      currentPage: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      totalProducts: total
    });
  } catch (error) {
    return res.status(500).json({ message: 'Error retrieving products', error: (error as Error).message });
  }
});

// Get single product details + reviews
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('category');
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const reviews = await Review.find({ product: product._id }).populate('user', 'name email');

    return res.json({ product, reviews });
  } catch (error) {
    return res.status(500).json({ message: 'Error retrieving product', error: (error as Error).message });
  }
});

// Add review for a product
router.post('/:id/reviews', authenticate as any, async (req: AuthRequest, res: Response) => {
  try {
    const { rating, comment } = req.body;
    const productId = req.params.id;

    if (!rating || !comment) {
      return res.status(400).json({ message: 'Rating and comment are required' });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Save review
    const review = new Review({
      user: req.user?.id,
      product: productId,
      rating: Number(rating),
      comment
    });
    await review.save();

    // Recalculate product rating
    const reviews = await Review.find({ product: productId });
    const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    product.rating = parseFloat(avgRating.toFixed(1));
    await product.save();

    return res.status(201).json(review);
  } catch (error) {
    return res.status(500).json({ message: 'Error saving review', error: (error as Error).message });
  }
});

// Create product (Admin)
router.post('/', [authenticate, requireAdmin] as any, async (req: any, res: Response) => {
  try {
    const product = new Product(req.body);
    await product.save();
    return res.status(201).json(product);
  } catch (error) {
    return res.status(500).json({ message: 'Error creating product', error: (error as Error).message });
  }
});

// Update product (Admin)
router.put('/:id', [authenticate, requireAdmin] as any, async (req: any, res: Response) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    return res.json(product);
  } catch (error) {
    return res.status(500).json({ message: 'Error updating product', error: (error as Error).message });
  }
});

// Delete product (Admin)
router.delete('/:id', [authenticate, requireAdmin] as any, async (req: any, res: Response) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    // Delete reviews
    await Review.deleteMany({ product: product._id });
    return res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    return res.status(500).json({ message: 'Error deleting product', error: (error as Error).message });
  }
});

export default router;
