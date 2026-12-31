import { useState, type FormEvent } from 'react';
import { X, Plus, Minus, CheckCircle2, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import api, { getErrorMessage } from '../api/client';
import type { Order } from '../types';

export default function CartDrawer() {
    const { items, isOpen, setIsOpen, updateQty, clearCart, subtotal } = useCart();
    const [guestName, setGuestName] = useState('');
    const [guestPhone, setGuestPhone] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [receipt, setReceipt] = useState<Order | null>(null);

    if (!isOpen) return null;

    const handleCheckout = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);
        try {
            const payload = {
                guestName,
                guestPhone,
                diningTableId: null,
                items: items.map((i) => ({ menuItemId: i.id, quantity: i.quantity })),
            };
            const { data } = await api.post<Order>('/orders', payload);
            setReceipt(data);
            clearCart();
            setGuestName('');
            setGuestPhone('');
        } catch (err) {
            setError(getErrorMessage(err, 'Failed to place order. Check your inputs.'));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-xs">
            <div className="flex h-full w-full max-w-md flex-col border-l border-border bg-surface shadow-2xl">
                <div className="flex items-center justify-between border-b border-border px-6 py-4">
                    <div className="flex items-center gap-2.5">
                        <ShoppingBag className="h-5 w-5 text-brand" />
                        <h2 className="text-lg font-bold">Your Order</h2>
                    </div>
                    <button
                        type="button"
                        onClick={() => { setIsOpen(false); setReceipt(null); }}
                        aria-label="Close cart"
                        className="rounded-lg p-1.5 text-secondary transition hover:bg-elevated hover:text-ink cursor-pointer"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6">
                    {receipt ? (
                        <div className="rounded-2xl border border-success/30 bg-elevated p-6 text-center">
                            <CheckCircle2 className="mx-auto mb-3 h-11 w-11 text-success" />
                            <h3 className="text-xl font-bold">Order Placed!</h3>
                            <p className="mt-1 text-sm text-secondary">Save this code to track your order status:</p>
                            <div className="mt-4 rounded-xl border border-border bg-bg py-3 font-mono text-lg font-bold tracking-widest text-brand">
                                {receipt.orderCode}
                            </div>
                            <p className="mt-4 text-sm text-secondary">
                                Server-verified total: <span className="font-bold text-ink">${receipt.totalAmount.toFixed(2)}</span>
                            </p>
                        </div>
                    ) : items.length === 0 ? (
                        <div className="py-16 text-center">
                            <ShoppingBag className="mx-auto mb-3 h-10 w-10 text-muted" />
                            <p className="text-sm text-secondary">Your cart is empty.</p>
                            <p className="mt-1 text-xs text-muted">Add dishes from the menu to get started.</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {items.map((item) => (
                                <div key={item.id} className="flex items-center justify-between gap-3 rounded-xl border border-border bg-elevated p-3.5">
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-semibold text-ink">{item.name}</p>
                                        <p className="mt-0.5 text-xs text-secondary">${item.price.toFixed(2)} each</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() => updateQty(item.id, -1)}
                                            aria-label={`Decrease ${item.name} quantity`}
                                            className="rounded-lg border border-border bg-surface p-1.5 text-ink transition hover:border-brand cursor-pointer"
                                        >
                                            <Minus className="h-3.5 w-3.5" />
                                        </button>
                                        <span className="w-6 text-center text-sm font-semibold tabular-nums">{item.quantity}</span>
                                        <button
                                            type="button"
                                            onClick={() => updateQty(item.id, 1)}
                                            aria-label={`Increase ${item.name} quantity`}
                                            className="rounded-lg border border-border bg-surface p-1.5 text-ink transition hover:border-brand cursor-pointer"
                                        >
                                            <Plus className="h-3.5 w-3.5" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {!receipt && items.length > 0 && (
                    <form onSubmit={handleCheckout} className="space-y-3 border-t border-border bg-bg/50 p-6">
                        <div className="flex items-center justify-between pb-1">
                            <span className="text-sm text-secondary">Estimated Total</span>
                            <span className="text-xl font-bold text-ink tabular-nums">${subtotal.toFixed(2)}</span>
                        </div>

                        {error && <p className="alert-error text-xs">{error}</p>}

                        <input
                            type="text"
                            required
                            placeholder="Your Name"
                            value={guestName}
                            onChange={(e) => setGuestName(e.target.value)}
                            className="input-field"
                        />
                        <input
                            type="tel"
                            required
                            placeholder="Phone Number (e.g. +8801712345678)"
                            value={guestPhone}
                            onChange={(e) => setGuestPhone(e.target.value)}
                            className="input-field"
                        />
                        <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
                            {submitting ? 'Placing Order...' : 'Place Guest Order'}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}