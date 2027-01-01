import { useState } from 'react';
import { Search } from 'lucide-react';
import api from '../../api/client';
import { useAdminData } from '../../layouts/AdminLayout';
import type { ReservationStatus } from '../../types';

const STATUSES: ReservationStatus[] = ['Pending', 'Confirmed', 'Seated', 'Completed', 'Cancelled'];

export default function AdminReservationsPage() {
    const { reservations, refresh } = useAdminData();
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');

    const filtered = reservations.filter((r) => {
        const matchesStatus = statusFilter === 'All' || r.status === statusFilter;
        const term = search.trim().toLowerCase();
        const matchesSearch =
            !term ||
            r.bookingCode.toLowerCase().includes(term) ||
            r.guestName.toLowerCase().includes(term) ||
            r.guestPhone.toLowerCase().includes(term) ||
            r.tableNumber.toLowerCase().includes(term);
        return matchesStatus && matchesSearch;
    });

    const updateStatus = async (id: number, status: ReservationStatus) => {
        await api.patch(`/reservations/${id}/status`, { status });
        refresh();
    };

    return (
        <section className="card p-6 space-y-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <h2 className="text-lg font-bold">
                    All Reservations ({filtered.length} / {reservations.length})
                </h2>

                <div className="flex flex-col gap-2 sm:flex-row">
                    <div className="relative sm:w-64">
                        <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted" />
                        <input
                            type="text"
                            placeholder="Search code, name, phone, table..."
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
                {filtered.map((r) => (
                    <div key={r.id} className="flex flex-col gap-3 rounded-xl border border-border bg-elevated p-4 text-sm sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <p className="font-semibold text-ink">
                                <span className="font-mono text-brand">{r.bookingCode}</span> • {r.guestName} ({r.guestPhone})
                            </p>
                            <p className="mt-0.5 text-xs text-secondary">
                                Table {r.tableNumber} • {r.partySize} guests • {r.reservationDate} at {r.timeSlot}
                            </p>
                        </div>
                        <select
                            value={r.status}
                            onChange={(e) => updateStatus(r.id, e.target.value as ReservationStatus)}
                            className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-ink outline-none focus:border-brand"
                        >
                            {STATUSES.map((s) => (
                                <option key={s} value={s}>{s}</option>
                            ))}
                        </select>
                    </div>
                ))}
                {filtered.length === 0 && (
                    <p className="py-10 text-center text-sm text-muted">No reservations match your search or filter.</p>
                )}
            </div>
        </section>
    );
}