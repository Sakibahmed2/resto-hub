import { useState } from 'react';
import { CalendarDays, Clock, Eye, Phone, Search, Users } from 'lucide-react';
import api from '../../api/client';
import { useAdminData } from '../../layouts/AdminLayout';
import type { Reservation, ReservationStatus } from '../../types';
import Pagination from '../../components/shared/Pagination';
import DetailModal from '../../components/shared/Modal';

const STATUSES: ReservationStatus[] = ['Pending', 'Confirmed', 'Seated', 'Completed', 'Cancelled'];
const PAGE_SIZE = 6;

export default function AdminReservationsPage() {
    const { reservations, refresh } = useAdminData();
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [page, setPage] = useState(1);
    const [selectedId, setSelectedId] = useState<number | null>(null);

    const selectedReservation: Reservation | null =
        selectedId !== null ? reservations.find((r) => r.id === selectedId) ?? null : null;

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

    const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    const updateStatus = async (id: number, status: ReservationStatus) => {
        await api.patch(`/reservations/${id}/status`, { status });
        refresh();
    };

    return (
        <>
            <section className="card p-6 space-y-5">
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
                    {paginated.map((r) => (
                        <div
                            key={r.id}
                            className="flex flex-col gap-3 rounded-xl border border-border bg-elevated p-4 text-sm sm:flex-row sm:items-center sm:justify-between"
                        >
                            <div>
                                <p className="font-semibold text-ink">
                                    <span className="font-mono text-brand">{r.bookingCode}</span> • {r.guestName} ({r.guestPhone})
                                </p>
                                <p className="mt-0.5 text-xs text-secondary">
                                    Table {r.tableNumber} • {r.partySize} guests • {r.reservationDate} at {r.timeSlot}
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                <select
                                    value={r.status}
                                    onChange={(e) => updateStatus(r.id, e.target.value as ReservationStatus)}
                                    className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-ink outline-none focus:border-brand"
                                >
                                    {STATUSES.map((s) => (
                                        <option key={s} value={s}>{s}</option>
                                    ))}
                                </select>
                                <button
                                    type="button"
                                    onClick={() => setSelectedId(r.id)}
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-ink transition hover:border-brand/50 hover:text-brand cursor-pointer"
                                >
                                    <Eye className="h-3.5 w-3.5" />
                                </button>
                            </div>
                        </div>
                    ))}
                    {paginated.length === 0 && (
                        <p className="py-10 text-center text-sm text-muted">
                            No reservations match your search or filter.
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
                isOpen={selectedReservation !== null}
                onClose={() => setSelectedId(null)}
                subtitle="Reservation Details"
                title={selectedReservation?.bookingCode ?? ''}
            >
                {selectedReservation && (
                    <div className="space-y-5">
                        <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-elevated px-4 py-3">
                            <span className="text-xs font-semibold uppercase tracking-wider text-secondary">
                                Update Status
                            </span>
                            <select
                                value={selectedReservation.status}
                                onChange={(e) =>
                                    updateStatus(selectedReservation.id, e.target.value as ReservationStatus)
                                }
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
                                <p className="mt-1 text-base font-bold text-ink">{selectedReservation.guestName}</p>
                            </div>
                            <div className="rounded-xl border border-border bg-elevated p-4">
                                <p className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-muted">
                                    <Phone className="h-3.5 w-3.5 text-brand" /> Phone Number
                                </p>
                                <p className="mt-1 font-mono text-base font-semibold text-ink">
                                    {selectedReservation.guestPhone}
                                </p>
                            </div>
                            <div className="rounded-xl border border-border bg-elevated p-4">
                                <p className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-muted">
                                    <CalendarDays className="h-3.5 w-3.5 text-brand" /> Date
                                </p>
                                <p className="mt-1 text-base font-semibold text-ink">
                                    {selectedReservation.reservationDate}
                                </p>
                            </div>
                            <div className="rounded-xl border border-border bg-elevated p-4">
                                <p className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-muted">
                                    <Clock className="h-3.5 w-3.5 text-brand" /> Time Slot
                                </p>
                                <p className="mt-1 text-base font-semibold text-ink">
                                    {selectedReservation.timeSlot}
                                </p>
                            </div>
                            <div className="rounded-xl border border-border bg-elevated p-4">
                                <p className="text-xs uppercase tracking-wider text-muted">Assigned Table</p>
                                <p className="mt-1 text-base font-bold text-ink">
                                    Table {selectedReservation.tableNumber}
                                </p>
                            </div>
                            <div className="rounded-xl border border-border bg-elevated p-4">
                                <p className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-muted">
                                    <Users className="h-3.5 w-3.5 text-brand" /> Party Size
                                </p>
                                <p className="mt-1 text-base font-bold text-ink">
                                    {selectedReservation.partySize} Guests
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </DetailModal>
        </>
    );
}