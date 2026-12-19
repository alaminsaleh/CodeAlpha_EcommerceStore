import { Link } from 'react-router-dom';

export default function Footer() {
    return (
        <footer className="mt-16 bg-gray-900 text-gray-300">
            <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 md:grid-cols-4">
                <div>
                    <h3 className="mb-3 text-xl font-bold text-white">ShopEasy</h3>
                    <p className="text-sm text-gray-400">Quality products at fair prices, delivered to your door.</p>
                </div>
                <div>
                    <h4 className="mb-3 font-semibold text-white">Shop</h4>
                    <ul className="space-y-2 text-sm">
                        <li><Link to="/" className="hover:text-white">All products</Link></li>
                        <li><Link to="/cart" className="hover:text-white">Cart</Link></li>
                        <li><Link to="/orders" className="hover:text-white">My orders</Link></li>
                    </ul>
                </div>
                <div>
                    <h4 className="mb-3 font-semibold text-white">Help</h4>
                    <ul className="space-y-2 text-sm text-gray-400">
                        <li>Cash on delivery</li>
                        <li>Delivery in 3–5 days</li>
                        <li>7-day easy return</li>
                    </ul>
                </div>
                <div>
                    <h4 className="mb-3 font-semibold text-white">Contact</h4>
                    <ul className="space-y-2 text-sm text-gray-400">
                        <li>📍 Sylhet, Bangladesh</li>
                        <li>✉️ support@shopeasy.com</li>
                        <li>📞 +880 1700-000000</li>
                    </ul>
                </div>
            </div>
            <div className="border-t border-gray-800 py-4 text-center text-xs text-gray-500">
                © {new Date().getFullYear()} ShopEasy · Built for the CodeAlpha internship
            </div>
        </footer>
    );
}