import { Schema, model } from 'mongoose';

const CartItemSchema = new Schema({
  product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  quantity: { type: Number, required: true, default: 1, min: 1 },
  size: { type: String, default: 'Medium' },
  sweetener: { type: String, default: 'Regular' },
  milkType: { type: String, default: 'Whole Milk' },
  extra: { type: String, default: 'None' }
});

const CartSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  items: [CartItemSchema]
}, {
  timestamps: true
});

export const Cart = model('Cart', CartSchema);
