import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { useAuth } from './AuthContext.jsx';

const CartContext = createContext();

const read = (key) => JSON.parse(localStorage.getItem(key) || '[]');

// Each account has its own cart: "cart_<userId>". Logged-out visitors use "cart_guest".
export function CartProvider({ children }) {
  const { user } = useAuth();
  const key = user ? `cart_${user._id}` : 'cart_guest';
  const [cart, setCart] = useState(() => read(key));
  const loadedKey = useRef(key);

  // When the user logs in, logs out or switches account, load that account's cart
  useEffect(() => {
    let items = read(key);
    if (user) {
      // Items added before logging in move into this account's cart
      const guest = read('cart_guest');
      guest.forEach((g) => {
        const found = items.find((i) => i._id === g._id);
        if (found) found.qty += g.qty;
        else items.push(g);
      });
      localStorage.removeItem('cart_guest');
    }
    loadedKey.current = key;
    setCart(items);
  }, [key]);

  // Save the cart under the right account
  useEffect(() => {
    if (loadedKey.current === key) localStorage.setItem(key, JSON.stringify(cart));
  }, [cart, key]);

  const addToCart = (product, qty = 1) => {
    setCart((prev) => {
      const found = prev.find((i) => i._id === product._id);
      if (found) return prev.map((i) => (i._id === product._id ? { ...i, qty: i.qty + qty } : i));
      return [...prev, { _id: product._id, name: product.name, price: product.price, image: product.image, qty }];
    });
  };

  const changeQty = (id, qty) => {
    if (qty < 1) return removeFromCart(id);
    setCart((prev) => prev.map((i) => (i._id === id ? { ...i, qty } : i)));
  };

  const removeFromCart = (id) => setCart((prev) => prev.filter((i) => i._id !== id));
  const clearCart = () => setCart([]);

  const count = cart.reduce((sum, i) => sum + i.qty, 0);
  const total = cart.reduce((sum, i) => sum + i.qty * i.price, 0);

  return (
    <CartContext.Provider value={{ cart, addToCart, changeQty, removeFromCart, clearCart, count, total }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);


