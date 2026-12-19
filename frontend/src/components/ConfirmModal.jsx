import { useEffect } from 'react';

// A nice popup instead of window.confirm()
export default function ConfirmModal({ open, title, message, confirmText = 'Yes', cancelText = 'No', danger, loading, onConfirm, onClose }) {
    // Close with the Escape key
    useEffect(() => {
        if (!open) return;
        const onKey = (e) => e.key === 'Escape' && onClose();
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [open, onClose]);

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Dark background, click to close */}
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

            <div className="relative w-full max-w-sm animate-[pop_0.2s_ease-out] rounded-2xl bg-white p-6 text-center shadow-2xl">
                <div className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full text-2xl ${danger ? 'bg-red-100' : 'bg-indigo-100'}`}>
                    {danger ? '⚠️' : '❓'}
                </div>
                <h3 className="text-lg font-bold text-gray-900">{title}</h3>
                {message && <p className="mt-2 text-sm text-gray-500">{message}</p>}

                <div className="mt-6 flex gap-3">
                    <button onClick={onClose} disabled={loading} className="flex-1 rounded-lg border border-gray-300 py-2 font-medium text-gray-700 hover:bg-gray-50">
                        {cancelText}
                    </button>
                    <button
                        onClick={onConfirm}
                        disabled={loading}
                        className={`flex-1 rounded-lg py-2 font-medium text-white disabled:opacity-60 ${danger ? 'bg-red-600 hover:bg-red-700' : 'bg-indigo-600 hover:bg-indigo-700'}`}
                    >
                        {loading ? 'Please wait...' : confirmText}
                    </button>
                </div>
            </div>
        </div>
    );
}