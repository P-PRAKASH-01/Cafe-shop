import { Schema, model } from 'mongoose';

const PaymentSchema = new Schema({
  order: { type: Schema.Types.ObjectId, ref: 'Order', required: true },
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  currency: { type: String, default: 'USD' },
  gateway: { type: String, default: 'stripe' },
  status: { type: String, required: true }, // e.g. "succeeded", "failed"
  transactionId: { type: String, required: true }
}, {
  timestamps: true
});

export const Payment = model('Payment', PaymentSchema);
