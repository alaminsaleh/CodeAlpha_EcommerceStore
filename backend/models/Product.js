import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: String,
    price: { type: Number, required: true },
    image: String,
    images: [String],
    category: String,
    brand: String,
    rating: { type: Number, default: 0 },
    stock: { type: Number, default: 10 },
  },
  { timestamps: true }
);

export default mongoose.model('Product', productSchema);