import express from 'express';
import mongoose from 'mongoose';
import Product from '../models/Product.js';
import protect, { adminOnly } from '../middleware/auth.js';

const router = express.Router();

// GET /api/products?search=phone&category=beauty
router.get('/', async (req, res) => {
  const filter = {};
  if (req.query.search) filter.name = { $regex: req.query.search, $options: 'i' };
  if (req.query.category) filter.category = req.query.category;
  const products = await Product.find(filter).sort({ createdAt: 1 });
  res.json(products);
});

// GET /api/products/categories
router.get('/categories', async (req, res) => {
  res.json(await Product.distinct('category'));
});

// GET /api/products/:id
router.get('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Product not found' });
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json(product);
});

// ---------- Admin ----------

// Take only the fields we allow from the form
const productData = (body) => ({
  name: body.name?.trim(),
  description: body.description || '',
  price: Number(body.price),
  stock: Number(body.stock) || 0,
  category: (body.category || '').trim().toLowerCase(),
  brand: body.brand || '',
  image: body.image || '',
  images: body.image ? [body.image] : [],
});

const checkProduct = (data) => {
  if (!data.name) return 'Product name is required';
  if (!data.price || data.price <= 0) return 'Price must be more than 0';
  if (!data.category) return 'Category is required';
  if (!data.image) return 'Image link is required';
  return null;
};

// POST /api/products   (add a product)
router.post('/', protect, adminOnly, async (req, res) => {
  const data = productData(req.body);
  const problem = checkProduct(data);
  if (problem) return res.status(400).json({ message: problem });
  const product = await Product.create(data);
  res.status(201).json(product);
});

// PUT /api/products/:id   (edit a product)
router.put('/:id', protect, adminOnly, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Product not found' });
  const data = productData(req.body);
  const problem = checkProduct(data);
  if (problem) return res.status(400).json({ message: problem });

  const old = await Product.findById(req.params.id);
  if (!old) return res.status(404).json({ message: 'Product not found' });
  // keep the extra photos if the main image did not change
  if (old.image === data.image) delete data.images;

  const product = await Product.findByIdAndUpdate(req.params.id, data, { new: true });
  res.json(product);
});

// DELETE /api/products/:id
router.delete('/:id', protect, adminOnly, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Product not found' });
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json({ message: 'Deleted' });
});

export default router;