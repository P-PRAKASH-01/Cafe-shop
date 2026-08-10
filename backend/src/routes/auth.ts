import { Router, Response } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models/User';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_brew_haven_key';

// Helper to generate token
const generateToken = (userId: string, role: string) => {
  return jwt.sign({ id: userId, role }, JWT_SECRET, { expiresIn: '7d' });
};

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone, referralCode } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    // Generate user referral code
    const uniqueReferralCode = Math.random().toString(36).substring(2, 8).toUpperCase();

    // Check if referred by someone
    let referredBy: any = null;
    if (referralCode) {
      const referrer = await User.findOne({ referralCode: referralCode.toUpperCase() });
      if (referrer) {
        referredBy = referrer._id;
        // Credit referral points
        referrer.rewardPoints += 50; 
        await referrer.save();
      }
    }

    const user = new User({
      name,
      email,
      password,
      phone,
      referralCode: uniqueReferralCode,
      referredBy,
      rewardPoints: referredBy ? 20 : 0 // reward new referred user
    });

    await user.save();

    const token = generateToken(user._id.toString(), user.role);

    return res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        addresses: user.addresses,
        rewardPoints: user.rewardPoints,
        referralCode: user.referralCode
      }
    });
  } catch (error) {
    return res.status(500).json({ message: 'Registration failed', error: (error as Error).message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await (user as any).comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = generateToken(user._id.toString(), user.role);

    return res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        addresses: user.addresses,
        rewardPoints: user.rewardPoints,
        referralCode: user.referralCode
      }
    });
  } catch (error) {
    return res.status(500).json({ message: 'Login failed', error: (error as Error).message });
  }
});

// Mock Google Login
router.post('/google', async (req, res) => {
  try {
    const { email, name, googleId } = req.body;
    let user = await User.findOne({ email });

    if (!user) {
      const uniqueReferralCode = Math.random().toString(36).substring(2, 8).toUpperCase();
      // create user with random password
      user = new User({
        name,
        email,
        password: googleId || Math.random().toString(36),
        referralCode: uniqueReferralCode
      });
      await user.save();
    }

    const token = generateToken(user._id.toString(), user.role);

    return res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        addresses: user.addresses,
        rewardPoints: user.rewardPoints,
        referralCode: user.referralCode
      }
    });
  } catch (error) {
    return res.status(500).json({ message: 'Google login failed', error: (error as Error).message });
  }
});

// Get User Profile
router.get('/profile', authenticate as any, async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.user?.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    return res.json(user);
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: (error as Error).message });
  }
});

// Update User Profile / Addresses
router.put('/profile', authenticate as any, async (req: AuthRequest, res: Response) => {
  try {
    const { name, phone, addresses } = req.body;
    const user = await User.findById(req.user?.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (addresses) user.addresses = addresses;

    await user.save();
    
    return res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      addresses: user.addresses,
      rewardPoints: user.rewardPoints,
      referralCode: user.referralCode
    });
  } catch (error) {
    return res.status(500).json({ message: 'Update failed', error: (error as Error).message });
  }
});

export default router;
