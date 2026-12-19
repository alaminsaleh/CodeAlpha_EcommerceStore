import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

// 3D slider: the middle card is in front, the side cards are turned and pushed back
export default function HeroSlider({ items }) {
    const [active, setActive] = useState(0);
    const n = items.length;

    // Move to the next card every 3 seconds
    useEffect(() => {
        if (n < 2) return;
        const timer = setInterval(() => setActive((a) => (a + 1) % n), 3000);
        return () => clearInterval(timer);
    }, [n]);

    if (n === 0) return null;

    const styleFor = (i) => {
        const offset = (i - active + n) % n;
        if (offset === 0) return { transform: 'translateX(0) translateZ(0) rotateY(0deg) scale(1)', zIndex: 3, opacity: 1 };
        if (offset === 1) return { transform: 'translateX(55%) translateZ(-120px) rotateY(-35deg) scale(0.85)', zIndex: 2, opacity: 0.8 };
        if (offset === n - 1) return { transform: 'translateX(-55%) translateZ(-120px) rotateY(35deg) scale(0.85)', zIndex: 2, opacity: 0.8 };
        return { transform: 'translateX(0) translateZ(-250px) scale(0.7)', zIndex: 1, opacity: 0 };
    };

    return (
        <div className="relative h-72 w-full" style={{ perspective: '1000px' }}>
            <div className="relative h-full w-full" style={{ transformStyle: 'preserve-3d' }}>
                {items.map((p, i) => (
                    <Link
                        key={p._id}
                        to={`/product/${p._id}`}
                        onClick={(e) => { if (i !== active) { e.preventDefault(); setActive(i); } }}
                        className="absolute inset-0 m-auto flex h-64 w-52 flex-col rounded-2xl bg-white p-3 shadow-2xl transition-all duration-700 ease-out"
                        style={styleFor(i)}
                    >
                        <img src={p.image} alt={p.name} className="h-40 w-full rounded-xl bg-gray-50 object-contain p-2" />
                        <p className="mt-2 line-clamp-1 text-sm font-semibold text-gray-800">{p.name}</p>
                        <p className="font-bold text-indigo-600">৳{p.price.toLocaleString()}</p>
                    </Link>
                ))}
            </div>

            {/* Dots */}
            <div className="absolute -bottom-2 left-0 right-0 flex justify-center gap-2">
                {items.map((_, i) => (
                    <button
                        key={i}
                        onClick={() => setActive(i)}
                        className={`h-2 rounded-full transition-all ${i === active ? 'w-6 bg-white' : 'w-2 bg-white/50'}`}
                    />
                ))}
            </div>
        </div>
    );
}