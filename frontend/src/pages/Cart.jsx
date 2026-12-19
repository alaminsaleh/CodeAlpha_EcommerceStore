import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Cart() {
  const { cart, changeQty, removeFromCart, clearCart, total } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const placeOrder = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    setLoading(true);
    setError('');
    try {
      await api('/orders', {
        method: 'POST',
        body: { items: cart.map((i) => ({ productId: i._id, qty: i.qty })), address, phone },
      });
      clearCart();
      navigate('/orders');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0)
    return (
      <div className="py-20 text-center">
        <p className="mb-4 text-lg">Your cart is empty.</p>
        <Link to="/" className="btn">Shop now</Link>
      </div>
    );

  return (
    <div className="grid gap-6 md:grid-cols-3">
      <div className="space-y-3 md:col-span-2">
        <h1 className="text-2xl font-bold">Shopping Cart</h1>
        {cart.map((item) => (
          <div key={item._id} className="flex items-center gap-4 rounded-xl bg-white p-3 shadow-sm">
            <img src={item.image} alt={item.name} className="h-16 w-16 rounded-lg bg-gray-50 object-contain p-1" />
            <div className="flex-1">
              <p className="font-semibold">{item.name}</p>
              <p className="text-sm text-gray-500">৳{item.price}</p>
            </div>
            <div className="flex items-center gap-2">
              <button className="rounded border px-2" onClick={() => changeQty(item._id, item.qty - 1)}>-</button>
              <span>{item.qty}</span>
              <button className="rounded border px-2" onClick={() => changeQty(item._id, item.qty + 1)}>+</button>
            </div>
            <button className="text-sm text-red-600" onClick={() => removeFromCart(item._id)}>Remove</button>
          </div>
        ))}
      </div>

      <form onSubmit={placeOrder} className="h-fit space-y-3 rounded-xl bg-white p-4 shadow-sm">
        <h2 className="text-lg font-bold">Checkout</h2>
        <p className="flex justify-between"><span>Total</span><b>৳{total}</b></p>
        <textarea className="input" placeholder="Delivery address" required value={address} onChange={(e) => setAddress(e.target.value)} />
        <input className="input" placeholder="Phone number" required value={phone} onChange={(e) => setPhone(e.target.value)} />
        <p className="text-xs text-gray-500">Payment: Cash on delivery</p>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button className="btn w-full" disabled={loading}>
          {user ? (loading ? 'Placing order...' : 'Place Order') : 'Login to order'}
        </button>
      </form>
    </div>
  );
}
