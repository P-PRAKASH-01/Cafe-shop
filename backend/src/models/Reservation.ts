import { Schema, model } from 'mongoose';

const ReservationSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User' },
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  date: { type: Date, required: true },
  time: { type: String, required: true }, // e.g. "14:00"
  guests: { type: Number, required: true, min: 1 },
  tableNumber: { type: Number },
  status: { type: String, enum: ['pending', 'confirmed', 'cancelled'], default: 'pending' },
  specialRequests: { type: String, default: '' }
}, {
  timestamps: true
});

export const Reservation = model('Reservation', ReservationSchema);
