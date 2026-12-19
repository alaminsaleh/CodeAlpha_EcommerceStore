import { useEffect, useState } from 'react';
import { api } from '../api.js';
import AdminTabs from '../components/AdminTabs.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';

const EMPTY = { name: '', price: '', stock: '', category: '', brand: '', image: '', description: '' };

export default function AdminProducts() {
    const [products, setProducts] = useState(null);
    const [search, setSearch] = useState('');
    const [form, setForm] = useState(null); // null = form closed
    const [editId, setEditId] = useState(null); // null = adding new
    const [deleteId, setDeleteId] = useState(null);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [formError, setFormError] = useState('');

    useEffect(() => {
        api('/products').then(setProducts).catch((e) => setError(e.message));
    }, []);

    // Categories already used (shown as suggestions; type a new one to add it)
    const categories = [...new Set((products || []).map((p) => p.category))].sort();

    const openAdd = () => { setForm(EMPTY); setEditId(null); setFormError(''); };
    const openEdit = (p) => {
        setForm({ name: p.name, price: p.price, stock: p.stock, category: p.category, brand: p.brand || '', image: p.image, description: p.description || '' });
        setEditId(p._id);
        setFormError('');
    };
    const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

    const save = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            if (editId) {
                const updated = await api(`/products/${editId}`, { method: 'PUT', body: form });
                setProducts(products.map((p) => (p._id === editId ? updated : p)));
            } else {
                const created = await api('/products', { method: 'POST', body: form });
                setProducts([created, ...products]);
            }
            setForm(null);
        } catch (err) {
            setFormError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const remove = async () => {
        setSaving(true);
        try {
            await api(`/products/${deleteId}`, { method: 'DELETE' });
            setProducts(products.filter((p) => p._id !== deleteId));
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
            setDeleteId(null);
        }
    };

    if (!products) return error ? <p className="text-red-600">{error}</p> : <p>Loading...</p>;

    const shown = products.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold">Admin · Products</h1>
            <AdminTabs />
            {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">⚠️ {error}</p>}

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <input className="input sm:w-72" placeholder="🔍 Search products..." value={search} onChange={(e) => setSearch(e.target.value)} />
                <button onClick={openAdd} className="btn">+ Add product</button>
            </div>

            <p className="text-sm text-gray-500">{products.length} products · {categories.length} categories</p>

            {/* Products table */}
            <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
                <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                        <tr>
                            <th className="p-3">Product</th>
                            <th className="p-3">Category</th>
                            <th className="p-3">Price</th>
                            <th className="p-3">Stock</th>
                            <th className="p-3 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {shown.map((p) => (
                            <tr key={p._id} className="border-t">
                                <td className="p-3">
                                    <div className="flex items-center gap-3">
                                        <img src={p.image} alt="" className="h-12 w-12 rounded-lg bg-gray-50 object-contain p-1" />
                                        <span className="font-medium">{p.name}</span>
                                    </div>
                                </td>
                                <td className="p-3 capitalize">{p.category}</td>
                                <td className="p-3 font-semibold">৳{p.price.toLocaleString()}</td>
                                <td className="p-3">
                                    <span className={p.stock === 0 ? 'font-semibold text-red-600' : p.stock < 10 ? 'text-orange-600' : ''}>
                                        {p.stock === 0 ? 'Out of stock' : p.stock}
                                    </span>
                                </td>
                                <td className="p-3 text-right">
                                    <button onClick={() => openEdit(p)} className="mr-3 text-indigo-600 hover:underline">Edit</button>
                                    <button onClick={() => setDeleteId(p._id)} className="text-red-600 hover:underline">Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {shown.length === 0 && <p className="p-6 text-center text-gray-500">No products found.</p>}
            </div>

            {/* Add / Edit form popup */}
            {form && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setForm(null)} />
                    <form onSubmit={save} className="relative max-h-[90vh] w-full max-w-lg animate-[pop_0.2s_ease-out] space-y-3 overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-bold">{editId ? 'Edit product' : 'Add new product'}</h2>
                            <button type="button" onClick={() => setForm(null)} className="text-2xl text-gray-400 hover:text-gray-600">×</button>
                        </div>

                        <label className="block text-sm font-medium">Name
                            <input className="input mt-1" required value={form.name} onChange={set('name')} placeholder="e.g. Cotton T-Shirt" />
                        </label>

                        <div className="grid grid-cols-2 gap-3">
                            <label className="block text-sm font-medium">Price (৳)
                                <input className="input mt-1" type="number" min="1" required value={form.price} onChange={set('price')} />
                            </label>
                            <label className="block text-sm font-medium">Stock
                                <input className="input mt-1" type="number" min="0" required value={form.stock} onChange={set('stock')} />
                            </label>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <label className="block text-sm font-medium">Category
                                <input className="input mt-1" list="category-list" required value={form.category} onChange={set('category')} placeholder="Pick or type new" />
                                <datalist id="category-list">
                                    {categories.map((c) => <option key={c} value={c} />)}
                                </datalist>
                            </label>
                            <label className="block text-sm font-medium">Brand
                                <input className="input mt-1" value={form.brand} onChange={set('brand')} placeholder="Optional" />
                            </label>
                        </div>
                        <p className="-mt-1 text-xs text-gray-500">Type a new name in Category to create a new category.</p>

                        <label className="block text-sm font-medium">Image link
                            <input className="input mt-1" type="url" required value={form.image} onChange={set('image')} placeholder="https://..." />
                        </label>
                        {form.image && <img src={form.image} alt="Preview" className="h-32 w-full rounded-lg bg-gray-50 object-contain" />}

                        <label className="block text-sm font-medium">Description
                            <textarea className="input mt-1" rows={3} value={form.description} onChange={set('description')} />
                        </label>

                        {formError && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">⚠️ {formError}</p>}

                        <div className="flex gap-3 pt-2">
                            <button type="button" onClick={() => setForm(null)} className="flex-1 rounded-lg border border-gray-300 py-2 font-medium">Cancel</button>
                            <button className="btn flex-1" disabled={saving}>{saving ? 'Saving...' : editId ? 'Save changes' : 'Add product'}</button>
                        </div>
                    </form>
                </div>
            )}

            <ConfirmModal
                open={!!deleteId}
                danger
                title="Delete this product?"
                message="It will be removed from the shop. Old orders will still show it."
                confirmText="Yes, delete"
                cancelText="Go back"
                loading={saving}
                onConfirm={remove}
                onClose={() => setDeleteId(null)}
            />
        </div>
    );
}