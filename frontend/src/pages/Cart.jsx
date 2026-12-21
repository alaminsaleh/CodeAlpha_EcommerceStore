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
  const [placedOrder, setPlacedOrder] = useState(null); // the order we just placed

  const placeOrder = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    setLoading(true);
    setError('');
    try {
      const order = await api('/orders', {
        method: 'POST',
        body: { items: cart.map((i) => ({ productId: i._id, qty: i.qty })), address, phone },
      });
      clearCart();
      setPlacedOrder(order); // show the success popup
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {cart.length === 0 && !placedOrder ? (
        <div className="py-20 text-center">
          <p className="mb-4 text-lg">Your cart is empty.</p>
          <Link to="/" className="btn">Shop now</Link>
        </div>
      ) : (
        cart.length > 0 && (
          <div className="grid gap-6 md:grid-cols-3">
            <div className="space-y-3 md:col-span-2">
              <h1 className="text-2xl font-bold">Shopping Cart</h1>
              {cart.map((item) => (
                <div key={item._id} className="flex items-center gap-4 rounded-xl bg-white p-3 shadow-sm">
                  <img src={item.image} alt={item.name} className="h-16 w-16 rounded-lg bg-gray-50 object-contain p-1 mix-blend-multiply" />
                  <div className="flex-1">
                    <p className="font-semibold">{item.name}</p>
                    <p className="text-sm text-gray-500">৳{item.price.toLocaleString()}</p>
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
              <p className="flex justify-between"><span>Total</span><b>৳{total.toLocaleString()}</b></p>
              <textarea className="input" placeholder="Delivery address" required value={address} onChange={(e) => setAddress(e.target.value)} />
              <input className="input" placeholder="Phone number" required value={phone} onChange={(e) => setPhone(e.target.value)} />
              <p className="text-xs text-gray-500">Payment: Cash on delivery</p>
              {error && <p className="text-sm text-red-600">{error}</p>}
              <button className="btn w-full" disabled={loading}>
                {user ? (loading ? 'Placing order...' : 'Place Order') : 'Login to order'}
              </button>
            </form>
          </div>
        )
      )}

      {/* Order confirmed popup */}
      {placedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
          <div className="relative w-full max-w-md animate-[pop_0.25s_ease-out] rounded-3xl bg-white p-8 text-center shadow-2xl">
            <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-green-500 text-3xl text-white">✓</span>
            </div>
            <h2 className="text-2xl font-extrabold text-gray-900">Order confirmed! 🎉</h2>
            <p className="mt-2 text-gray-500">Thank you for shopping with ShopEasy. We will deliver your order soon.</p>

            <div className="my-6 space-y-2 rounded-2xl bg-gray-50 p-4 text-left text-sm">
              <p className="flex justify-between"><span className="text-gray-500">Order ID</span><b>#{placedOrder._id.slice(-6)}</b></p>
              <p className="flex justify-between"><span className="text-gray-500">Items</span><b>{placedOrder.items.reduce((s, i) => s + i.qty, 0)}</b></p>
              <p className="flex justify-between"><span className="text-gray-500">Total</span><b>৳{placedOrder.total.toLocaleString()}</b></p>
              <p className="flex justify-between"><span className="text-gray-500">Payment</span><b>Cash on delivery</b></p>
              <p className="flex justify-between"><span className="text-gray-500">Delivery</span><b>3–5 days</b></p>
            </div>

            <div className="flex gap-3">
              <button onClick={() => navigate('/')} className="flex-1 rounded-lg border border-gray-300 py-2.5 font-medium text-gray-700 hover:bg-gray-50">
                Continue shopping
              </button>
              <button onClick={() => navigate('/orders')} className="btn flex-1 py-2.5">
                View my orders
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}


