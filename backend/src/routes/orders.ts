import { Router, Response } from 'express';
import { Order } from '../models/Order';
import { User } from '../models/User';
import { Cart } from '../models/Cart';
import { Coupon } from '../models/Coupon';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// Create new order
router.post('/', authenticate as any, async (req: AuthRequest, res: Response) => {
  try {
    const { items, deliveryAddress, phone, paymentMethod, paymentStatus, paymentId, couponCode, notes } = req.body;

    if (!items || items.length === 0 || !deliveryAddress || !phone || !paymentMethod) {
      return res.status(400).json({ message: 'Missing required order details' });
    }

    // Calculate pricing totals
    let subtotal = 0;
    for (const item of items) {
      subtotal += item.price * item.quantity;
    }

    let discount = 0;
    if (couponCode) {
      const coupon = await Coupon.findOne({ code: couponCode.toUpperCase(), isActive: true });
      if (coupon && coupon.expiryDate > new Date() && subtotal >= coupon.minOrderValue) {
        if (coupon.discountType === 'percentage') {
          discount = subtotal * (coupon.discountValue / 100);
        } else {
          discount = coupon.discountValue;
        }
      }
    }

    const tax = subtotal * 0.08; // 8% sales tax
    const deliveryFee = subtotal > 30 ? 0 : 3.99; // Free delivery for orders over $30
    const total = subtotal + tax + deliveryFee - discount;

    const order = new Order({
      user: req.user?.id,
      items,
      deliveryAddress,
      phone,
      paymentMethod,
      paymentStatus: paymentStatus || 'pending',
      paymentId: paymentId || '',
      subtotal: parseFloat(subtotal.toFixed(2)),
      tax: parseFloat(tax.toFixed(2)),
      deliveryFee: parseFloat(deliveryFee.toFixed(2)),
      discount: parseFloat(discount.toFixed(2)),
      total: parseFloat(total.toFixed(2)),
      status: 'placed',
      timeline: [{ status: 'placed', timestamp: new Date() }],
      notes: notes || ''
    });

    await order.save();

    // Reward points: 1 point per dollar spent (rounded)
    const user = await User.findById(req.user?.id);
    if (user) {
      user.rewardPoints += Math.round(total);
      await user.save();
    }

    // Clear cart after order placed
    await Cart.findOneAndUpdate({ user: req.user?.id }, { items: [] });

    return res.status(201).json(order);
  } catch (error) {
    return res.status(500).json({ message: 'Order placement failed', error: (error as Error).message });
  }
});

// Get user's order history
router.get('/', authenticate as any, async (req: AuthRequest, res: Response) => {
  try {
    const orders = await Order.find({ user: req.user?.id })
      .populate('items.product')
      .sort({ createdAt: -1 });
    return res.json(orders);
  } catch (error) {
    return res.status(500).json({ message: 'Error retrieving orders', error: (error as Error).message });
  }
});

// Get order details by ID (including tracking details)
router.get('/:id', authenticate as any, async (req: AuthRequest, res: Response) => {
  try {
    const order = await Order.findById(req.params.id).populate('items.product');
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Make sure user owns this order or is admin
    if (order.user.toString() !== req.user?.id && req.user?.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    return res.json(order);
  } catch (error) {
    return res.status(500).json({ message: 'Error retrieving order', error: (error as Error).message });
  }
});

export default router;
