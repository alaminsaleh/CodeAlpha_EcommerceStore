import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { StatusBadge, STEPS } from '../components/OrderStatus.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import AdminTabs from '../components/AdminTabs.jsx';

const ALL = [...STEPS, 'Cancelled'];

export default function Admin() {
    const [orders, setOrders] = useState(null);
    const [filter, setFilter] = useState('');
    const [error, setError] = useState('');
    const [pending, setPending] = useState(null); // { id, status } waiting for confirmation
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        api('/orders').then(setOrders).catch((e) => setError(e.message));
    }, []);

    const changeStatus = async () => {
        const { id, status } = pending;
        setSaving(true);
        try {
            const updated = await api(`/orders/${id}/status`, { method: 'PATCH', body: { status } });
            setOrders(orders.map((o) => (o._id === id ? updated : o)));
            setError('');
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
            setPending(null);
        }
    };

    if (!orders) return error ? <p className="text-red-600">{error}</p> : <p>Loading...</p>;

    const shown = filter ? orders.filter((o) => o.status === filter) : orders;
    const count = (s) => orders.filter((o) => o.status === s).length;
    const revenue = orders.filter((o) => o.status === 'Delivered').reduce((sum, o) => sum + o.total, 0);

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold">Admin · Orders</h1>
            <AdminTabs />
            {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">⚠️ {error}</p>}

            {/* Summary */}
            <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
                <div className="rounded-2xl bg-white p-4 shadow-sm"><p className="text-xs text-gray-500">Total orders</p><p className="text-2xl font-bold">{orders.length}</p></div>
                <div className="rounded-2xl bg-white p-4 shadow-sm"><p className="text-xs text-gray-500">Pending</p><p className="text-2xl font-bold text-yellow-600">{count('Pending')}</p></div>
                <div className="rounded-2xl bg-white p-4 shadow-sm"><p className="text-xs text-gray-500">Shipped</p><p className="text-2xl font-bold text-purple-600">{count('Shipped')}</p></div>
                <div className="rounded-2xl bg-white p-4 shadow-sm"><p className="text-xs text-gray-500">Delivered</p><p className="text-2xl font-bold text-green-600">{count('Delivered')}</p></div>
                <div className="rounded-2xl bg-white p-4 shadow-sm"><p className="text-xs text-gray-500">Revenue (delivered)</p><p className="text-2xl font-bold">৳{revenue.toLocaleString()}</p></div>
            </div>

            {/* Filter */}
            <div className="flex flex-wrap gap-2">
                {['', ...ALL].map((s) => (
                    <button key={s || 'all'} onClick={() => setFilter(s)} className={`rounded-full px-4 py-1.5 text-sm ${filter === s ? 'bg-indigo-600 text-white' : 'bg-white text-gray-600'}`}>
                        {s || 'All'}
                    </button>
                ))}
            </div>

            {/* Orders table */}
            <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
                <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                        <tr>
                            <th className="p-3">Order</th>
                            <th className="p-3">Customer</th>
                            <th className="p-3">Items</th>
                            <th className="p-3">Total</th>
                            <th className="p-3">Status</th>
                            <th className="p-3">Change to</th>
                        </tr>
                    </thead>
                    <tbody>
                        {shown.map((o) => (
                            <tr key={o._id} className="border-t align-top">
                                <td className="p-3">
                                    <p className="font-semibold">#{o._id.slice(-6)}</p>
                                    <p className="text-xs text-gray-400">{new Date(o.createdAt).toLocaleString()}</p>
                                </td>
                                <td className="p-3">
                                    <p className="font-medium">{o.user?.name || 'Deleted user'}</p>
                                    <p className="text-xs text-gray-500">📞 {o.phone}</p>
                                    <p className="max-w-xs text-xs text-gray-500">📍 {o.address}</p>
                                </td>
                                <td className="p-3">
                                    {o.items.map((i, idx) => <p key={idx}>{i.name} × {i.qty}</p>)}
                                </td>
                                <td className="p-3 font-semibold">৳{o.total.toLocaleString()}</td>
                                <td className="p-3"><StatusBadge status={o.status} /></td>
                                <td className="p-3">
                                    <select
                                        className="input py-1"
                                        value={o.status}
                                        disabled={o.status === 'Cancelled'}
                                        onChange={(e) => setPending({ id: o._id, status: e.target.value })}
                                    >
                                        {ALL.map((s) => <option key={s}>{s}</option>)}
                                    </select>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {shown.length === 0 && <p className="p-6 text-center text-gray-500">No orders here.</p>}
            </div>

            <ConfirmModal
                open={!!pending}
                danger={pending?.status === 'Cancelled'}
                title={pending?.status === 'Cancelled' ? 'Cancel this order?' : `Mark as ${pending?.status}?`}
                message={
                    pending?.status === 'Cancelled'
                        ? 'The stock will be returned. This cannot be undone.'
                        : `Order #${pending?.id.slice(-6)} will be marked as ${pending?.status}. The customer will see this.`
                }
                confirmText={pending?.status === 'Cancelled' ? 'Yes, cancel' : 'Yes, update'}
                cancelText="Go back"
                loading={saving}
                onConfirm={changeStatus}
                onClose={() => setPending(null)}
            />
        </div>
    );
}


