import { NavLink } from 'react-router-dom';

const tab = ({ isActive }) =>
    `rounded-lg px-4 py-2 text-sm font-medium ${isActive ? 'bg-indigo-600 text-white' : 'bg-white text-gray-600 hover:bg-indigo-50'}`;

export default function AdminTabs() {
    return (
        <div className="flex gap-2">
            <NavLink to="/admin" end className={tab}>📦 Orders</NavLink>
            <NavLink to="/admin/products" className={tab}>🛍️ Products</NavLink>
        </div>
    );
}