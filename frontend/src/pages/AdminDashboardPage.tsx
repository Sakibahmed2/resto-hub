/* eslint-disable react-hooks/set-state-in-effect */
import { useCallback, useEffect, useState } from 'react';
import * as signalR from '@microsoft/signalr';
import { Bell, LogOut } from 'lucide-react';
import api, { API_BASE_URL } from '../api/client';
import { useAuth } from '../context/AuthContext';
import type {
    DashboardSummary,
    Order,
    OrderStatus,
    PagedResponse,
    Reservation,
    ReservationStatus,
} from '../types';

interface AlertItem {
    id: number;
    text: string;
}

const RESERVATION_STATUSES: ReservationStatus[] = ['Pending', 'Confirmed', 'Seated', 'Completed', 'Cancelled'];
const ORDER_STATUSES: OrderStatus[] = ['Pending', 'Preparing', 'Ready', 'Completed', 'Cancelled'];

export default function AdminDashboard() {
    const { token, logout } = useAuth();
    const [summary, setSummary] = useState<DashboardSummary | null>(null);
    const [reservations, setReservations] = useState<Reservation[]>([]);
    const [orders, setOrders] = useState<Order[]>([]);
    const [alerts, setAlerts] = useState<AlertItem[]>([]);

    const loadData = useCallback(async () => {
        const [sumRes, rsvRes, ordRes] = await Promise.all([
            api.get<DashboardSummary>('/admin/dashboard'),
            api.get<PagedResponse<Reservation>>('/reservations'),
            api.get<PagedResponse<Order>>('/orders'),
        ]);
        setSummary(sumRes.data);
        setReservations(rsvRes.data.items);
        setOrders(ordRes.data.items);
    }, []);

    useEffect(() => {
        loadData();

        const connection = new signalR.HubConnectionBuilder()
            .withUrl(`${API_BASE_URL}/hubs/admin-alerts`, {
                accessTokenFactory: () => token ?? '',
            })
            .withAutomaticReconnect()
            .build();

        const pushAlert = (text: string) => {
            setAlerts((prev) => [{ id: Date.now() + Math.random(), text }, ...prev].slice(0, 5));
            loadData();
        };

        connection.on('NewReservation', (d: { bookingCode: string; guestName: string; tableNumber: string }) =>
            pushAlert(`New Reservation ${d.bookingCode}: ${d.guestName} (Table ${d.tableNumber})`)
        );
        connection.on('ReservationCancelled', (d: { bookingCode: string }) =>
            pushAlert(`Cancelled: ${d.bookingCode}`)
        );
        connection.on('NewOrder', (d: { orderCode: string; totalAmount: number; guestName: string }) =>
            pushAlert(`New Order ${d.orderCode}: $${Number(d.totalAmount).toFixed(2)} (${d.guestName})`)
        );

        connection.start().catch(() => { });

        return () => {
            connection.stop();
        };
    }, [token, loadData]);

    const updateRsvStatus = async (id: number, status: ReservationStatus) => {
        await api.patch(`/reservations/${id}/status`, { status });
        loadData();
    };

    const updateOrdStatus = async (id: number, status: OrderStatus) => {
        await api.patch(`/orders/${id}/status`, { status });
        loadData();
    };

    return (
        <main className="mx-auto max-w-6xl space-y-6 px-4 py-10">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">Operations Console</p>
                    <h1 className="mt-1 text-3xl font-extrabold tracking-tight">Admin Dashboard</h1>
                </div>
                <button
                    type="button"
                    onClick={logout}
                    className="flex items-center gap-1.5 rounded-xl border border-border bg-surface px-4 py-2 text-sm font-medium text-secondary transition hover:border-danger/50 hover:text-danger cursor-pointer"
                >
                    <LogOut className="h-4 w-4" /> Logout
                </button>
            </div>

            {alerts.length > 0 && (
                <div className="space-y-1.5 rounded-2xl border border-brand/40 bg-brand/10 p-4">
                    <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-brand">
                        <Bell className="h-4 w-4" /> Live SignalR Alerts
                    </p>
                    {alerts.map((a) => (
                        <p key={a.id} className="text-sm text-ink">{a.text}</p>
                    ))}
                </div>
            )}

            {summary && (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {([
                        ['Today Reservations', summary.todaysReservations, 'text-ink'],
                        ['Pending Orders', summary.pendingOrders, 'text-warning'],
                        ['Today Revenue', `$${summary.todaysRevenue.toFixed(2)}`, 'text-brand'],
                        ['Active Tables', summary.activeTables, 'text-success'],
                    ] as const).map(([label, value, tone]) => (
                        <div key={label} className="card p-5">
                            <p className="text-xs font-semibold uppercase tracking-wider text-secondary">{label}</p>
                            <p className={`mt-2 text-3xl font-extrabold tabular-nums ${tone}`}>{value}</p>
                        </div>
                    ))}
                </div>
            )}

            <div className="grid gap-6 lg:grid-cols-2">
                <section className="card p-6">
                    <h2 className="mb-4 text-lg font-bold">Reservations</h2>
                    <div className="space-y-3">
                        {reservations.map((r) => (
                            <div key={r.id} className="flex items-center justify-between gap-3 rounded-xl border border-border bg-elevated p-3.5 text-sm">
                                <div className="min-w-0">
                                    <p className="truncate font-semibold text-ink">
                                        <span className="font-mono text-brand">{r.bookingCode}</span> • {r.guestName}
                                    </p>
                                    <p className="mt-0.5 text-xs text-secondary">
                                        Table {r.tableNumber} • {r.reservationDate} {r.timeSlot}
                                    </p>
                                </div>
                                <select
                                    value={r.status}
                                    onChange={(e) => updateRsvStatus(r.id, e.target.value as ReservationStatus)}
                                    className="rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs text-ink outline-none focus:border-brand"
                                >
                                    {RESERVATION_STATUSES.map((s) => (
                                        <option key={s} value={s}>{s}</option>
                                    ))}
                                </select>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="card p-6">
                    <h2 className="mb-4 text-lg font-bold">Orders</h2>
                    <div className="space-y-3">
                        {orders.map((o) => (
                            <div key={o.id} className="flex items-center justify-between gap-3 rounded-xl border border-border bg-elevated p-3.5 text-sm">
                                <div className="min-w-0">
                                    <p className="truncate font-semibold text-ink">
                                        <span className="font-mono text-brand">{o.orderCode}</span> • ${o.totalAmount.toFixed(2)}
                                    </p>
                                    <p className="mt-0.5 text-xs text-secondary">
                                        {o.guestName} • {o.items.length} item(s)
                                    </p>
                                </div>
                                <select
                                    value={o.status}
                                    onChange={(e) => updateOrdStatus(o.id, e.target.value as OrderStatus)}
                                    className="rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs text-ink outline-none focus:border-brand"
                                >
                                    {ORDER_STATUSES.map((s) => (
                                        <option key={s} value={s}>{s}</option>
                                    ))}
                                </select>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </main>
    );
}