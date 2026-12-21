import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await api('/auth/login', { method: 'POST', body: form });
      login(data);
      navigate(data.user.isAdmin ? '/admin' : '/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl md:grid-cols-2">
      {/* Left: the form */}
      <form onSubmit={submit} className="flex flex-col justify-center space-y-4 p-8 md:p-12">
        <div className="mb-2">
          <p className="text-sm font-semibold uppercase tracking-widest text-indigo-600">Welcome back 👋</p>
          <h1 className="mt-1 text-3xl font-extrabold text-gray-900">Log in to ShopEasy</h1>
          <p className="mt-2 text-sm text-gray-500">Pick up right where you left off. Your cart is waiting.</p>
        </div>

        <Field icon="✉️" label="Email">
          <input className="input pl-10" type="email" placeholder="you@example.com" required autoFocus value={form.email} onChange={set('email')} />
        </Field>

        <Field icon="🔒" label="Password">
          <input
            className="input pl-10 pr-16"
            type={showPw ? 'text' : 'password'}
            placeholder="Your password"
            required
            value={form.password}
            onChange={set('password')}
          />
          <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-indigo-600">
            {showPw ? 'Hide' : 'Show'}
          </button>
        </Field>

        {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">⚠️ {error}</p>}

        <button className="btn flex w-full items-center justify-center gap-2 py-3 text-base" disabled={loading}>
          {loading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />}
          {loading ? 'Logging in...' : 'Log in →'}
        </button>

        <div className="flex items-center gap-3 text-xs text-gray-400">
          <span className="h-px flex-1 bg-gray-200" /> New to ShopEasy? <span className="h-px flex-1 bg-gray-200" />
        </div>

        <Link to="/register" className="block rounded-lg border-2 border-indigo-100 py-2.5 text-center font-semibold text-indigo-600 transition hover:border-indigo-600 hover:bg-indigo-50">
          Create a free account
        </Link>
      </form>

      {/* Right: colourful panel */}
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-purple-600 via-indigo-600 to-blue-500 p-10 text-white md:flex md:flex-col md:justify-center md:gap-8">
        <div className="absolute -left-16 -top-16 h-56 w-56 rounded-full bg-white/10" />
        <div className="absolute -bottom-24 -right-10 h-72 w-72 rounded-full bg-white/10" />

        <div className="relative">
          <h2 className="text-4xl font-extrabold leading-tight">Shopping made easy 🛍️</h2>
          <p className="mt-3 text-indigo-100">Beauty, groceries, furniture and more, delivered to your door.</p>
        </div>

        {/* Stats */}
        <div className="relative grid grid-cols-3 gap-3 text-center">
          {[
            ['30+', 'Products'],
            ['3–5', 'Days delivery'],
            ['100%', 'Cash on delivery'],
          ].map(([num, text]) => (
            <div key={text} className="rounded-2xl bg-white/10 p-3 backdrop-blur">
              <p className="text-2xl font-extrabold">{num}</p>
              <p className="text-xs text-indigo-100">{text}</p>
            </div>
          ))}
        </div>

        {/* Review card */}
        <div className="relative rounded-2xl bg-white/15 p-5 backdrop-blur">
          <p className="text-amber-300">★★★★★</p>
          <p className="mt-2 text-sm leading-relaxed">"Ordering was super simple and I could track my order at every step. Loved it!"</p>
          <div className="mt-4 flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white font-bold text-indigo-600">R</span>
            <div>
              <p className="text-sm font-semibold">Rahim</p>
              <p className="text-xs text-indigo-100">Sample review</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Label + input with an icon on the left
function Field({ icon, label, children }) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-gray-700">{label}</label>
      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2">{icon}</span>
        {children}
      </div>
    </div>
  );
}