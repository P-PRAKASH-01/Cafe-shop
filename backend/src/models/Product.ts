import { Schema, model } from 'mongoose';

const ProductSchema = new Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  category: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
  images: [{ type: String }],
  rating: { type: Number, default: 5 },
  calories: { type: Number, default: 0 },
  prepTime: { type: Number, default: 5 }, // in minutes
  isVeg: { type: Boolean, default: true },
  availability: { type: Boolean, default: true },
  customizationOptions: {
    sizes: [{
      name: { type: String, default: 'Medium' },
      priceAdjustment: { type: Number, default: 0 }
    }],
    sweeteners: [{
      name: { type: String, default: 'Regular' },
      priceAdjustment: { type: Number, default: 0 }
    }],
    milkTypes: [{
      name: { type: String, default: 'Whole Milk' },
      priceAdjustment: { type: Number, default: 0 }
    }],
    extras: [{
      name: { type: String, default: 'None' },
      priceAdjustment: { type: Number, default: 0 }
    }]
  },
  ingredients: [{ type: String }],
  nutrition: {
    fat: { type: Number, default: 0 },
    protein: { type: Number, default: 0 },
    carbs: { type: Number, default: 0 }
  }
}, {
  timestamps: true
});

export const Product = model('Product', ProductSchema);
