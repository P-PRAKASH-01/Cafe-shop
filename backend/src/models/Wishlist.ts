import { Schema, model } from 'mongoose';

const WishlistSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  products: [{ type: Schema.Types.ObjectId, ref: 'Product' }]
}, {
  timestamps: true
});

export const Wishlist = model('Wishlist', WishlistSchema);
