import express from 'express';
import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import protect, { adminOnly } from '../middleware/auth.js';

const router = express.Router();

const STATUSES = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];

// Put the stock back when an order is cancelled
const restoreStock = async (order) => {
  for (const item of order.items) {
    await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.qty } });
  }
};

// Check the order id in the URL
router.param('id', (req, res, next, id) => {
  if (!mongoose.isValidObjectId(id)) return res.status(404).json({ message: 'Order not found' });
  next();
});

// POST /api/orders  body: { items: [{ productId, qty }], address, phone }
router.post('/', protect, async (req, res) => {
  const { items, address, phone } = req.body;
  if (!items || items.length === 0) return res.status(400).json({ message: 'Cart is empty' });
  if (!address || !phone) return res.status(400).json({ message: 'Address and phone are required' });

  // Use prices from the database, not from the browser
  const orderItems = [];
  let total = 0;
  for (const item of items) {
    const product = await Product.findById(item.productId);
    if (!product) return res.status(400).json({ message: 'A product no longer exists' });
    const qty = Math.max(1, Number(item.qty) || 1);
    if (product.stock < qty) return res.status(400).json({ message: `Not enough stock for ${product.name}` });
    orderItems.push({ product: product._id, name: product.name, price: product.price, qty });
    total += product.price * qty;
  }

  // Reduce stock
  for (const item of orderItems) {
    await Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.qty } });
  }

  const order = await Order.create({ user: req.userId, items: orderItems, total, address, phone });
  res.status(201).json(order);
});

// GET /api/orders/mine   (my orders)
router.get('/mine', protect, async (req, res) => {
  const orders = await Order.find({ user: req.userId }).sort({ createdAt: -1 });
  res.json(orders);
});

// PATCH /api/orders/:id/cancel   (customer can cancel only while Pending)
router.patch('/:id/cancel', protect, async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.userId });
  if (!order) return res.status(404).json({ message: 'Order not found' });
  if (order.status !== 'Pending') return res.status(400).json({ message: 'Only pending orders can be cancelled' });
  order.status = 'Cancelled';
  await order.save();
  await restoreStock(order);
  res.json(order);
});

// ---------- Admin ----------

// GET /api/orders   (all orders, admin only)
router.get('/', protect, adminOnly, async (req, res) => {
  const orders = await Order.find().sort({ createdAt: -1 }).populate('user', 'name email');
  res.json(orders);
});

// PATCH /api/orders/:id/status  body: { status }   (admin only)
router.patch('/:id/status', protect, adminOnly, async (req, res) => {
  const { status } = req.body;
  if (!STATUSES.includes(status)) return res.status(400).json({ message: 'Invalid status' });

  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });
  if (order.status === 'Cancelled') return res.status(400).json({ message: 'This order is already cancelled' });

  order.status = status;
  await order.save();
  if (status === 'Cancelled') await restoreStock(order);

  res.json(await order.populate('user', 'name email'));
});

export default router;