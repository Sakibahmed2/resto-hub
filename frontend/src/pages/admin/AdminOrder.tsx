import { useState } from 'react';
import { Eye, Phone, Search, ShoppingBag } from 'lucide-react';
import api from '../../api/client';
import { useAdminData } from '../../layouts/AdminLayout';
import type { Order, OrderStatus } from '../../types';
import Pagination from '../../components/shared/Pagination';
import DetailModal from '../../components/shared/Modal';

const STATUSES: OrderStatus[] = ['Pending', 'Preparing', 'Ready', 'Completed', 'Cancelled'];
const PAGE_SIZE = 6;

export default function AdminOrdersPage() {
    const { orders, refresh } = useAdminData();
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [page, setPage] = useState(1);
    const [selectedId, setSelectedId] = useState<number | null>(null);

    const selectedOrder: Order | null =
        selectedId !== null ? orders.find((o) => o.id === selectedId) ?? null : null;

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

    const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    const updateStatus = async (id: number, status: OrderStatus) => {
        await api.patch(`/orders/${id}/status`, { status });
        refresh();
    };

    return (
        <>
            <section className="card p-6 space-y-5">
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
                                onChange={(e) => {
                                    setSearch(e.target.value);
                                    setPage(1);
                                }}
                                className="input-field py-2 pl-9"
                            />
                        </div>
                        <select
                            value={statusFilter}
                            onChange={(e) => {
                                setStatusFilter(e.target.value);
                                setPage(1);
                            }}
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
                    {paginated.map((o) => (
                        <div
                            key={o.id}
                            className="flex flex-col gap-3 rounded-xl border border-border bg-elevated p-4 text-sm sm:flex-row sm:items-center sm:justify-between"
                        >
                            <div>
                                <p className="font-semibold text-ink">
                                    <span className="font-mono text-brand">{o.orderCode}</span> • ${o.totalAmount.toFixed(2)} • {o.guestName}
                                </p>
                                <p className="mt-0.5 text-xs text-secondary">
                                    {o.items.map((i) => `${i.quantity}× ${i.menuItemName}`).join(', ')}
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                <select
                                    value={o.status}
                                    onChange={(e) => updateStatus(o.id, e.target.value as OrderStatus)}
                                    className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-ink outline-none focus:border-brand"
                                >
                                    {STATUSES.map((s) => (
                                        <option key={s} value={s}>{s}</option>
                                    ))}
                                </select>
                                <button
                                    type="button"
                                    onClick={() => setSelectedId(o.id)}
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-ink transition hover:border-brand/50 hover:text-brand cursor-pointer "
                                >
                                    <Eye className="h-3.5 w-3.5" />
                                </button>
                            </div>
                        </div>
                    ))}
                    {paginated.length === 0 && (
                        <p className="py-10 text-center text-sm text-muted">
                            No orders match your search or filter.
                        </p>
                    )}
                </div>

                <Pagination
                    currentPage={page}
                    totalItems={filtered.length}
                    pageSize={PAGE_SIZE}
                    onPageChange={setPage}
                />
            </section>

            <DetailModal
                isOpen={selectedOrder !== null}
                onClose={() => setSelectedId(null)}
                subtitle="Order Details"
                title={selectedOrder?.orderCode ?? ''}
            >
                {selectedOrder && (
                    <div className="space-y-5">
                        <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-elevated px-4 py-3">
                            <span className="text-xs font-semibold uppercase tracking-wider text-secondary">
                                Update Status
                            </span>
                            <select
                                value={selectedOrder.status}
                                onChange={(e) => updateStatus(selectedOrder.id, e.target.value as OrderStatus)}
                                className="rounded-lg border border-border bg-surface px-3 py-1.5 text-sm font-semibold text-ink outline-none focus:border-brand"
                            >
                                {STATUSES.map((s) => (
                                    <option key={s} value={s}>{s}</option>
                                ))}
                            </select>
                        </div>

                        <div className="grid gap-3.5 sm:grid-cols-2">
                            <div className="rounded-xl border border-border bg-elevated p-4">
                                <p className="text-xs uppercase tracking-wider text-muted">Guest Name</p>
                                <p className="mt-1 text-base font-bold text-ink">{selectedOrder.guestName}</p>
                            </div>
                            <div className="rounded-xl border border-border bg-elevated p-4">
                                <p className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-muted">
                                    <Phone className="h-3.5 w-3.5 text-brand" /> Phone Number
                                </p>
                                <p className="mt-1 font-mono text-base font-semibold text-ink">
                                    {selectedOrder.guestPhone}
                                </p>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-secondary">
                                <ShoppingBag className="h-4 w-4 text-brand" /> Line Items
                            </h3>

                            <div className="overflow-x-auto rounded-xl border border-border">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-elevated text-xs uppercase tracking-wider text-muted">
                                        <tr>
                                            <th className="px-4 py-3">Item</th>
                                            <th className="px-4 py-3 text-center">Qty</th>
                                            <th className="px-4 py-3 text-right">Unit Price</th>
                                            <th className="px-4 py-3 text-right">Line Total</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border/70">
                                        {selectedOrder.items.map((item) => (
                                            <tr key={item.menuItemId}>
                                                <td className="px-4 py-3 font-medium text-ink">{item.menuItemName}</td>
                                                <td className="px-4 py-3 text-center tabular-nums text-secondary">
                                                    {item.quantity}
                                                </td>
                                                <td className="px-4 py-3 text-right tabular-nums text-secondary">
                                                    ${item.unitPrice.toFixed(2)}
                                                </td>
                                                <td className="px-4 py-3 text-right font-semibold tabular-nums text-ink">
                                                    ${item.lineTotal.toFixed(2)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                    <tfoot className="bg-elevated/70">
                                        <tr>
                                            <td colSpan={3} className="px-4 py-3.5 text-right font-bold text-ink">
                                                Grand Total
                                            </td>
                                            <td className="px-4 py-3.5 text-right text-lg font-extrabold tabular-nums text-brand">
                                                ${selectedOrder.totalAmount.toFixed(2)}
                                            </td>
                                        </tr>
                                    </tfoot>
                                </table>
                            </div>
                        </div>
                    </div>
                )}
            </DetailModal>
        </>
    );
}