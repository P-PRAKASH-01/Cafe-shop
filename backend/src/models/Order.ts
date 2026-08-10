import { Schema, model } from 'mongoose';

const OrderItemSchema = new Schema({
  product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  quantity: { type: Number, required: true, min: 1 },
  size: { type: String, default: 'Medium' },
  sweetener: { type: String, default: 'Regular' },
  milkType: { type: String, default: 'Whole Milk' },
  extra: { type: String, default: 'None' },
  price: { type: Number, required: true }
});

const OrderSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  items: [OrderItemSchema],
  deliveryAddress: {
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    zip: { type: String, required: true }
  },
  phone: { type: String, required: true },
  paymentMethod: { type: String, enum: ['stripe', 'cod'], required: true },
  paymentStatus: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
  paymentId: { type: String, default: '' },
  subtotal: { type: Number, required: true },
  tax: { type: Number, default: 0 },
  deliveryFee: { type: Number, default: 0 },
  discount: { type: Number, default: 0 },
  total: { type: Number, required: true },
  status: {
    type: String,
    enum: ['placed', 'preparing', 'brewing', 'out-for-delivery', 'delivered', 'cancelled'],
    default: 'placed'
  },
  timeline: [{
    status: { type: String, required: true },
    timestamp: { type: Date, default: Date.now }
  }],
  notes: { type: String, default: '' }
}, {
  timestamps: true
});

export const Order = model('Order', OrderSchema);
