import { Router, Response } from 'express';
import { Reservation } from '../models/Reservation';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// Create reservation
router.post('/', async (req: AuthRequest, res: Response) => {
  try {
    const { name, email, phone, date, time, guests, specialRequests, userId } = req.body;

    if (!name || !email || !phone || !date || !time || !guests) {
      return res.status(400).json({ message: 'All fields (name, email, phone, date, time, guests) are required' });
    }

    const tableNumber = Math.floor(Math.random() * 20) + 1; // Assign random table number

    const reservation = new Reservation({
      user: userId || null,
      name,
      email,
      phone,
      date: new Date(date),
      time,
      guests: Number(guests),
      tableNumber,
      specialRequests: specialRequests || ''
    });

    await reservation.save();
    return res.status(201).json(reservation);
  } catch (error) {
    return res.status(500).json({ message: 'Error creating reservation', error: (error as Error).message });
  }
});

// Get user's reservations
router.get('/my-reservations', authenticate as any, async (req: AuthRequest, res: Response) => {
  try {
    const reservations = await Reservation.find({ user: req.user?.id }).sort({ date: -1 });
    return res.json(reservations);
  } catch (error) {
    return res.status(500).json({ message: 'Error retrieving reservations', error: (error as Error).message });
  }
});

export default router;
