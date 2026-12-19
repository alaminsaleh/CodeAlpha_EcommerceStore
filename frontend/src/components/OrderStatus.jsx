export const STEPS = ['Pending', 'Confirmed', 'Shipped', 'Delivered'];

export const BADGE = {
    Pending: 'bg-yellow-100 text-yellow-800',
    Confirmed: 'bg-blue-100 text-blue-800',
    Shipped: 'bg-purple-100 text-purple-800',
    Delivered: 'bg-green-100 text-green-800',
    Cancelled: 'bg-red-100 text-red-700',
};

export function StatusBadge({ status }) {
    return <span className={`rounded-full px-3 py-0.5 text-xs font-semibold ${BADGE[status]}`}>{status}</span>;
}

// Progress line: Pending → Confirmed → Shipped → Delivered
export function StatusTracker({ status }) {
    if (status === 'Cancelled') return <p className="text-sm font-medium text-red-600">✕ This order was cancelled</p>;
    const current = STEPS.indexOf(status);

    return (
        <div className="flex items-center">
            {STEPS.map((step, i) => (
                <div key={step} className="flex flex-1 items-center last:flex-none">
                    <div className="flex flex-col items-center">
                        <div className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${i <= current ? 'bg-indigo-600 text-white' : 'bg-gray-200 text-gray-500'}`}>
                            {i < current ? '✓' : i + 1}
                        </div>
                        <span className={`mt-1 text-xs ${i <= current ? 'font-semibold text-indigo-600' : 'text-gray-400'}`}>{step}</span>
                    </div>
                    {i < STEPS.length - 1 && <div className={`mx-1 mb-5 h-1 flex-1 rounded ${i < current ? 'bg-indigo-600' : 'bg-gray-200'}`} />}
                </div>
            ))}
        </div>
    );
}