import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const linkClass = ({ isActive }) => (isActive ? 'text-indigo-600 font-semibold' : 'text-gray-700 hover:text-indigo-600');

  return (
    <nav className="sticky top-0 z-20 border-b border-gray-100 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2 text-2xl font-extrabold text-indigo-600">
          <span className="rounded-lg bg-indigo-600 px-2 text-white">S</span>ShopEasy
        </Link>

        <div className="flex items-center gap-5 text-sm">
          <NavLink to="/" end className={linkClass}>Shop</NavLink>
          {user?.isAdmin && <NavLink to="/admin" className={linkClass}>Admin</NavLink>}

          <Link to="/cart" className="relative text-2xl" title="Cart">
            🛒
            {count > 0 && (
              <span className="absolute -right-2 -top-1 rounded-full bg-red-500 px-1.5 text-xs font-bold text-white">{count}</span>
            )}
          </Link>

          {user ? (
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 font-bold uppercase text-indigo-700" title={user.name}>
                {user.name[0]}
              </span>
              <button onClick={logout} className="text-gray-500 hover:text-red-600">Logout</button>
            </div>
          ) : (
            <>
              <Link to="/login" className="text-gray-700 hover:text-indigo-600">Login</Link>
              <Link to="/register" className="btn">Sign up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}