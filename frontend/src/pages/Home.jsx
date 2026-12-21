import { useEffect, useState } from 'react';
import { api } from '../api.js';
import ProductCard from '../components/ProductCard.jsx';
import HeroSlider from '../components/HeroSlider.jsx';

const PAGE_SIZE = 8; // how many products to show at a time

export default function Home() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [featured, setFeatured] = useState([]);
  const [visible, setVisible] = useState(PAGE_SIZE);

  useEffect(() => {
    api('/products/categories').then(setCategories).catch(() => { });
    // 4 top-rated products for the slider
    api('/products')
      .then((all) => setFeatured([...all].sort((a, b) => b.rating - a.rating).slice(0, 4)))
      .catch(() => { });
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(true);
      setVisible(PAGE_SIZE); // start again from the first 8 when the filter changes
      const q = new URLSearchParams({ search, category }).toString();
      api(`/products?${q}`)
        .then(setProducts)
        .catch((e) => setError(e.message))
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(timer);
  }, [search, category]);

  return (
    <div>
      {/* Hero banner */}
      <section className="mb-10 grid items-center gap-8 overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 to-purple-600 px-8 py-12 text-white md:grid-cols-2 md:px-12">
        <div>
          <p className="mb-2 text-sm font-medium uppercase tracking-widest text-indigo-200">New season sale</p>
          <h1 className="max-w-lg text-4xl font-extrabold leading-tight md:text-5xl">Everything you need, in one place.</h1>
          <p className="mt-3 max-w-md text-indigo-100">Beauty, groceries, home and more. Cash on delivery all over Bangladesh.</p>
          <a href="#products" className="mt-6 inline-block rounded-lg bg-white px-6 py-3 font-semibold text-indigo-700 hover:bg-indigo-50">Shop now</a>
        </div>
        <HeroSlider items={featured} />
      </section>

      {/* Search + categories */}
      <div id="products" className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <h2 className="text-2xl font-bold">Products</h2>
        <input className="input md:w-80" placeholder="🔍 Search products..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      <div className="mb-8 flex flex-wrap gap-2">
        {['', ...categories].map((c) => (
          <button
            key={c || 'all'}
            onClick={() => setCategory(c)}
            className={`rounded-full px-4 py-1.5 text-sm capitalize transition ${category === c ? 'bg-indigo-600 text-white' : 'bg-white text-gray-600 hover:bg-indigo-50'
              }`}
          >
            {c || 'All'}
          </button>
        ))}
      </div>

      {error && <p className="text-red-600">{error}</p>}
      {loading ? (
        <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-72 animate-pulse rounded-2xl bg-gray-200" />)}
        </div>
      ) : products.length === 0 ? (
        <p className="py-10 text-center text-gray-500">No products found.</p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
            {products.slice(0, visible).map((p) => <ProductCard key={p._id} product={p} />)}
          </div>

          {/* See more / See less */}
          <div className="mt-10 flex flex-col items-center gap-2">
            <p className="text-sm text-gray-500">
              Showing {Math.min(visible, products.length)} of {products.length} products
            </p>
            {visible < products.length ? (
              <button onClick={() => setVisible(visible + PAGE_SIZE)} className="btn px-8 py-3">
                See more ↓
              </button>
            ) : (
              products.length > PAGE_SIZE && (
                <button
                  onClick={() => { setVisible(PAGE_SIZE); document.getElementById('products').scrollIntoView({ behavior: 'smooth' }); }}
                  className="rounded-lg border border-indigo-600 px-8 py-3 font-medium text-indigo-600 hover:bg-indigo-50"
                >
                  See less ↑
                </button>
              )
            )}
          </div>
        </>
      )}
    </div>
  );
}





