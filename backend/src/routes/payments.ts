import { Router, Response } from 'express';
import Stripe from 'stripe';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// Initialize Stripe (optional key)
const stripeKey = process.env.STRIPE_SECRET_KEY || '';
let stripe: Stripe | null = null;
if (stripeKey) {
  stripe = new Stripe(stripeKey, {
    apiVersion: '2023-10-16' as any,
  });
}

// Create payment intent
router.post('/create-intent', authenticate as any, async (req: AuthRequest, res: Response) => {
  try {
    const { amount } = req.body;
    if (!amount) {
      return res.status(400).json({ message: 'Amount is required' });
    }

    const priceInCents = Math.round(amount * 100);

    if (stripe) {
      const paymentIntent = await stripe.paymentIntents.create({
        amount: priceInCents,
        currency: 'usd',
        automatic_payment_methods: {
          enabled: true,
        },
      });

      return res.json({
        clientSecret: paymentIntent.client_secret,
        gateway: 'stripe'
      });
    } else {
      // Return a Mock Client Secret for sandbox testing
      console.log('Stripe Key not found, falling back to mock payment flow.');
      return res.json({
        clientSecret: `mock_secret_${Math.random().toString(36).substring(7)}`,
        gateway: 'stripe_mock'
      });
    }
  } catch (error) {
    return res.status(500).json({ message: 'Failed to create payment intent', error: (error as Error).message });
  }
});

export default router;
