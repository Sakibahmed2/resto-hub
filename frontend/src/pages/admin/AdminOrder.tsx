import { useState } from 'react';
import { Search } from 'lucide-react';
import api from '../../api/client';
import { useAdminData } from '../../layouts/AdminLayout';
import type { OrderStatus } from '../../types';

const STATUSES: OrderStatus[] = ['Pending', 'Preparing', 'Ready', 'Completed', 'Cancelled'];

export default function AdminOrdersPage() {
    const { orders, refresh } = useAdminData();
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');

    const filtered = orders.filter((o) => {
        const matchesStatus = statusFilter === 'All' || o.status === statusFilter;
        const term = search.trim().toLowerCase();
        const matchesSearch =
            !term ||
            o.orderCode.toLowerCase().includes(term) ||
            o.guestName.toLowerCase().includes(term) ||
            o.guestPhone.toLowerCase().includes(term);
        return matchesStatus && matchesSearch;
    });

    const updateStatus = async (id: number, status: OrderStatus) => {
        await api.patch(`/orders/${id}/status`, { status });
        refresh();
    };

    return (
        <section className="card p-6 space-y-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <h2 className="text-lg font-bold">
                    All Orders ({filtered.length} / {orders.length})
                </h2>

                <div className="flex flex-col gap-2 sm:flex-row">
                    <div className="relative sm:w-64">
                        <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted" />
                        <input
                            type="text"
                            placeholder="Search order code, name, phone..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="input-field py-2 pl-9"
                        />
                    </div>
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="input-field py-2 sm:w-40"
                    >
                        <option value="All">All Statuses</option>
                        {STATUSES.map((s) => (
                            <option key={s} value={s}>{s}</option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="space-y-3">
                {filtered.map((o) => (
                    <div key={o.id} className="flex flex-col gap-3 rounded-xl border border-border bg-elevated p-4 text-sm sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <p className="font-semibold text-ink">
                                <span className="font-mono text-brand">{o.orderCode}</span> • ${o.totalAmount.toFixed(2)} • {o.guestName}
                            </p>
                            <p className="mt-0.5 text-xs text-secondary">
                                {o.items.map((i) => `${i.quantity}× ${i.menuItemName}`).join(', ')}
                            </p>
                        </div>
                        <select
                            value={o.status}
                            onChange={(e) => updateStatus(o.id, e.target.value as OrderStatus)}
                            className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-ink outline-none focus:border-brand"
                        >
                            {STATUSES.map((s) => (
                                <option key={s} value={s}>{s}</option>
                            ))}
                        </select>
                    </div>
                ))}
                {filtered.length === 0 && (
                    <p className="py-10 text-center text-sm text-muted">No orders match your search or filter.</p>
                )}
            </div>
        </section>
    );
}