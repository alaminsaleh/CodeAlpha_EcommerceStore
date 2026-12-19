import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';

export function Stars({ rating = 0 }) {
    const full = Math.round(rating);
    return (
        <span className="text-sm text-amber-400">
            {'★'.repeat(full)}<span className="text-gray-300">{'★'.repeat(5 - full)}</span>
            <span className="ml-1 text-xs text-gray-500">{rating.toFixed(1)}</span>
        </span>
    );
}

export default function ProductCard({ product: p }) {
    const { addToCart } = useCart();

    return (
        <div className="group flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white transition hover:-translate-y-1 hover:shadow-xl">
            <Link to={`/product/${p._id}`} className="relative block bg-gray-50">
                <img src={p.image} alt={p.name} loading="lazy" className="h-48 w-full object-contain p-4 mix-blend-multiply transition group-hover:scale-105" />
                {p.stock < 10 && p.stock > 0 && (
                    <span className="absolute left-3 top-3 rounded-full bg-orange-100 px-2 py-0.5 text-xs font-medium text-orange-700">Only {p.stock} left</span>
                )}
            </Link>

            <div className="flex flex-1 flex-col p-4">
                <p className="text-xs uppercase tracking-wide text-gray-400">{p.category}</p>
                <Link to={`/product/${p._id}`} className="mt-1 line-clamp-1 font-semibold text-gray-800 hover:text-indigo-600">{p.name}</Link>
                <Stars rating={p.rating} />
                <div className="mt-auto flex items-center justify-between pt-3">
                    <span className="text-lg font-bold text-gray-900">৳{p.price.toLocaleString()}</span>
                    <button className="btn px-3 py-1.5 text-sm" disabled={p.stock === 0} onClick={() => addToCart(p)}>
                        {p.stock === 0 ? 'Sold out' : '+ Cart'}
                    </button>
                </div>
            </div>
        </div>
    );
}