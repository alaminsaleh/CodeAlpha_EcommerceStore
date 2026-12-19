import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

// Simple password strength check: 0 to 4
function strength(pw) {
  let score = 0;
  if (pw.length >= 6) score++;
  if (pw.length >= 10) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/[0-9]/.test(pw) || /[^A-Za-z0-9]/.test(pw)) score++;
  return score;
}
const LEVELS = [
  { label: 'Too short', color: 'bg-gray-300' },
  { label: 'Weak', color: 'bg-red-500' },
  { label: 'Okay', color: 'bg-orange-400' },
  { label: 'Good', color: 'bg-yellow-400' },
  { label: 'Strong', color: 'bg-green-500' },
];

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [showPw, setShowPw] = useState(false);
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const score = strength(form.password);
  const mismatch = form.confirm && form.confirm !== form.password;

  const submit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) return setError('Passwords do not match');
    if (!agree) return setError('Please accept the terms');
    setError('');
    setLoading(true);
    try {
      const { name, email, password } = form;
      login(await api('/auth/register', { method: 'POST', body: { name, email, password } }));
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl md:grid-cols-2">
      {/* Left: colourful welcome panel */}
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 p-10 text-white md:flex md:flex-col md:justify-center md:gap-10">
        <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10" />
        <div className="absolute -bottom-20 -left-10 h-64 w-64 rounded-full bg-white/10" />

        <div className="relative">
          <h2 className="text-4xl font-extrabold leading-tight">Join ShopEasy today 🎉</h2>
          <p className="mt-3 text-indigo-100">Create a free account and start shopping in less than a minute.</p>
        </div>

        <ul className="relative space-y-3">
          {[
            ['🚚', 'Fast delivery', 'Get your order in 3–5 days'],
            ['💵', 'Cash on delivery', 'Pay when the product arrives'],
            ['📦', 'Track orders', 'See all your orders in one place'],
          ].map(([icon, title, text]) => (
            <li key={title} className="flex items-center gap-4 rounded-2xl bg-white/10 p-3 backdrop-blur">
              <span className="text-2xl">{icon}</span>
              <div>
                <p className="font-semibold">{title}</p>
                <p className="text-sm text-indigo-100">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Right: the form */}
      <form onSubmit={submit} className="space-y-3 p-8 md:px-10 md:py-8">
        <div className="mb-2">
          <h1 className="text-3xl font-extrabold text-gray-900">Create account</h1>
          <p className="mt-1 text-sm text-gray-500">
            Already have one? <Link to="/login" className="font-semibold text-indigo-600 hover:underline">Log in</Link>
          </p>
        </div>

        <Field icon="👤" label="Full name">
          <input className="input pl-10" placeholder="Your name" required value={form.name} onChange={set('name')} />
        </Field>

        <Field icon="✉️" label="Email">
          <input className="input pl-10" type="email" placeholder="you@example.com" required value={form.email} onChange={set('email')} />
        </Field>

        <Field icon="🔒" label="Password">
          <input
            className="input pl-10 pr-16"
            type={showPw ? 'text' : 'password'}
            placeholder="At least 6 characters"
            required
            minLength={6}
            value={form.password}
            onChange={set('password')}
          />
          <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-indigo-600">
            {showPw ? 'Hide' : 'Show'}
          </button>
        </Field>

        {/* Strength bar (always takes the same space, so the card doesn't jump) */}
        <div className="h-6">
          <div className="flex gap-1">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className={`h-1.5 flex-1 rounded-full transition ${form.password && i <= score ? LEVELS[score].color : 'bg-gray-200'}`} />
            ))}
          </div>
          <p className="mt-1 text-xs text-gray-500">
            {form.password ? `Strength: ${LEVELS[score].label}` : 'Use 6+ characters with letters and numbers'}
          </p>
        </div>

        <Field icon="✅" label="Confirm password">
          <input
            className={`input pl-10 ${mismatch ? 'border-red-400 bg-red-50' : ''}`}
            type={showPw ? 'text' : 'password'}
            placeholder="Type it again"
            required
            value={form.confirm}
            onChange={set('confirm')}
          />
          {mismatch && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-red-500">Doesn't match</span>}
        </Field>

        <label className="flex items-start gap-2 pt-1 text-sm text-gray-600">
          <input type="checkbox" className="mt-1 accent-indigo-600" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
          I agree to the Terms of Service and Privacy Policy
        </label>

        {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">⚠️ {error}</p>}

        <button className="btn flex w-full items-center justify-center gap-2 py-3 text-base" disabled={loading}>
          {loading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />}
          {loading ? 'Creating account...' : 'Create account'}
        </button>
      </form>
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