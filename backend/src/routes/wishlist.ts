import { Router, Response } from 'express';
import { Wishlist } from '../models/Wishlist';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// Get wishlist
router.get('/', authenticate as any, async (req: AuthRequest, res: Response) => {
  try {
    let wishlist = await Wishlist.findOne({ user: req.user?.id }).populate('products');
    if (!wishlist) {
      wishlist = new Wishlist({ user: req.user?.id, products: [] });
      await wishlist.save();
    }
    return res.json(wishlist);
  } catch (error) {
    return res.status(500).json({ message: 'Error retrieving wishlist', error: (error as Error).message });
  }
});

// Toggle product in wishlist
router.post('/toggle', authenticate as any, async (req: AuthRequest, res: Response) => {
  try {
    const { productId } = req.body;
    if (!productId) {
      return res.status(400).json({ message: 'Product ID is required' });
    }

    let wishlist = await Wishlist.findOne({ user: req.user?.id });
    if (!wishlist) {
      wishlist = new Wishlist({ user: req.user?.id, products: [] });
    }

    const index = wishlist.products.indexOf(productId);
    if (index > -1) {
      // Remove product
      wishlist.products.splice(index, 1);
    } else {
      // Add product
      wishlist.products.push(productId);
    }

    await wishlist.save();
    const updatedWishlist = await Wishlist.findOne({ user: req.user?.id }).populate('products');
    return res.json(updatedWishlist);
  } catch (error) {
    return res.status(500).json({ message: 'Error updating wishlist', error: (error as Error).message });
  }
});

export default router;
