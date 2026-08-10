import { Router, Response } from 'express';
import { Blog } from '../models/Blog';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

// Get all blogs
router.get('/', async (req, res) => {
  try {
    const blogs = await Blog.find({}).sort({ createdAt: -1 });
    return res.json(blogs);
  } catch (error) {
    return res.status(500).json({ message: 'Error retrieving blogs', error: (error as Error).message });
  }
});

// Get blog by slug
router.get('/:slug', async (req, res) => {
  try {
    const blog = await Blog.findOne({ slug: req.params.slug });
    if (!blog) {
      return res.status(404).json({ message: 'Blog article not found' });
    }
    return res.json(blog);
  } catch (error) {
    return res.status(500).json({ message: 'Error retrieving blog', error: (error as Error).message });
  }
});

// Create Blog (Admin)
router.post('/', [authenticate, requireAdmin] as any, async (req: any, res: Response) => {
  try {
    const { title, summary, content, image, author, tags } = req.body;
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

    const existing = await Blog.findOne({ slug });
    if (existing) {
      return res.status(400).json({ message: 'Blog with similar title already exists' });
    }

    const blog = new Blog({
      title,
      slug,
      summary,
      content,
      image,
      author,
      tags: tags || []
    });

    await blog.save();
    return res.status(201).json(blog);
  } catch (error) {
    return res.status(500).json({ message: 'Error creating blog', error: (error as Error).message });
  }
});

export default router;
