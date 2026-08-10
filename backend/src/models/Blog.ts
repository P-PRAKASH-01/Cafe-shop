import { Schema, model } from 'mongoose';

const BlogSchema = new Schema({
  title: { type: String, required: true },
  slug: { type: String, required: true, unique: true, lowercase: true },
  content: { type: String, required: true },
  summary: { type: String, required: true },
  image: { type: String, default: '' },
  author: { type: String, default: 'Brew Master' },
  tags: [{ type: String }],
}, {
  timestamps: true
});

export const Blog = model('Blog', BlogSchema);
