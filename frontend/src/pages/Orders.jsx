import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { StatusBadge, StatusTracker } from '../components/OrderStatus.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';

export default function Orders() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');
  const [cancelId, setCancelId] = useState(null); // order waiting for confirmation
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api('/orders/mine').then(setOrders).catch((e) => setError(e.message));
  }, []);

  const cancel = async () => {
    setSaving(true);
    try {
      const updated = await api(`/orders/${cancelId}/cancel`, { method: 'PATCH' });
      setOrders(orders.map((o) => (o._id === cancelId ? updated : o)));
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
      setCancelId(null);
    }
  };

  if (!orders) return error ? <p className="text-red-600">{error}</p> : <p>Loading...</p>;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">My Orders</h1>
      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">⚠️ {error}</p>}
      {orders.length === 0 && <p className="text-gray-500">You have no orders yet.</p>}

      {orders.map((o) => (
        <div key={o._id} className="space-y-4 rounded-2xl bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-sm text-gray-500">
            <span>Order #{o._id.slice(-6)} · {new Date(o.createdAt).toLocaleString()}</span>
            <StatusBadge status={o.status} />
          </div>

          <StatusTracker status={o.status} />

          <div className="border-t pt-3">
            {o.items.map((i, idx) => (
              <p key={idx} className="text-sm">{i.name} × {i.qty} = ৳{(i.price * i.qty).toLocaleString()}</p>
            ))}
          </div>

          <div className="flex items-center justify-between">
            <p className="font-bold">Total: ৳{o.total.toLocaleString()}</p>
            {o.status === 'Pending' && (
              <button onClick={() => setCancelId(o._id)} className="text-sm text-red-600 hover:underline">Cancel order</button>
            )}
          </div>
        </div>
      ))}

      <ConfirmModal
        open={!!cancelId}
        danger
        title="Cancel this order?"
        message="You can't undo this. You will need to order again."
        confirmText="Yes, cancel"
        cancelText="Keep order"
        loading={saving}
        onConfirm={cancel}
        onClose={() => setCancelId(null)}
      />
    </div>
  );
}