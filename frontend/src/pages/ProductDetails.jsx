import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useCart } from '../context/CartContext.jsx';
import { Stars } from '../components/ProductCard.jsx';

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [photo, setPhoto] = useState('');
  const [qty, setQty] = useState(1);
  const [error, setError] = useState('');

  useEffect(() => {
    api(`/products/${id}`)
      .then((p) => { setProduct(p); setPhoto(p.images?.[0] || p.image); })
      .catch((e) => setError(e.message));
  }, [id]);

  if (error) return <p className="text-red-600">{error}</p>;
  if (!product) return <div className="h-96 animate-pulse rounded-2xl bg-gray-200" />;

  const photos = product.images?.length ? product.images : [product.image];

  return (
    <div>
      <Link to="/" className="mb-4 inline-block text-sm text-gray-500 hover:text-indigo-600">← Back to shop</Link>
      <div className="grid gap-10 rounded-3xl bg-white p-6 shadow-sm md:grid-cols-2 md:p-10">
        <div>
          <div className="flex h-96 items-center justify-center rounded-2xl bg-gray-50">
            <img src={photo} alt={product.name} className="max-h-full object-contain p-6 mix-blend-multiply" />
          </div>
          {photos.length > 1 && (
            <div className="mt-3 flex gap-2">
              {photos.map((src) => (
                <button key={src} onClick={() => setPhoto(src)} className={`h-16 w-16 rounded-lg border-2 bg-gray-50 ${photo === src ? 'border-indigo-600' : 'border-transparent'}`}>
                  <img src={src} alt="" className="h-full w-full object-contain p-1 mix-blend-multiply" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <p className="text-sm uppercase tracking-wide text-gray-400">{product.category}{product.brand && ` · ${product.brand}`}</p>
          <h1 className="mt-1 text-3xl font-extrabold text-gray-900">{product.name}</h1>
          <div className="mt-2"><Stars rating={product.rating} /></div>
          <p className="my-5 text-3xl font-bold text-indigo-600">৳{product.price.toLocaleString()}</p>
          <p className="mb-6 leading-relaxed text-gray-600">{product.description}</p>
          <p className={`mb-6 text-sm font-medium ${product.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
            {product.stock > 0 ? `✓ In stock (${product.stock} available)` : 'Out of stock'}
          </p>

          {product.stock > 0 && (
            <div className="flex items-center gap-3">
              <div className="flex items-center rounded-lg border">
                <button className="px-3 py-2" onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
                <span className="w-10 text-center">{qty}</span>
                <button className="px-3 py-2" onClick={() => setQty(Math.min(product.stock, qty + 1))}>+</button>
              </div>
              <button className="btn flex-1 py-3" onClick={() => { addToCart(product, qty); navigate('/cart'); }}>
                Add to Cart
              </button>
            </div>
          )}

          <div className="mt-8 grid grid-cols-3 gap-3 text-center text-xs text-gray-500">
            <div className="rounded-lg bg-gray-50 p-3">🚚<br />Fast delivery</div>
            <div className="rounded-lg bg-gray-50 p-3">💵<br />Cash on delivery</div>
            <div className="rounded-lg bg-gray-50 p-3">↩️<br />7-day return</div>
          </div>
        </div>
      </div>
    </div>
  );
}