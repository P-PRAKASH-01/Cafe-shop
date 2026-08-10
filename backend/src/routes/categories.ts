import { Router, Response } from 'express';
import { Category } from '../models/Category';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

// Get all categories
router.get('/', async (req, res) => {
  try {
    const categories = await Category.find({});
    return res.json(categories);
  } catch (error) {
    return res.status(500).json({ message: 'Error retrieving categories', error: (error as Error).message });
  }
});

// Create Category (Admin)
router.post('/', [authenticate, requireAdmin] as any, async (req: any, res: Response) => {
  try {
    const { name, image } = req.body;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

    const categoryExists = await Category.findOne({ slug });
    if (categoryExists) {
      return res.status(400).json({ message: 'Category already exists' });
    }

    const category = new Category({ name, slug, image });
    await category.save();

    return res.status(201).json(category);
  } catch (error) {
    return res.status(500).json({ message: 'Error creating category', error: (error as Error).message });
  }
});

export default router;
