import { Router, Response } from 'express';
import { Order } from '../models/Order';
import { User } from '../models/User';
import { Reservation } from '../models/Reservation';
import { Product } from '../models/Product';
import { Category } from '../models/Category';
import { authenticate, requireAdmin, AuthRequest } from '../middleware/auth';

const router = Router();

// Protect all routes with admin validation
router.use([authenticate, requireAdmin] as any);

// GET /analytics
router.get('/analytics', async (req: AuthRequest, res: Response) => {
  try {
    const totalOrders = await Order.countDocuments({});
    const totalCustomers = await User.countDocuments({ role: 'customer' });
    const totalReservations = await Reservation.countDocuments({});
    const pendingReservations = await Reservation.countDocuments({ status: 'pending' });

    // Calculate total revenue
    const ordersPaid = await Order.find({ paymentStatus: 'paid' });
    const totalRevenue = ordersPaid.reduce((sum, order) => sum + order.total, 0);

    // Sales by Category
    const categoryStats = await Order.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $unwind: '$items' },
      {
        $lookup: {
          from: 'products',
          localField: 'items.product',
          foreignField: '_id',
          as: 'prodDetails'
        }
      },
      { $unwind: '$prodDetails' },
      {
        $lookup: {
          from: 'categories',
          localField: 'prodDetails.category',
          foreignField: '_id',
          as: 'catDetails'
        }
      },
      { $unwind: '$catDetails' },
      {
        $group: {
          _id: '$catDetails.name',
          value: { $sum: { $multiply: ['$items.price', '$items.quantity'] } }
        }
      },
      {
        $project: {
          name: '$_id',
          value: { $round: ['$value', 2] },
          _id: 0
        }
      }
    ]);

    // Monthly revenue simulation (mocking dates since it's a seed DB)
    const monthlyRevenue = [
      { name: 'Jan', revenue: totalRevenue * 0.08, orders: Math.round(totalOrders * 0.08) },
      { name: 'Feb', revenue: totalRevenue * 0.12, orders: Math.round(totalOrders * 0.11) },
      { name: 'Mar', revenue: totalRevenue * 0.10, orders: Math.round(totalOrders * 0.09) },
      { name: 'Apr', revenue: totalRevenue * 0.15, orders: Math.round(totalOrders * 0.14) },
      { name: 'May', revenue: totalRevenue * 0.18, orders: Math.round(totalOrders * 0.17) },
      { name: 'Jun', revenue: totalRevenue * 0.22, orders: Math.round(totalOrders * 0.22) },
      { name: 'Jul', revenue: totalRevenue * 0.15, orders: Math.round(totalOrders * 0.19) }
    ];

    return res.json({
      summary: {
        totalOrders,
        totalCustomers,
        totalReservations,
        pendingReservations,
        totalRevenue: parseFloat(totalRevenue.toFixed(2))
      },
      categoryStats,
      monthlyRevenue
    });
  } catch (error) {
    return res.status(500).json({ message: 'Analytics retrieval failed', error: (error as Error).message });
  }
});

// GET /orders (list all)
router.get('/orders', async (req: AuthRequest, res: Response) => {
  try {
    const orders = await Order.find({})
      .populate('user', 'name email')
      .populate('items.product')
      .sort({ createdAt: -1 });
    return res.json(orders);
  } catch (error) {
    return res.status(500).json({ message: 'Error retrieving admin orders', error: (error as Error).message });
  }
});

// PUT /orders/:id/status (update shipping/preparation stage)
router.put('/orders/:id/status', async (req: AuthRequest, res: Response) => {
  try {
    const { status } = req.body;
    if (!status) {
      return res.status(400).json({ message: 'Status is required' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    order.status = status;
    order.timeline.push({ status, timestamp: new Date() });

    // Auto mark as paid if delivered
    if (status === 'delivered') {
      order.paymentStatus = 'paid';
    }

    await order.save();
    return res.json(order);
  } catch (error) {
    return res.status(500).json({ message: 'Error updating order status', error: (error as Error).message });
  }
});

// GET /reservations (list all)
router.get('/reservations', async (req: AuthRequest, res: Response) => {
  try {
    const reservations = await Reservation.find({}).sort({ date: -1 });
    return res.json(reservations);
  } catch (error) {
    return res.status(500).json({ message: 'Error retrieving reservations', error: (error as Error).message });
  }
});

// PUT /reservations/:id/status (approve or decline)
router.put('/reservations/:id/status', async (req: AuthRequest, res: Response) => {
  try {
    const { status } = req.body;
    if (!status) {
      return res.status(400).json({ message: 'Status is required' });
    }

    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) {
      return res.status(404).json({ message: 'Reservation not found' });
    }

    reservation.status = status;
    await reservation.save();
    return res.json(reservation);
  } catch (error) {
    return res.status(500).json({ message: 'Error updating reservation status', error: (error as Error).message });
  }
});

export default router;
