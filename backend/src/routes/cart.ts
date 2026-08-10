import { Router, Response } from 'express';
import { Cart } from '../models/Cart';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// Get current user's cart
router.get('/', authenticate as any, async (req: AuthRequest, res: Response) => {
  try {
    let cart = await Cart.findOne({ user: req.user?.id }).populate('items.product');
    if (!cart) {
      cart = new Cart({ user: req.user?.id, items: [] });
      await cart.save();
    }
    return res.json(cart);
  } catch (error) {
    return res.status(500).json({ message: 'Error retrieving cart', error: (error as Error).message });
  }
});

// Add or update item in cart
router.post('/', authenticate as any, async (req: AuthRequest, res: Response) => {
  try {
    const { product, quantity, size, sweetener, milkType, extra } = req.body;

    let cart = await Cart.findOne({ user: req.user?.id });
    if (!cart) {
      cart = new Cart({ user: req.user?.id, items: [] });
    }

    // Check if item with exact same customizations already exists
    const itemIndex = cart.items.findIndex(item => 
      item.product.toString() === product &&
      item.size === (size || 'Medium') &&
      item.sweetener === (sweetener || 'Regular') &&
      item.milkType === (milkType || 'Whole Milk') &&
      item.extra === (extra || 'None')
    );

    if (itemIndex > -1) {
      // Update quantity
      cart.items[itemIndex].quantity += Number(quantity || 1);
    } else {
      // Add new item
      cart.items.push({
        product,
        quantity: Number(quantity || 1),
        size: size || 'Medium',
        sweetener: sweetener || 'Regular',
        milkType: milkType || 'Whole Milk',
        extra: extra || 'None'
      });
    }

    await cart.save();
    const updatedCart = await Cart.findOne({ user: req.user?.id }).populate('items.product');
    return res.json(updatedCart);
  } catch (error) {
    return res.status(500).json({ message: 'Error updating cart', error: (error as Error).message });
  }
});

// Remove item from cart
router.delete('/:itemId', authenticate as any, async (req: AuthRequest, res: Response) => {
  try {
    const cart = await Cart.findOne({ user: req.user?.id });
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found' });
    }

    cart.items.pull({ _id: req.params.itemId });
    await cart.save();

    const updatedCart = await Cart.findOne({ user: req.user?.id }).populate('items.product');
    return res.json(updatedCart);
  } catch (error) {
    return res.status(500).json({ message: 'Error removing item from cart', error: (error as Error).message });
  }
});

// Clear cart
router.delete('/', authenticate as any, async (req: AuthRequest, res: Response) => {
  try {
    const cart = await Cart.findOne({ user: req.user?.id });
    if (cart) {
      cart.items.splice(0, cart.items.length);
      await cart.save();
    }
    return res.json({ message: 'Cart cleared successfully', items: [] });
  } catch (error) {
    return res.status(500).json({ message: 'Error clearing cart', error: (error as Error).message });
  }
});

export default router;
