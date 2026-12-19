// Run once with: npm run seed
import 'dotenv/config';
import mongoose from 'mongoose';
import Product from './models/Product.js';

const USD_TO_BDT = 120;

const res = await fetch('https://dummyjson.com/products?limit=30&skip=0');
if (!res.ok) {
  console.log('Could not download products. Check your internet and try again.');
  process.exit(1);
}
const data = await res.json();

const products = data.products.map((p) => ({
  name: p.title,
  description: p.description,
  price: Math.round(p.price * USD_TO_BDT),
  image: p.thumbnail,
  images: p.images,
  category: p.category.replace(/-/g, ' '),
  brand: p.brand || '',
  rating: p.rating,
  stock: p.stock,
}));

await mongoose.connect(process.env.MONGO_URI);
await Product.deleteMany({});
await Product.insertMany(products);
console.log(`Added ${products.length} products`);
await mongoose.disconnect();