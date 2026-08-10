import { Router, Response } from 'express';
import { Coupon } from '../models/Coupon';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

// Validate coupon code
router.post('/validate', async (req, res) => {
  try {
    const { code, subtotal } = req.body;
    if (!code) {
      return res.status(400).json({ message: 'Coupon code is required' });
    }

    const coupon = await Coupon.findOne({ code: code.toUpperCase(), isActive: true });
    if (!coupon) {
      return res.status(404).json({ message: 'Invalid or inactive coupon code' });
    }

    if (coupon.expiryDate < new Date()) {
      return res.status(400).json({ message: 'Coupon has expired' });
    }

    if (subtotal < coupon.minOrderValue) {
      return res.status(400).json({ message: `Minimum order value of $${coupon.minOrderValue} required for this coupon` });
    }

    return res.json({
      valid: true,
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue
    });
  } catch (error) {
    return res.status(500).json({ message: 'Error validating coupon', error: (error as Error).message });
  }
});

// Create Coupon (Admin)
router.post('/', [authenticate, requireAdmin] as any, async (req: any, res: Response) => {
  try {
    const { code, discountType, discountValue, minOrderValue, expiryDate } = req.body;

    const existing = await Coupon.findOne({ code: code.toUpperCase() });
    if (existing) {
      return res.status(400).json({ message: 'Coupon code already exists' });
    }

    const coupon = new Coupon({
      code: code.toUpperCase(),
      discountType,
      discountValue,
      minOrderValue: minOrderValue || 0,
      expiryDate: new Date(expiryDate)
    });

    await coupon.save();
    return res.status(201).json(coupon);
  } catch (error) {
    return res.status(500).json({ message: 'Error creating coupon', error: (error as Error).message });
  }
});

export default router;
